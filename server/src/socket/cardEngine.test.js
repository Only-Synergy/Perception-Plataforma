/*
 * cardEngine.test.js
 * Tests de la logica pura de compra/venta de cartas (cardEngine.js).
 * Correr con: node --test server/src/socket/cardEngine.test.js
 */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buyAcciones, sellAcciones, sellPropiedad, LEGACY_TICKER,
  resolveEfectos, tieneNegocioExclusivo, negocioRentaMirror,
} from './cardEngine.js'

const accionesRow = (fs, field) => fs.patches.find(p => p.campo === field).valor.find(r => r.tipo === 'Acciones')

test('comprar acciones sin dividendos → activos_capital con holding', () => {
  const r = buyAcciones({ activos_capital: [], activos_renta: [] }, { ticker: 'OILC', precio: 50, cantidad: 20, dividendos: false })
  assert.equal(r.ok, true)
  assert.equal(r.costoRequerido, 1000)
  assert.equal(r.salida, 1000)
  assert.equal(r.dividendDelta, 0)
  const row = accionesRow(r, 'activos_capital')
  assert.deepEqual(row.holdings, [{ ticker: 'OILC', cantidad: 20, costo_compra: 1000, dividendo_mensual: 0 }])
  assert.equal(row.costo_compra, 1000)
  assert.equal(row.costo_inicial, 1000)
})

test('comprar acciones con dividendos → activos_renta y dividendo mensual', () => {
  const r = buyAcciones({}, { ticker: 'REIT', precio: 100, cantidad: 10, dividendos: true, rendimientoPct: 10 })
  assert.equal(r.dividendDelta, 100) // 10 * 100 * 10%
  const row = accionesRow(r, 'activos_renta')
  assert.equal(row.holdings[0].dividendo_mensual, 100)
})

test('comprar mas del mismo ticker acumula en el holding', () => {
  const fs = { activos_capital: [{ tipo: 'Acciones', costo_compra: 500, costo_inicial: 500,
    holdings: [{ ticker: 'OILC', cantidad: 10, costo_compra: 500, dividendo_mensual: 0 }] }] }
  const r = buyAcciones(fs, { ticker: 'OILC', precio: 40, cantidad: 5, dividendos: false })
  const row = accionesRow(r, 'activos_capital')
  assert.equal(row.holdings.length, 1)
  assert.equal(row.holdings[0].cantidad, 15)
  assert.equal(row.costo_compra, 700)
})

test('fila legacy sin holdings → el costo previo se conserva al comprar', () => {
  const fs = { activos_capital: [{ tipo: 'Acciones', costo_compra: 1200, costo_inicial: 1200 }] }
  const r = buyAcciones(fs, { ticker: 'XYZ', precio: 10, cantidad: 5, dividendos: false })
  assert.equal(r.costoRequerido, 50)
  const row = accionesRow(r, 'activos_capital')
  assert.equal(row.costo_compra, 1250)
  assert.ok(row.holdings.some(h => h.ticker === LEGACY_TICKER && h.costo_compra === 1200))
})

test('no muta el fs recibido', () => {
  const fs = { activos_capital: [{ tipo: 'Acciones', costo_compra: 0, costo_inicial: 0, holdings: [] }] }
  const snapshot = JSON.stringify(fs)
  buyAcciones(fs, { ticker: 'OILC', precio: 10, cantidad: 1, dividendos: false })
  sellPropiedad({ bienes_raices: [{ descripcion: 'Casa', hipoteca: 0 }] }, { index: 0, precio: 10 })
  assert.equal(JSON.stringify(fs), snapshot)
})

test('cantidad invalida → error', () => {
  assert.equal(buyAcciones({}, { ticker: 'OILC', precio: 10, cantidad: 0 }).ok, false)
  assert.equal(sellAcciones({}, { ticker: 'OILC', precio: 10, cantidad: 1.5 }).ok, false)
})

test('vender acciones parcial → prorratea costo y dividendo', () => {
  const fs = { activos_renta: [{ tipo: 'Acciones', costo_compra: 1000, costo_inicial: 1000,
    holdings: [{ ticker: 'REIT', cantidad: 10, costo_compra: 1000, dividendo_mensual: 100 }] }] }
  const r = sellAcciones(fs, { ticker: 'REIT', precio: 120, cantidad: 4 })
  assert.equal(r.ok, true)
  assert.equal(r.entrada, 480)
  assert.equal(r.dividendDelta, -40)
  const row = accionesRow(r, 'activos_renta')
  assert.equal(row.holdings[0].cantidad, 6)
  assert.equal(row.holdings[0].costo_compra, 600)
  assert.equal(row.holdings[0].dividendo_mensual, 60)
  assert.equal(row.costo_compra, 600)
})

test('vender mas de lo que tiene → se limita y elimina el holding', () => {
  const fs = { activos_capital: [{ tipo: 'Acciones', costo_compra: 250, costo_inicial: 250,
    holdings: [{ ticker: 'OILC', cantidad: 10, costo_compra: 250, dividendo_mensual: 0 }] }] }
  const r = sellAcciones(fs, { ticker: 'OILC', precio: 40, cantidad: 20 })
  assert.equal(r.entrada, 400)
  const row = accionesRow(r, 'activos_capital')
  assert.equal(row.holdings.length, 0)
  assert.equal(row.costo_compra, 0)
})

test('vender un ticker que no tiene → error', () => {
  const r = sellAcciones({ activos_capital: [], activos_renta: [] }, { ticker: 'XAU', precio: 10, cantidad: 1 })
  assert.equal(r.ok, false)
  assert.match(r.message, /XAU/)
})

test('vender propiedad → quita la fila y entra precio menos hipoteca', () => {
  const fs = { bienes_raices: [
    { descripcion: 'Casa A', hipoteca: 100000, flujo_caja_mensual: 500 },
    { descripcion: 'Casa B', hipoteca: 50000, flujo_caja_mensual: 300 },
  ] }
  const r = sellPropiedad(fs, { index: 1, precio: 140000 })
  assert.equal(r.entrada, 90000)
  const filas = r.patches.find(p => p.campo === 'bienes_raices').valor
  assert.deepEqual(filas.map(f => f.descripcion), ['Casa A'])
})

test('vender propiedad con hipoteca mayor al precio → entrada 0', () => {
  const r = sellPropiedad({ bienes_raices: [{ descripcion: 'Casa X', hipoteca: 300000 }] }, { index: 0, precio: 200000 })
  assert.equal(r.entrada, 0)
})

test('vender propiedad con indice invalido → error', () => {
  assert.equal(sellPropiedad({ bienes_raices: [] }, { index: 0, precio: 1 }).ok, false)
})

test('vender propiedad con descripcion distinta a la vista → error', () => {
  const fs = { bienes_raices: [{ descripcion: 'Casa A', hipoteca: 0 }, { descripcion: 'Casa B', hipoteca: 0 }] }
  assert.equal(sellPropiedad(fs, { index: 0, precio: 10, descripcion: 'Casa B' }).ok, false)
  assert.equal(sellPropiedad(fs, { index: 1, precio: 10, descripcion: 'Casa B' }).ok, true)
})

// ── Efectos de cartas especificas ──

const patchOf = (r, campo) => r.patches.find(p => p.campo === campo)?.valor
const NEG = (descripcion, extra = {}) => ({ descripcion, costo_total: 20000, saldo: 15000, flujo_caja_mensual: 800, ...extra })

test('bono_recarga suma al flujo del negocio y marca inversionista', () => {
  const fs = { emprendimientos: [NEG('NEGOCIO: TECNOLOGÍA')] }
  const r = resolveEfectos(fs, [{ tipo: 'bono_recarga', negocio: 'negocio: tecnología ', monto: 30000 }])
  assert.equal(r.ok, true)
  const fila = patchOf(r, 'emprendimientos')[0]
  assert.equal(fila.flujo_caja_mensual, 30800)
  assert.equal(fila.inversionista, true)
  assert.equal(patchOf(r, 'business_income'), 0) // menos de 3 negocios → sin espejo de renta
  assert.equal(fs.emprendimientos[0].flujo_caja_mensual, 800) // no muta
})

test('bono_recarga sin el negocio → ok:false', () => {
  const r = resolveEfectos({ emprendimientos: [NEG('Otro')] }, [{ tipo: 'bono_recarga', negocio: 'NEGOCIO: TECNOLOGÍA', monto: 1 }])
  assert.equal(r.ok, false)
  assert.match(r.message, /No tiene el negocio/)
})

test('multiplicar_flujo_negocio con 3+ negocios recalcula business_income x2', () => {
  const fs = { emprendimientos: [NEG('A'), NEG('B'), NEG('Psico')] }
  const r = resolveEfectos(fs, [{ tipo: 'multiplicar_flujo_negocio', negocio: 'Psico', factor: 100 }])
  assert.equal(patchOf(r, 'emprendimientos')[2].flujo_caja_mensual, 80000)
  assert.equal(patchOf(r, 'business_income'), (800 + 800 + 80000) * 2)
})

test('negocioIdx elige entre filas del mismo nombre y valida la descripcion', () => {
  const fs = { emprendimientos: [NEG('X'), NEG('Y'), NEG('X', { flujo_caja_mensual: 1 })] }
  const paso = [{ tipo: 'bono_recarga', negocio: 'X', monto: 10 }]
  assert.equal(patchOf(resolveEfectos(fs, paso, { negocioIdx: 2, negocioDesc: 'X' }), 'emprendimientos')[2].flujo_caja_mensual, 11)
  assert.equal(resolveEfectos(fs, paso, { negocioIdx: 1 }).ok, false) // fila de otro negocio
  assert.equal(resolveEfectos(fs, paso, { negocioIdx: 2, negocioDesc: 'Y' }).ok, false)
})

test('venta_negocio quita la fila (con su saldo) y entra el precio', () => {
  const fs = { emprendimientos: [NEG('Bar en Zona Rosa de la ciudad'), NEG('Otro')] }
  const r = resolveEfectos(fs, [{ tipo: 'venta_negocio', negocio: 'Bar en Zona Rosa de la ciudad', precio: 18000 }])
  assert.deepEqual(r.fc, [{ concepto: 'Venta Bar en Zona Rosa de la ciudad', entrada: 18000, salida: 0 }])
  assert.deepEqual(patchOf(r, 'emprendimientos').map(f => f.descripcion), ['Otro'])
  assert.equal(r.entrada, 18000)
})

test('venta_propiedad a precio fijo solo sobre filas del tipo', () => {
  const fs = { bienes_raices: [
    { descripcion: 'Pent House', hipoteca: 200000, flujo_caja_mensual: 500 },
    { descripcion: 'Casa', hipoteca: 0, flujo_caja_mensual: 300 },
  ] }
  const paso = [{ tipo: 'venta_propiedad', propiedad: 'Pent House', precio: 260000 }]
  const r = resolveEfectos(fs, paso, { propiedadIdx: 0, propiedadDesc: 'Pent House' })
  assert.equal(r.fc[0].entrada, 60000)
  assert.equal(patchOf(r, 'real_estate_income'), 300)
  assert.equal(resolveEfectos(fs, paso, { propiedadIdx: 1 }).ok, false)
  assert.equal(resolveEfectos({ bienes_raices: [] }, paso).ok, false)
})

test('pago_multiplo_flujo_propiedad una/todas usa valor absoluto', () => {
  const fs = { bienes_raices: [
    { descripcion: 'A', flujo_caja_mensual: -1400 },
    { descripcion: 'B', flujo_caja_mensual: 500 },
  ] }
  const una = resolveEfectos(fs, [{ tipo: 'pago_multiplo_flujo_propiedad', multiplo: 3, alcance: 'una' }], { titulo: 'Abogado', propiedadIdx: 0, propiedadDesc: 'A' })
  assert.deepEqual(una.fc, [{ concepto: 'Abogado', entrada: 0, salida: 4200 }])
  const todas = resolveEfectos(fs, [{ tipo: 'pago_multiplo_flujo_propiedad', multiplo: 3, alcance: 'todas' }], { titulo: 'Reparaciones' })
  assert.equal(todas.salida, 5700)
  // 'una' con varias propiedades exige elegir
  assert.equal(resolveEfectos(fs, [{ tipo: 'pago_multiplo_flujo_propiedad', multiplo: 3, alcance: 'una' }]).ok, false)
})

test('pago_multiplo_flujo_propiedad sin propiedades → ok sin efecto con mensaje', () => {
  const r = resolveEfectos({ bienes_raices: [] }, [{ tipo: 'pago_multiplo_flujo_propiedad', multiplo: 3, alcance: 'una' }])
  assert.equal(r.ok, true)
  assert.equal(r.fc.length, 0)
  assert.match(r.message, /No tiene propiedades/)
})

test('gasto_mensual_pct_salario agrega gasto recurrente', () => {
  const r = resolveEfectos({ salario: 3333, gastos_recurrentes: [{ concepto: 'X', cuota_mensual: 5 }] },
    [{ tipo: 'gasto_mensual_pct_salario', pct: 10, concepto: 'Hijo (10% del salario)' }])
  assert.deepEqual(patchOf(r, 'gastos_recurrentes'), [
    { concepto: 'X', cuota_mensual: 5 },
    { concepto: 'Hijo (10% del salario)', cuota_mensual: 333.3 },
  ])
  assert.equal(resolveEfectos({ salario: 0 }, [{ tipo: 'gasto_mensual_pct_salario', pct: 10, concepto: 'H' }]).patches.length, 0)
})

test('devolver_negocios reembolsa el pago inicial, vacia listas y marca exclusivo', () => {
  const fs = {
    emprendimientos: [NEG('A'), NEG('B', { costo_total: 1000, saldo: 2000 })],
    servicios_profesionales: [{ descripcion: 'S', costo_total: 40000, saldo: 30000, flujo_caja_mensual: 900 }],
    negocios_percepcion_1: [NEG('NP')],
  }
  const r = resolveEfectos(fs, [{ tipo: 'devolver_negocios' }, { tipo: 'negocio_exclusivo' }])
  assert.equal(r.entrada, 5000 + 0 + 10000)
  assert.deepEqual(patchOf(r, 'emprendimientos'), [])
  assert.deepEqual(patchOf(r, 'servicios_profesionales'), [])
  assert.equal(patchOf(r, 'business_income'), 0)
  assert.equal(patchOf(r, 'professional_income'), 0)
  assert.equal(patchOf(r, 'negocios_percepcion_1'), undefined)
  assert.equal(r.exclusivo, true)
  assert.deepEqual(r.fs.emprendimientos, [])
})

test('tieneNegocioExclusivo y negocioRentaMirror', () => {
  assert.equal(tieneNegocioExclusivo({ emprendimientos: [NEG('A')] }), false)
  assert.equal(tieneNegocioExclusivo({ servicios_profesionales: [NEG('A', { exclusivo: true })] }), true)
  assert.equal(negocioRentaMirror([NEG('A'), NEG('B')]), 0)
  assert.equal(negocioRentaMirror([NEG('A'), NEG('B'), NEG('C'), {}]), 4800)
})

test('efecto desconocido → error', () => {
  assert.equal(resolveEfectos({}, [{ tipo: 'nope' }]).ok, false)
})
