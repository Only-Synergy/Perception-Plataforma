# Diseño: carga de las ~465 cartas oficiales de Perception

## Intención y por qué

Hoy `client/src/data/cards.js` tiene 18 cartas de prueba. El contenido real vive en
`client/src/components/game/CARTAS VERSIÓN FINAL.xlsm` (465 cartas en 12 mazos), que
hasta ahora se dejó fuera de cualquier actividad por su tamaño (ver CLAUDE.md). El
usuario quiere cargar el contenido real y las mecánicas que trae, todo de una vez, antes
de continuar con el despliegue a producción.

Se exploró el `.xlsm` programáticamente (sin abrir la hoja "CARTA", que es la plantilla
visual de impresión y el usuario pidió no tocar) parseando el XML interno del archivo
(zip + `sharedStrings.xml` + `sheetN.xml`, sin necesidad de ninguna librería externa).
Esto confirma que el texto y los números se pueden extraer por código — el usuario no
tiene que retipear nada.

## Qué hay realmente en el Excel (conteo real, no estimado)

12 hojas de cartas jugables, 465 filas de datos en total:

| Hoja | Cartas | Notas |
|---|---|---|
| PERCEPCIÓN 1A/1B, 2A/2B, 3A/3B | 191 | Mercado 1 = hojas "A", Mercado 2 = hojas "B" (según el nivel de percepción del jugador) |
| IMPULSOS 1A/2A/3A | 118 | Gastos de estilo de vida |
| DESTINO 1A/2A/3A | 156 | Trivia financiera / "conceptos que cambian vidas" |

El esquema ya existente en `cards.js` (`type: mercado1\|mercado2\|impulso\|destino`,
`subtype: oferta\|demanda\|concepto`, `category: inmobiliario\|acciones`) ya anticipaba
casi todo esto — alguien ya lo diseñó mirando el Excel, solo faltaba llenarlo.

Las hojas RATA 1-6 y "Fórmulas" son tablas de sorteo que usaba la macro de Excel (hay un
`vbaProject.bin` en el archivo) para elegir cartas al azar — nuestro motor ya sortea las
suyas, así que no se usan. La hoja TABLERO (1537 filas) es de diseño del tablero físico,
tampoco se usa (el tablero ya usa `board.png`). La hoja CARTA se excluye por pedido del
usuario.

## Mecánicas encontradas que el motor actual no implementa

Contadas sobre las 465 filas reales (no una muestra):

1. **Cartas dobles (dos instrumentos en una sola carta)** — ~75 de las 191 cartas de
   mercado (≈40 %) traen un segundo ticker/precio en las columnas K-N además del
   primero en D-J. Ejemplo real: una carta de "Índices de la Bolsa" pregunta sobre la
   tendencia del S&P 500 y permite decidir sobre **dos** activos (ej. petróleo Y oro) a
   la vez. No es un caso raro — es casi la mitad del mazo de mercado.
2. **Cadenas DEMANDA** — 53 cartas de mercado tienen el nombre prefijado "DEMANDA:".
   Al leer el texto completo se confirma que es una cadena de dos pasos: una carta
   "oferta" anterior te permite adquirir un activo con un nombre (ej. "Energía Eólica y
   Solar"), y una carta "DEMANDA" posterior con el **mismo nombre** te deja multiplicar
   la ganancia — pero el texto de la propia carta aclara "esta carta solo es válida si
   previamente obtuvo [el activo]". El monto de la ganancia viene en prosa libre
   ("gane 10 veces el valor de su inversión", "multiplique por 1.000 sus ganancias").
   Verificado sobre las 53: **ninguna** trae un precio/monto numérico limpio (columnas
   G/N vacías en el 100 % de los casos) — es prosa libre en todas, sin excepción.
2b. **No hay ningún mecanismo de "vender" en la app hoy** — ni para acciones ni para
   bienes raíces, solo comprar. El usuario pidió construirlo completo (no solo para las
   cartas dobles). Mirando el propio Excel, el patrón real es: una carta de mercado
   ("oferta") trae un ticker/título y un precio; si el jugador que la saca **ya posee**
   ese mismo ticker (acciones) o título (inmueble) de una compra anterior, la misma
   carta se resuelve como venta al precio que trae la carta en ese momento, en vez de
   compra. Es el mismo patrón que ya usan las cartas que preguntan "¿sube o baja el
   precio? Si responde correctamente, podrá comprar **o vender**."
3. **Impulsos con cuota mensual recurrente** — ~48 de 118 cartas de Impulsos tienen,
   además del pago inicial, una cuota mensual fija (club, viaje financiado, vehículo).
   Hoy el motor solo aplica el pago inicial (`gameSocket.js:193-194`); la cuota
   recurrente no se vuelve a cobrar en cada Recarga.
4. **Impulsos colectivos** — 14 cartas (ej. avioneta/velero en copropiedad) dicen
   textualmente que el costo "se divide en partes iguales entre los propietarios" —
   es decir, entre **todos** los jugadores conectados a la sesión, no solo quien la
   saca. Hoy ninguna carta afecta a más de un jugador a la vez.
5. **Carta "VALORES" (protección anti-antivalores)** — paga USD 30.000 para protegerse
   de "cartas de antivalores". Ese mazo de antivalores **no existe** en este archivo
   (una sola mención, sin cartas asociadas) — es una referencia a contenido que nunca
   se construyó. No tiene efecto automático real que implementar hoy.
6. **Destino (trivia / "conceptos que cambian vidas")** — 156 cartas, todas de solo
   texto con una pregunta y una consecuencia en prosa ("si responde correctamente, podrá
   tomar 2 cartas de Mercado 1 o 2 por 2 turnos"). El motor ya trata Destino como
   "sin efectos automáticos — el moderador gestiona manualmente"
   (`gameSocket.js:259`) — esto ya es compatible, solo falta el contenido.

## Decisiones propuestas (mi criterio — corregir lo que no calce)

- **Demanda (punto 2): resolución manual, no automática — esto no es una elección de
  alcance, es una restricción de los datos.** Las 53 cartas DEMANDA no tienen NINGÚN
  campo numérico de precio/ganancia (verificado, 0 de 53) — solo prosa libre e
  inconsistente entre cartas ("gane 10 veces" vs "multiplique por 1.000"). No existe
  fórmula que se pueda extraer de ahí de forma confiable, con o sin "alcance completo".
  Se tratan igual que Destino: se muestra el texto completo (incluida la condición
  "solo válida si..."), y el **moderador** decide si el jugador cumple la condición y
  aplica la ganancia manualmente (puede registrarla en Flujo de Caja desde
  `/financial-statement`, que ya soporta edición manual).
- **Comprar/vender/pasar — alcance completo (decisión del usuario).** Se construye un
  mecanismo real de venta, no solo para las cartas dobles sino para toda carta de
  mercado con ticker o título reconocible. Esto obliga a un cambio de modelo de datos:
  hoy `activos_capital`/`activos_renta` guardan una sola fila agregada "tipo: Acciones"
  que suma costos sin registrar qué ticker es cada compra (`gameSocket.js:239-246`) —
  no hay forma de saber si el jugador "aún tiene" OILC específicamente. Pasan a ser
  listas con una fila por compra (ticker, cantidad, precio de compra), igual que
  `bienes_raices` ya es una fila por propiedad. Son columnas jsonb que **ya existen**
  (no es columna nueva, es cambio de forma de las filas) — no requiere `ALTER TABLE`.
  Al sacar una carta de mercado (acciones, por ticker; inmobiliario, por título exacto):
  si el jugador no tiene una posición que calce, la carta se resuelve como compra
  (igual que hoy); si ya tiene una, se resuelve como venta al precio/condiciones de esa
  carta — se calcula ganancia o pérdida contra el precio de compra guardado, se abona a
  `flujo_caja`, se liquida la hipoteca pendiente si es inmueble, y se quita la fila de
  la lista de holdings. No hay venta "libre" en cualquier momento — solo cuando una
  carta de mercado la dispara, igual que la compra.
- **Cartas dobles (punto 1): mismo mecanismo, dos veces por carta.** `card.numbers`
  pasa a soportar una lista de 1 o 2 instrumentos; el jugador decide independientemente
  sobre cada uno (comprar/vender/pasar), usando la misma resolución compra-o-venta del
  punto anterior para cada instrumento por separado.
- **Impulsos con cuota recurrente (punto 3): sí se automatiza.** Se necesita una nueva
  columna jsonb en `financial_statements` (ej. `gastos_recurrentes`, lista dinámica
  igual que `bienes_raices`) que se re-aplique en cada Recarga — mismo patrón que ya
  existe para hipotecas, solo que ahora también para impulsos. Esto implica otro
  `ALTER TABLE` manual en Supabase (mismo patrón que la vez anterior).
- **Impulsos colectivos (punto 4): sí se automatizan, con alcance acotado.** Son solo
  14 cartas. Al aceptar una carta colectiva, el servidor divide el pago inicial y la
  cuota mensual entre todos los `session_players` activos de la sesión (incluyendo a
  quien la sacó) y aplica el `flujo_caja`/`gastos_recurrentes` a cada uno.
- **VALORES (punto 5): sin efecto automático.** Se carga como una carta de costo único
  (paga y sigue, como cualquier impulso simple) — no hay antivalores que neutralizar en
  este mazo.
- **Demanda — cómo evitar que se autoaplique (mi criterio, revisión del builder-check).**
  Como las cartas DEMANDA quedan con `type: mercado1/mercado2` (están en los mismos
  mazos que las ofertas), `applyCardEffects` las tomaría por una compra normal si el
  script de extracción les deja `category`/`numbers` poblados. El script las deja con
  `category: null` y `numbers: null` (igual que Destino) para que no entren en ninguna
  rama automática, y `GameCards.jsx` las renderiza con el mismo bloque de texto que ya
  usa para Destino (título + cuerpo, sin pie numérico).
- **Impulsos colectivos — quién cuenta como "jugador activo" (mi criterio).** Se reparte
  entre todas las filas de `session_players` de esa sesión (los que se unieron),
  no solo los que están conectados en ese instante — evita que alguien pague de más o
  de menos solo por una desconexión momentánea, y no depende del estado en memoria
  (`activePlayers`) que se pierde si el servidor reinicia.
- **Extracción: automatizada + revisión manual, no 100 % perfecta de una sola pasada.**
  El parser detecta categoría por las etiquetas de texto reales en cada fila ("TICKER:"
  → acciones, "Banco:\nHip + Rem:" → inmobiliario, "Cuota Mes:"/"Pago Mes:" → impulso
  recurrente), no por posición fija de columna, porque el Excel reusa columnas con
  significados distintos según el tipo de carta. Las filas que no calcen con un patrón
  conocido se listan aparte para revisión manual en vez de adivinar mal silenciosamente.

## No-metas

- No se reconstruye el sorteo aleatorio de la macro de Excel (RATA/Fórmulas) — el
  servidor ya sortea las suyas.
- No se extraen imágenes/artwork de las cartas (`xl/media/*`) — la UI actual
  (`GameCards.jsx`) ya tiene su propio diseño visual, no usa imágenes del Excel.
- No se construye un parser de prosa libre para calcular montos de cartas DEMANDA —
  ver "Decisiones propuestas".
- No se migra la hoja TABLERO ni la hoja CARTA (plantilla de impresión).
- No hay venta "libre" fuera de una carta de mercado — vender solo se dispara cuando
  se saca una carta cuyo ticker/título ya está en los holdings del jugador.

## Qué falta construir

1. **Script de extracción** (`server/scripts/` o similar, uso único/manual, no parte
   del build): lee el `.xlsm`, detecta tipo/categoría por etiquetas de texto, genera
   el array final para `client/src/data/cards.js` con la estructura ya existente
   (`type/subtype/category/perception/title/body/numbers`), extendida con:
   - `numbers.instrumentos: [...]` cuando hay dos activos en una carta.
   - `numbers.cuota_mensual` y `numbers.colectivo: true` para Impulsos.
   - Lista de filas no reconocidas automáticamente, para revisión antes de mezclarlas.
2. **Migración DB**: nueva columna jsonb `gastos_recurrentes` en `financial_statements`
   (mismo patrón que las 4 columnas ya agregadas) — requiere `ALTER TABLE` manual en
   Supabase otra vez. `activos_capital`/`activos_renta` NO necesitan columna nueva,
   solo cambia la forma de sus filas (ver "Comprar/vender/pasar" arriba).
3. **`gameSocket.js` — `applyCardEffects`**: resolución compra-o-venta por ticker/título
   (itemizando `activos_capital`/`activos_renta`, liquidando hipoteca al vender un
   inmueble), soporte para 1-2 instrumentos por carta, cuota mensual recurrente
   (persistida y re-aplicada en cada Recarga junto con `computeFlujoMensual`), y
   división de costo colectivo entre todos los `session_players` de la sesión.
4. **`FinancialStatement.jsx`**: nueva sección/lista para `gastos_recurrentes`, igual
   de estilo que las demás listas dinámicas; ajustar la vista de Activos a filas
   itemizadas en vez de un solo total agregado.
5. **`GameCards.jsx`**: mostrar los dos instrumentos cuando la carta los trae, con
   botón "Comprar" o "Vender" según si el jugador ya tiene esa posición (el servidor
   decide cuál mostrar, no el cliente).

## Verificación

- Correr el script de extracción y revisar manualmente las filas marcadas como "no
  reconocidas" hasta llegar a 0 o a un número aceptado explícitamente por el usuario.
- Contar que el total cargado en `cards.js` sea 465 (o el número final tras excluir
  filas inválidas, documentado).
- Partida de prueba con: una carta doble, una de Impulsos con cuota recurrente, una
  colectiva (mínimo 2 jugadores en la sesión), una Demanda, y el ciclo completo de
  comprar un ticker con una carta y luego venderlo al sacar otra carta del mismo
  ticker — confirmar que cada una se comporta según lo descrito arriba.
