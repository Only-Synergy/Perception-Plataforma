# Cartas Oficiales de Perception — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar las 18 cartas de prueba de `client/src/data/cards.js` con las 465
cartas oficiales extraídas de `CARTAS VERSIÓN FINAL.xlsm`, y construir los mecanismos
nuevos que esas cartas requieren: compra/venta real de instrumentos (por ticker o por
título de propiedad), cartas con dos instrumentos, gastos de Impulsos con cuota
mensual recurrente, e Impulsos colectivos divididos entre todos los jugadores de la
sesión.

**Architecture:** Un script Python de un solo uso parsea el `.xlsm` (zip + XML interno,
sin dependencias) y genera `client/src/data/cards.generated.js`. El motor de efectos de
cartas en `gameSocket.js` se reorganiza alrededor de una función pura de resolución
compra-o-venta por instrumento, separada de la I/O a Postgres, para que la lógica de
dinero se pueda probar sin base de datos. Los holdings de acciones se itemizan dentro
de la columna jsonb que ya existe (`activos_capital`/`activos_renta`, fila "Acciones"),
sin tabla nueva; solo `gastos_recurrentes` es una columna nueva.

**Tech Stack:** Node.js (ESM) + Express + Socket.io + PostgreSQL (server), React +
Vite (client), Python 3 stdlib (script de extracción, uso único). Tests con
`node:test`/`node:assert` (built-in, cero dependencias nuevas) para la lógica pura del
servidor; `unittest` (stdlib) para el clasificador del script de extracción.

**Spec:** `docs/superpowers/specs/2026-10-27-cartas-oficiales-design.md`

## Global Constraints

- 465 cartas totales repartidas en 12 mazos (PERCEPCIÓN 1A/1B/2A/2B/3A/3B,
  IMPULSOS 1A/2A/3A, DESTINO 1A/2A/3A).
- Las 53 cartas DEMANDA quedan con `category: null` y `numbers: null` — nunca se
  auto-aplican, se resuelven a mano (moderador), igual que Destino.
- Las hojas CARTA (plantilla de impresión), TABLERO, RATA 1-6 y Fórmulas se excluyen —
  nunca se parsean ni se usan.
- No existe venta "libre": vender solo se dispara al sacar una carta de mercado cuyo
  ticker (acciones) o título exacto (inmobiliario) ya está en los holdings del jugador.
- Nueva columna `gastos_recurrentes jsonb DEFAULT '[]'::jsonb` en
  `financial_statements`. `activos_capital`/`activos_renta` NO cambian de columna,
  solo gana una fila "Acciones" con un array `holdings` anidado.
- Los Impulsos colectivos dividen el costo entre TODAS las filas de `session_players`
  de esa sesión (no solo los conectados en ese instante).
- `computeFlujoMensual` está duplicado entre `server/src/socket/gameSocket.js` y el
  `useMemo` de `client/src/pages/FinancialStatement.jsx` (no hay paquete compartido) —
  toda fórmula nueva de ingresos/gastos se agrega en los dos lados, igual.
- `server/package.json` ya fija `"engines": {"node": ">=20"}` — el código nuevo puede
  asumir esa versión.

## Review Focus

- Vender más cantidad de un ticker de la que el jugador realmente tiene (o vender
  parcialmente) — no debe producir una cantidad negativa en el holding.
- Vender un inmueble cuya hipoteca pendiente es mayor que el valor de venta de la
  nueva carta — la ganancia neta puede ser negativa; no debe romper el cálculo ni
  generar una fila inconsistente en `bienes_raices`.
- Carta con dos instrumentos donde el jugador puede pagar uno pero no el otro — la
  validación de fondos es por instrumento, nunca bloquea el instrumento que sí alcanza.
- Carta Impulso colectiva aceptada cuando algún `session_players` de esa sesión no
  tiene fila en `financial_statements` todavía — no debe tirar toda la operación para
  los demás jugadores.
- Fila del Excel que no calza claramente con el patrón de acciones ni de inmobiliario
  (o calza con ambos) — el script la manda a la lista de revisión manual, nunca
  adivina ni detiene la extracción completa.

---

## Task 1: Script de extracción — clasificador de filas

**Files:**
- Create: `scripts/extract_cards.py`
- Create: `scripts/test_extract_cards.py`

**Interfaces:**
- Produces: `parse_workbook(path: str) -> dict` con claves `cards: list[dict]` (forma
  canónica de carta, ver Task 2) y `unrecognized: list[dict]` (fila cruda + hoja +
  número, para revisión manual). Usado por Task 2 (CLI) y por el propio test.
- Produces: `classify_row(row: dict, sheet_name: str) -> dict | None` — recibe un dict
  de columna→valor de una fila de datos (ej. `{'A': '1', 'B': 'Commodities Oro', 'D':
  'TICKER:', 'E': 'XAU', 'F': 'Precio actual:', 'G': '5000', ...}`) y devuelve la carta
  ya clasificada en forma canónica, o `None` si no reconoce el patrón.

- [ ] **Step 1: Escribir los tests fallidos con filas reales del Excel**

En `scripts/test_extract_cards.py` (usar `unittest`, stdlib, sin dependencias nuevas):

```python
import unittest
from extract_cards import classify_row

class TestClassifyRow(unittest.TestCase):
    def test_acciones_row(self):
        row = {'A': '1', 'B': 'Commodities Oro', 'C': 'texto...',
               'D': 'TICKER:', 'E': 'XAU', 'F': 'Precio actual:', 'G': '5000',
               'H': None, 'I': 'Rango en 4 años: $ 2.500 a $ 4.000'}
        result = classify_row(row, 'PERCEPCION_1A')
        self.assertEqual(result['category'], 'acciones')
        self.assertEqual(result['numbers']['instrumentos'][0]['ticker'], 'XAU')
        self.assertEqual(result['numbers']['instrumentos'][0]['precio'], 5000)

    def test_inmobiliario_row(self):
        row = {'A': '1', 'B': 'Coliving - Casa en venta (6 habitaciones)',
               'C': 'texto... Ganancia esperada al vender: 25 % sobre el costo de compra.',
               'D': 'Costo:', 'E': '200000', 'F': 'Banco:  \nHip + Rem:', 'G': '160000',
               'K': 'Pago inicial:', 'L': '50000', 'M': 'Ganancia neta/mes:', 'N': '750'}
        result = classify_row(row, 'PERCEPCION_1B')
        self.assertEqual(result['category'], 'inmobiliario')
        instr = result['numbers']['instrumentos'][0]
        self.assertEqual(instr['costo'], 200000)
        self.assertEqual(instr['hip_rem'], 160000)
        self.assertEqual(instr['inicial'], 50000)
        self.assertEqual(instr['ingreso'], 750)

    def test_impulso_con_cuota_recurrente(self):
        row = {'A': '3', 'B': 'Club de Golf', 'C': 'texto...',
               'D': 'Membresía: ', 'E': '10000', 'F': 'Cuota Mes:      500'}
        result = classify_row(row, 'IMPULSOS_1A')
        self.assertEqual(result['type'], 'impulso')
        self.assertEqual(result['numbers']['pague'], 10000)
        self.assertEqual(result['numbers']['cuota_mensual'], 500)
        self.assertNotIn('colectivo', result['numbers'])

    def test_impulso_colectivo(self):
        row = {'A': '8', 'B': 'Avioneta', 'C': 'junto con los demás jugadores de la mesa... copropiedad...',
               'D': 'Cuota Inicial:', 'E': '30000', 'F': 'Deuda + manten.', 'G': '3000'}
        result = classify_row(row, 'IMPULSOS_1A')
        self.assertTrue(result['numbers']['colectivo'])
        self.assertEqual(result['numbers']['cuota_mensual'], 3000)

    def test_demanda_sin_numeros(self):
        row = {'A': '20', 'B': 'DEMANDA: Energía Eólica y Solar',
               'C': 'Gane 10 veces el valor de su inversión.'}
        result = classify_row(row, 'PERCEPCION_1A')
        self.assertEqual(result['subtype'], 'demanda')
        self.assertIsNone(result['category'])
        self.assertIsNone(result['numbers'])

    def test_fila_no_reconocida_devuelve_none(self):
        row = {'A': '5', 'B': 'Algo raro', 'C': 'texto sin etiquetas conocidas'}
        self.assertIsNone(classify_row(row, 'PERCEPCION_1A'))

if __name__ == '__main__':
    unittest.main()
```

- [ ] **Step 2: Correr los tests y verificar que fallan**

Run: `python scripts/test_extract_cards.py -v`
Expected: `ModuleNotFoundError` o `ImportError` (todavía no existe `extract_cards.py`).

- [ ] **Step 3: Implementar `classify_row(row, sheet_name)` en `scripts/extract_cards.py`**

Detectar categoría por el **texto literal** de las etiquetas en las columnas D/F/H/K/M
(no por posición fija de columna — el Excel reutiliza columnas con significados
distintos según el tipo de fila):
- `D == 'TICKER:'` → acciones: `ticker = E`, `precio = G` (bajo la etiqueta en F que
  dice "Precio actual:"), `rango` = texto de I/J si existe, `dividendos` = `True` si
  H contiene "Rendimiento" y no contiene "Sin Rendimiento".
- `D == 'Costo:'` y F contiene "Hip" o "Banco" → inmobiliario: `costo = E`,
  `hip_rem = G`, `inicial = L` (bajo "Pago inicial:" en K), `ingreso = N` (bajo
  "Ganancia neta/mes:" en M).
- Hoja `IMPULSOS_*`: `pague` = valor bajo la primera etiqueta tipo "Cuota
  Inicial:"/"Membresía:"/"Pague:"; si existe una segunda etiqueta "Cuota Mes:"/"Pago
  Mes:"/"Deuda + manten." con valor > 0, `cuota_mensual` = ese valor; `colectivo =
  True` si el texto (columna C) contiene "de la mesa" o "copropiedad" (case-insensitive).
- `B` empieza con "DEMANDA" (case-insensitive, trim) → `subtype = 'demanda'`,
  `category = None`, `numbers = None`, sin importar la hoja.
- `B.strip() == 'VALORES'` → igual que DEMANDA no tiene campo numérico limpio en
  ninguna celda (el "USD 30.000" solo aparece en la prosa de C), pero a diferencia de
  DEMANDA el monto es el mismo en todas sus apariciones — se hardcodea:
  `numbers = {'pague': 30000}`, `category = None`. Es el único valor que el script fija
  a mano en vez de leerlo de una celda; déjalo como constante nombrada
  (`VALORES_COSTO = 30000`) con un comentario que explique por qué.
- Hoja `DESTINO_*` sin prefijo DEMANDA y `B != 'VALORES'` → `type = 'destino'`, `subtype = 'concepto'`,
  `category = None`, `numbers = None`; si el texto de C contiene tanto "CORRECTA" como
  "INCORRECTA", separar en `rules.si_acierta`/`rules.si_falla` (todo el texto entre
  "Si la respuesta es CORRECTA" e "INCORRECTA" para el primero, el resto para el
  segundo); si no calza ese patrón, `rules = None` (el cuerpo completo ya queda en
  `body`, no es un fallo de reconocimiento).
- Nada de lo anterior calza → devolver `None`.

Nota de seguridad: el parseo de `sharedStrings.xml`/`sheetN.xml` en Task 2 usa
`xml.etree.ElementTree` de la librería estándar (vulnerable a XXE con XML no
confiable). El archivo es un asset local del propio repo, nunca contenido externo, así
que el riesgo real es nulo — se deja una nota en el código en vez de agregar una
dependencia (`defusedxml`) para un script de un solo uso.

- [ ] **Step 4: Correr los tests y verificar que pasan**

Run: `python scripts/test_extract_cards.py -v`
Expected: 6 tests, todos PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/extract_cards.py scripts/test_extract_cards.py
git commit -m "feat: clasificador de filas para extraer cartas oficiales del Excel"
```

## Task 2: Script de extracción — CLI y generación de `cards.generated.js`

**Files:**
- Modify: `scripts/extract_cards.py` (agregar `parse_workbook` y el bloque `if __name__ == '__main__':`)
- Create: `client/src/data/cards.generated.js` (salida del script, no se edita a mano)

**Interfaces:**
- Consumes: `classify_row` (Task 1).
- Produces: archivo `cards.generated.js` con `export const CARDS = [...]` en la forma
  canónica de carta (ver más abajo) — Task 5/6/7 lo consumen vía `cards.js`.

Forma canónica de una carta (igual para las 465, reemplaza la forma vieja de
`cards.js`):

```js
{
  id: string,                 // `${type}_${sheet}_${n}` ej. "mercado1_p1a_7"
  type: 'mercado1' | 'mercado2' | 'impulso' | 'destino',
  subtype: 'oferta' | 'demanda' | 'concepto' | null,
  category: 'inmobiliario' | 'acciones' | null,
  perception: 1 | 2 | 3,
  title: string,
  body: string,
  numbers: null | {
    instrumentos?: [Instrumento] | [Instrumento, Instrumento],
    pague?: number,
    cuota_mensual?: number,
    colectivo?: true,
  },
  rules: null | { si_acierta: string, si_falla: string },
}
// Instrumento = { categoria: 'acciones', ticker, precio, cantidad: 1, rango, dividendos, dividendo_por_accion }
//             | { categoria: 'inmobiliario', titulo, costo, inicial, hip_rem, ingreso }
```

- [ ] **Step 1: Escribir el test de integración (fallido)**

Agregar a `scripts/test_extract_cards.py`:

```python
    def test_parse_workbook_cuenta_total_y_sin_huerfanas(self):
        from extract_cards import parse_workbook
        result = parse_workbook('client/src/components/game/CARTAS VERSIÓN FINAL.xlsm')
        total = len(result['cards']) + len(result['unrecognized'])
        self.assertEqual(total, 465)
        self.assertEqual(len(result['unrecognized']), 0)  # o el numero aceptado tras revision manual
```

- [ ] **Step 2: Correr y verificar que falla** (no existe `parse_workbook` aún)

Run: `python scripts/test_extract_cards.py -v`

- [ ] **Step 3: Implementar `parse_workbook(path)` y el CLI**

Reusa el parseo de zip+XML ya prototipado (lectura de `xl/sharedStrings.xml` y
`xl/worksheets/sheetN.xml` para los sheets 10-21, mapeados a nombre de mazo/`perception`
por el índice fijo ya confirmado: 10-15 → PERCEPCIÓN 1A..3B, 16-18 → IMPULSOS 1A-3A,
19-21 → DESTINO 1A-3A). Para cada fila de datos (columna A numérica), llama a
`classify_row`; agrupa resultado en `cards` o la fila cruda en `unrecognized`. El CLI
(`if __name__ == '__main__':`) escribe `client/src/data/cards.generated.js`:

```js
// Generado automáticamente por scripts/extract_cards.py — no editar a mano.
// Para regenerar: python scripts/extract_cards.py
export const CARDS = [ /* ... */ ]
```

y además escribe `scripts/unrecognized_cards.json` con las filas sin clasificar (si
hay alguna) para revisión manual — no debe fallar el script si hay filas sin
reconocer, solo reportarlas.

- [ ] **Step 4: Correr el test de integración**

Run: `python scripts/test_extract_cards.py -v`
Expected: PASS con 465 cartas y 0 sin reconocer. Si quedan filas sin reconocer, abrir
`scripts/unrecognized_cards.json`, decidir si son casos legítimos para ignorar
(documentarlo en el test con el número exacto aceptado) o ajustar `classify_row` en el
Task 1 hasta llegar a 0.

- [ ] **Step 5: Commit**

```bash
git add scripts/extract_cards.py client/src/data/cards.generated.js scripts/unrecognized_cards.json
git commit -m "feat: generar las 465 cartas oficiales desde el Excel"
```

## Task 3: Migración DB — `gastos_recurrentes`

**Files:**
- Create: `server/migrations/2026-10-27-gastos-recurrentes.sql` (primer archivo de
  migración versionado del proyecto — hasta ahora todas se corrían a mano sin
  registro; se documenta aquí para que quede repetible).

- [ ] **Step 1: Escribir la migración**

```sql
ALTER TABLE financial_statements
  ADD COLUMN IF NOT EXISTS gastos_recurrentes jsonb DEFAULT '[]'::jsonb;
```

- [ ] **Step 2: Ejecutarla en Supabase**

Si el MCP de Supabase ya está autorizado en esta sesión: ejecutar la migración
directamente y verificar con `SELECT column_name FROM information_schema.columns WHERE
table_name = 'financial_statements' AND column_name = 'gastos_recurrentes';`. Si no
está disponible todavía, el usuario la corre a mano en el SQL Editor de Supabase.

- [ ] **Step 3: Agregar `gastos_recurrentes` a `ALLOWED_FIELDS` en el controller REST**

Modify: `server/src/controllers/financialController.js:10-22` — agregar
`'gastos_recurrentes'` al `Set` de `ALLOWED_FIELDS` (mismo patrón que `bienes_raices`).

- [ ] **Step 4: Commit**

```bash
git add server/migrations/2026-10-27-gastos-recurrentes.sql server/src/controllers/financialController.js
git commit -m "feat: columna gastos_recurrentes para impulsos con cuota mensual"
```

## Task 4: Resolución compra-o-venta — lógica pura

**Files:**
- Create: `server/src/socket/cardEngine.js`
- Test: `server/src/socket/cardEngine.test.js`

**Interfaces:**
- Produces: `resolveInstrumento(fs: object, instrumento: Instrumento) -> Resolucion`
  donde `Resolucion = { accion: 'comprar' | 'vender', costoRequerido: number,
  flujoCajaEntrada: number, flujoCajaSalida: number, patches: { campo: string, valor:
  any }[] }` — `patches` son los cambios a aplicar vía `patchFS` (campo +  valor ya
  calculado), sin tocar la DB. `fs` es el estado financiero tal cual viene de Postgres
  (con `activos_capital`, `activos_renta`, `bienes_raices` ya parseados a array).
- Consumed by: Task 5 (`applyCardEffects` en `gameSocket.js` llama esta función por
  cada instrumento de `card.numbers.instrumentos` y aplica los `patches` devueltos).

- [ ] **Step 1: Escribir los tests fallidos**

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolveInstrumento } from './cardEngine.js'

test('acciones: sin holding previo → comprar', () => {
  const fs = { activos_capital: [], activos_renta: [] }
  const instrumento = { categoria: 'acciones', ticker: 'OILC', precio: 50, cantidad: 20, dividendos: false }
  const r = resolveInstrumento(fs, instrumento)
  assert.equal(r.accion, 'comprar')
  assert.equal(r.costoRequerido, 1000)
})

test('acciones: con holding del mismo ticker → vender con ganancia', () => {
  const fs = {
    activos_capital: [{ tipo: 'Acciones', costo_compra: 500, costo_inicial: 500,
      holdings: [{ ticker: 'OILC', cantidad: 20, costo_compra: 500 }] }],
    activos_renta: [],
  }
  const instrumento = { categoria: 'acciones', ticker: 'OILC', precio: 40, cantidad: 20, dividendos: false }
  const r = resolveInstrumento(fs, instrumento)
  assert.equal(r.accion, 'vender')
  assert.equal(r.flujoCajaEntrada, 800) // 40 * 20
})

test('acciones: vender mas cantidad de la que tiene → se limita a lo que tiene', () => {
  const fs = {
    activos_capital: [{ tipo: 'Acciones', costo_compra: 250, costo_inicial: 250,
      holdings: [{ ticker: 'OILC', cantidad: 10, costo_compra: 250 }] }],
    activos_renta: [],
  }
  const instrumento = { categoria: 'acciones', ticker: 'OILC', precio: 40, cantidad: 20, dividendos: false }
  const r = resolveInstrumento(fs, instrumento)
  assert.equal(r.flujoCajaEntrada, 400) // 40 * 10, no 40 * 20
  const holdingsPatch = r.patches.find(p => p.campo === 'activos_capital')
  assert.equal(holdingsPatch.valor[0].holdings.length, 0)
})

test('inmobiliario: sin propiedad previa con ese titulo → comprar', () => {
  const fs = { bienes_raices: [] }
  const instrumento = { categoria: 'inmobiliario', titulo: 'Casa X', costo: 200000, inicial: 50000, hip_rem: 160000, ingreso: 750 }
  const r = resolveInstrumento(fs, instrumento)
  assert.equal(r.accion, 'comprar')
  assert.equal(r.costoRequerido, 50000)
})

test('inmobiliario: con propiedad del mismo titulo → vender, hipoteca mayor que el precio no rompe el calculo', () => {
  const fs = { bienes_raices: [{ descripcion: 'Casa X', costo_total: 150000, pago_inicial: 40000, hipoteca: 300000, flujo_caja_mensual: 700 }] }
  const instrumento = { categoria: 'inmobiliario', titulo: 'Casa X', costo: 200000, inicial: 50000, hip_rem: 160000, ingreso: 750 }
  const r = resolveInstrumento(fs, instrumento)
  assert.equal(r.accion, 'vender')
  assert.equal(r.flujoCajaEntrada, 0)   // 200000 - 300000 de hipoteca = negativo, se recorta a 0, nunca negativo
})
```

- [ ] **Step 2: Correr y verificar que fallan**

Run: `node --test server/src/socket/cardEngine.test.js`
Expected: FAIL (`cardEngine.js` no existe).

- [ ] **Step 3: Implementar `resolveInstrumento(fs, instrumento)` en `cardEngine.js`**

Para `categoria === 'acciones'`: buscar en `fs.activos_capital`/`activos_renta` (según
`instrumento.dividendos`) la fila `tipo === 'Acciones'`, y dentro de su `holdings` un
elemento con `ticker === instrumento.ticker`. Sin match → `comprar` (igual que la
lógica actual de `gameSocket.js:229-248`, pero empujando a `holdings` en vez de
acumular directo en la fila). Con match → `vender`: cantidad a vender =
`Math.min(instrumento.cantidad, holding.cantidad)`; ganancia = `cantidad_vendida *
instrumento.precio`; reducir o eliminar el holding; recalcular `costo_compra`/
`costo_inicial` de la fila como suma de los holdings restantes.

Para `categoria === 'inmobiliario'`: buscar en `fs.bienes_raices` una fila con
`descripcion === instrumento.titulo`. Sin match → `comprar` (igual que
`gameSocket.js:204-219`). Con match → `vender`: `flujoCajaEntrada =
Math.max(0, instrumento.costo - fila.hipoteca)`, eliminar la fila de `bienes_raices`.

- [ ] **Step 4: Correr y verificar que pasan**

Run: `node --test server/src/socket/cardEngine.test.js`
Expected: 5 tests, PASS.

- [ ] **Step 5: Commit**

```bash
git add server/src/socket/cardEngine.js server/src/socket/cardEngine.test.js
git commit -m "feat: resolucion pura de compra-venta por instrumento"
```

## Task 5: Integrar `cardEngine` en `applyCardEffects` — mercado + impulsos

**Files:**
- Modify: `server/src/socket/gameSocket.js:147-268` (`applyCardEffects`)
- Modify: `server/src/socket/gameSocket.js:87-117` (`computeFlujoMensual`)
- Modify: `server/src/socket/gameSocket.js:49-51` (`defaultActivos`, sin cambios de
  forma externa, pero las filas "Acciones" ahora pueden traer `holdings: []`)

**Interfaces:**
- Consumes: `resolveInstrumento` (Task 4).
- Produces: `applyCardEffects` mantiene su firma actual
  `(io, code, spId, card, extraFee = 0) -> { ok, message? }` — las llamadas desde
  `game:card:accept`/`claim` (sin cambios) siguen funcionando igual.

- [ ] **Step 1: Reemplazar las ramas de inmobiliario/acciones por un loop sobre instrumentos**

En `applyCardEffects`, donde hoy están las dos ramas `if (... category === 'inmobiliario' ...)` y
`if (... category === 'acciones' ...)` (líneas 197-257): iterar
`card.numbers?.instrumentos ?? []`, llamar `resolveInstrumento(fs, instrumento)` por
cada uno, acumular `costoRequerido` de **cada instrumento por separado** en la
validación de fondos (no bloquear instrumento 2 si solo falla instrumento 1 — devolver
`ok:false` únicamente si NINGÚN instrumento de la carta es viable, y si es viable solo
uno, aplicar solo ese y comunicar cuál se aplicó en el mensaje de retorno), aplicar los
`patches` de cada resolución vía `patchFS`, y agregar las líneas correspondientes a
`flujo_caja` con `addFC`.

- [ ] **Step 2: Cuota mensual recurrente de Impulsos — y generalizar `pague`**

Donde hoy está `if (card.type === 'impulso' && card.numbers?.pague)` (línea 193):
quitar la condición `card.type === 'impulso'` y dejar solo `card.numbers?.pague` — la
carta VALORES (Task 1) vive en el mazo Destino pero también cobra un `pague` plano, y
con la condición vieja nunca se le aplicaría. Si además `card.numbers?.cuota_mensual`,
empujar `{ concepto: card.title, cuota_mensual: card.numbers.cuota_mensual }` a
`fs.gastos_recurrentes` y persistir con `patchFS`.

- [ ] **Step 3: Impulso colectivo — dividir entre todos los `session_players`**

Si `card.numbers?.colectivo`, antes de aplicar nada: `SELECT id FROM session_players
WHERE session_id = (SELECT id FROM game_sessions WHERE code = $1)` para obtener todos
los ids de la sesión. Dividir `card.numbers.pague` y `card.numbers.cuota_mensual` entre
`ids.length`, y para **cada** id (incluyendo `spId`) leer su `financial_statements`,
aplicar el pago inicial dividido a `flujo_caja` y la cuota dividida a
`gastos_recurrentes`, y llamar `emitFinancialTotals(io, code, id)` para cada uno. Si
algún id no tiene fila en `financial_statements`, se salta ese jugador con un
`console.warn` (no se detiene la operación para los demás).

- [ ] **Step 4: `gastos_recurrentes` en el cálculo de Recarga**

En `computeFlujoMensual` (línea 92), agregar a `totalGastos`:
`(fs.gastos_recurrentes || []).reduce((a, r) => a + (Number(r.cuota_mensual) || 0), 0)`.

- [ ] **Step 5: Verificación manual (no hay DB de pruebas automatizada en este proyecto)**

Levantar el server local, crear una sesión de prueba con 2 jugadores, y a mano por
socket (o jugando la partida): (a) aceptar una carta de acciones con un ticker nuevo →
confirmar holding creado; (b) aceptar otra carta del mismo ticker → confirmar que se
muestra como venta y el flujo de caja sube; (c) aceptar una carta Impulso con cuota
mensual → confirmar fila en `gastos_recurrentes`; pasar por Recarga → confirmar que el
monto de Recarga cambia respecto a antes de tener esa cuota; (d) aceptar una carta
Impulso colectiva con los 2 jugadores en la sesión → confirmar que AMBOS jugadores
reciben el cargo dividido en su `financial:update`; (e) con el ahorro del jugador
ajustado a propósito para que alcance solo uno de los dos instrumentos de una carta
doble, aceptar la carta → confirmar que el instrumento asequible se aplica y el otro
devuelve el mensaje de fondos insuficientes sin afectar al primero.

- [ ] **Step 6: Commit**

```bash
git add server/src/socket/gameSocket.js
git commit -m "feat: compra/venta real, impulsos recurrentes y colectivos en applyCardEffects"
```

## Task 6: Cliente — `FinancialStatement.jsx`

**Files:**
- Modify: `client/src/pages/FinancialStatement.jsx` (defaults, `useMemo`, render de
  Activos de Capital/Renta, nueva sección Gastos Recurrentes)

**Interfaces:**
- Consumes: forma de fila "Acciones" con `holdings: [{ticker, cantidad,
  costo_compra}]` (Task 5); forma de `gastos_recurrentes: [{concepto,
  cuota_mensual}]` (Task 3/5).

- [ ] **Step 1: Agregar `gastos_recurrentes` a `DEFAULTS`**

`DEFAULTS.gastos_recurrentes = []` (junto a los demás defaults de listas dinámicas,
línea ~76).

- [ ] **Step 2: Igualar la fórmula de Recarga del cliente a la del servidor**

En el `useMemo` que calcula `gastos_totales` (busca el equivalente a
`computeFlujoMensual` de `gameSocket.js:108-114`), agregar la misma suma de
`gastos_recurrentes.cuota_mensual` que se agregó en el Task 5 Step 4 — deben quedar
textualmente equivalentes en las dos fórmulas.

- [ ] **Step 3: Fila "Acciones" de Activos — mostrar holdings en vez de un input plano**

Donde hoy se renderiza la fila "Acciones" de `ACTIVOS DE CAPITAL`/`ACTIVOS DE RENTA`
(bloque que usa `updateActivoCapital`/`updateActivoRenta`, líneas ~351-363 y su
render ~590), hacer esa fila de solo lectura (igual que ya es de solo lectura la fila
derivada de Bienes Raíces) y, debajo, listar `row.holdings` (ticker, cantidad, costo de
compra) sin edición manual — los holdings solo cambian por cartas.

- [ ] **Step 4: Nueva sección "Gastos Recurrentes"**

Mismo patrón visual que la sección de Flujo de Caja (lista dinámica, fila = concepto +
cuota_mensual), de solo lectura (se llenan por cartas de Impulsos, no a mano) — agregar
cerca de la sección de Pasivos — Deuda Mala.

- [ ] **Step 5: Verificación manual**

Abrir `/financial-statement` de un jugador que ya tenga holdings y gastos recurrentes
(de la verificación del Task 5) y confirmar que se ven correctamente y que los totales
de Activos y Gastos Totales coinciden con lo que muestra el panel del moderador
(`financial:totals`).

- [ ] **Step 6: Commit**

```bash
git add client/src/pages/FinancialStatement.jsx
git commit -m "feat: holdings itemizados y gastos recurrentes en FinancialStatement"
```

## Task 7: Cliente — `GameCards.jsx` y `Game.jsx` (dos instrumentos, comprar/vender)

**Files:**
- Modify: `client/src/components/game/GameCards.jsx`
- Modify: `client/src/pages/Game.jsx:185-192` (handlers de accept/pass/claim)

**Interfaces:**
- Consumes: `card.numbers.instrumentos` (Task 2); estado financiero del jugador actual
  (`fs`, ya sincronizado en `Game.jsx` vía `financial:update`) para decidir la
  etiqueta del botón.
- Produces: `GameCard` recibe una prop nueva `onAccept(instrumentoIndex)` en vez de
  `onAccept()` sin argumentos — Game.jsx emite `game:card:accept { card,
  instrumentoIndex }`.

- [ ] **Step 1: `GameCards.jsx` — render de 1 o 2 instrumentos**

Reemplazar el bloque de `card.numbers.costo`/`card.numbers.ticker` (líneas 48-82) por
un `.map` sobre `card.numbers?.instrumentos ?? []`, mostrando los mismos campos que hoy
(costo/inicial/hip+rem/ingreso para inmobiliario, ticker/precio/rango para acciones)
por instrumento, cada uno con su propio par de botones Comprar/Vender + Pasar, y un
indicador visual (ej. opacidad reducida) cuando ese instrumento ya fue decidido. La
etiqueta del botón de acción es "Vender" si `instrumento.ticker || instrumento.titulo`
está en `ownedKeys` (prop nueva, tipo `Set<string>`: Game.jsx la construye uniendo
`fs.activos_capital/activos_renta[].holdings[].ticker` con
`fs.bienes_raices[].descripcion`), "Comprar" si no. Prop nueva adicional
`resolvedIndexes: Set<number>` (qué instrumentos de la carta activa ya se decidieron)
para pintar ese indicador.

- [ ] **Step 2: `Game.jsx` — accept/pass por instrumento, con seguimiento local**

Agregar estado local `const [resolvedIndexes, setResolvedIndexes] = useState(new
Set())`, reiniciado a `new Set()` cada vez que llega una carta nueva (`activeCard`
cambia). Modificar `handleCardAccept`/`handleCardPass` (línea ~185-188) para recibir
`instrumentoIndex` y emitir `socket.emit('game:card:accept', { card: activeCard,
instrumentoIndex })` (o `'game:card:pass'` sin cambios si la carta no tiene
instrumentos — cartas de un solo instrumento mantienen el flujo actual intacto). El
servidor (`gameSocket.js`, Task 5) ya itera todos los instrumentos — ajustar para que,
cuando venga `instrumentoIndex`, solo resuelva ese instrumento específico. En el
cliente, al recibir confirmación (o al emitir pass) para un `instrumentoIndex`, hacer
`setResolvedIndexes(prev => new Set([...prev, instrumentoIndex]))`; cuando
`resolvedIndexes.size === (activeCard.numbers?.instrumentos?.length || 1)`, recién
ahí se considera la carta totalmente resuelta en el cliente (ya lo está en el servidor
porque cada instrumento se descarta por separado — no se requiere un nuevo evento de
servidor para "ambos resueltos", es puramente UI local para saber cuándo ocultar la
carta).

- [ ] **Step 3: Verificación manual**

Jugar una partida de prueba, llegar a una carta con dos instrumentos (ej. "Índices de
la Bolsa" de PERCEPCIÓN 1A) y confirmar que se pueden decidir independientemente, y que
una carta de un solo instrumento sigue funcionando igual que antes (sin regresión).

- [ ] **Step 4: Commit**

```bash
git add client/src/components/game/GameCards.jsx client/src/pages/Game.jsx
git commit -m "feat: cartas con dos instrumentos y boton comprar/vender segun holdings"
```

## Task 8: Verificación de extremo a extremo

- [ ] **Step 1:** Confirmar que `client/src/data/cards.js` importa y re-exporta `CARDS`
  desde `cards.generated.js` (ajustar el `import` si Task 2 cambió el nombre de
  archivo) y que `pickCard`/`CASILLA_TYPE_MAP`/`CLAIM_FEE` siguen intactos.
- [ ] **Step 2:** `cd client && npm run build` — sin errores.
- [ ] **Step 3:** `node --check server/src/index.js` y `node --test
  server/src/socket/cardEngine.test.js` — sin errores.
- [ ] **Step 4:** Partida de prueba completa con 2+ jugadores cubriendo: una carta
  DEMANDA (confirmar que no se autoaplica nada, solo texto), una carta Destino con
  `rules` parseadas, una Recarga después de tener holdings + gastos recurrentes
  (confirmar que el monto neto cambia correctamente), y el ciclo comprar→vender de un
  mismo ticker descrito en el Task 5 Step 5.
- [ ] **Step 5:** Si el MCP de Supabase ya está autorizado: confirmar con una query que
  `gastos_recurrentes` existe y que las 4 columnas jsonb de la tanda anterior
  (`bienes_raices`, `emprendimientos`, `servicios_profesionales`,
  `negocios_percepcion_1`) siguen ahí.
