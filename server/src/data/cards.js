// Catalogo oficial de cartas de Perception.
// ARCHIVO GENERADO automaticamente desde client/src/components/game/CARTAS FINALES.Rmd
// (script parser fuera del repo). No editar a mano: si cambia el Rmd, regenerar.
//
// Esquema de cada carta:
//   id            string  unico, <seccion>_<numero> (p1a_19, p2b_5, imp2a_5, des3a_4)
//   type          'mercado1' (PERCEPCION nA) | 'mercado2' (PERCEPCION nB) | 'impulso' | 'destino'
//   perception    1 | 2 | 3
//   subtype       'oferta' | 'demanda' | 'problema' | 'no_interesado' | 'concepto' | 'valores' | null
//   category      'acciones' (tiene TICKER) | 'inmobiliario' (Costo + Banco: Hip + Rem)
//                 | 'negocio' (titulo "NEGOCIO:" o Saldo + Ganancia A) | null
//   title, body   texto de la carta (body conserva saltos de linea y preguntas a./b./c.)
//   requiresAnswer  true si la carta exige que el moderador valide una respuesta correcta
//   destinoReward   true en DESTINO "CONCEPTOS QUE CAMBIAN VIDAS" (2 cartas si acierta / bloqueo si falla)
//   numbers       null o, segun el caso (montos en USD ya normalizados a Number):
//     inmobiliario { costo, hip_rem, inicial, ingreso }            (ingreso = Ganancia neta/mes)
//     acciones     { ticker, precio, rango, dividendos, rendimiento_pct?, activos? }
//                  (activos = [{ ticker, precio }] cuando la carta trae varios activos)
//     negocio      { costo, saldo, inicial, ingreso }              (ingreso = Ganancia A)
//     pagos        { pague?, pago_mes? }   pague = Pague/Cuota Inicial/Membresia/Matricula/
//                  Gaste/Costo Total/Costo Inicial/Costo; pago_mes = Pago Mes/Cuota Mes/Cuota/Deuda + manten.
//     demanda      { ofrece }
//     destino      { costo_texto } cuando el costo es una formula ("Ingresos X 1")

export const CARDS = [
  {
    "id": "p1a_1",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "Los mercados reaccionan ante una guerra comercial entre las dos mayores economías del mundo. Como inversionista, analice las posibles consecuencias.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez?\nc. ¿Cuál sería la tendencia de las tasas de interés?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 5000,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p1a_2",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "Las dos mayores economías del mundo alcanzan una tregua en su guerra comercial. Los mercados siguen atentos a las posibles implicaciones de este nuevo escenario.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez?\nc. ¿Cuál sería la tendencia de las tasas de interés?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 3200,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p1a_3",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "La economía mundial atraviesa un período de crecimiento sostenido. Como inversionista, analice cómo este escenario podría influir en los mercados.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez?\nc. ¿Cuál sería la tendencia de las tasas de interés?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 2200,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p1a_4",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "Una pandemia de alcance mundial genera incertidumbre sobre la evolución de la economía. Como inversionista, analice las posibles consecuencias.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez?\nc. ¿Cuál sería la tendencia de las tasas de interés?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 2900,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p1a_5",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "En la última reunión de la OPEP los países miembros decidieron reducir la producción de petróleo. Usted se encuentra en un país productor de este recurso. Analice el escenario.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 50,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_6",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "La última reunión de la OPEP los países miembros decidieron aumentar su producción para bajar el precio del petróleo.\n\nUsted se encuentra en un país productor de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 20,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_7",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "En la última reunión de la OPEP los países miembros decidieron recortar su producción para subir el precio del petróleo.\n\nUsted se encuentra en un país importador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 40,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_8",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "En la última reunión de la OPEP los países miembros decidieron aumentar su producción para bajar el precio del petróleo.\n\nUsted se encuentra en un país importador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 20,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_9",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "Una guerra comercial entre las principales potencias reduce la demanda mundial de petróleo.\n\nUsted se encuentra en un país exportador de este recurso.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 5,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_10",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "Una guerra comercial entre las principales potencias reduce la demanda mundial de petróleo.\n\nUsted se encuentra en un país importador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 10,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_11",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "Las principales potencias alcanzan una tregua en su guerra comercial.\n\nUsted se encuentra en un país exportador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 40,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_12",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Índices de la Bolsa",
    "body": "El Banco Central aumenta la emisión de dinero. Como inversionista, analice cómo este escenario podría influir en los mercados.\n\na. ¿Cuál es la tendencia del índice S&P 500? ¿Por qué?\nb. ¿La inflación subiría o bajaría? ¿Por qué?\nc. ¿Habría mayor o menor liquidez en los mercados?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, determine si conviene comprar o vender los activos indicados.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 50,
      "rango": null,
      "dividendos": false,
      "activos": [
        {
          "ticker": "OILC",
          "precio": 50
        },
        {
          "ticker": "XAU",
          "precio": 2000
        }
      ]
    }
  },
  {
    "id": "p1a_13",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "Las principales potencias alcanzan una tregua en su guerra comercial. Esto hace que la demanda mundial de petróleo aumente.\nUsted se encuentra en un país importador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 40,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p1a_14",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Índices de la Bolsa",
    "body": "El Banco Central reduce la emisión de dinero. Como inversionista, analice cómo este escenario podría influir en los mercados.\n\na. ¿Cuál es la tendencia del índice S&P 500? ¿Por qué?\nb. ¿Cuál sería la tendencia de las tasas de interés?\nc. ¿Habría mayor o menor liquidez en los mercados?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, compre o venda los siguientes activos.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 20,
      "rango": null,
      "dividendos": false,
      "activos": [
        {
          "ticker": "OILC",
          "precio": 20
        },
        {
          "ticker": "XAU",
          "precio": 3800
        }
      ]
    }
  },
  {
    "id": "p1a_15",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Índices de la Bolsa",
    "body": "Una guerra comercial entre las principales potencias genera incertidumbre en los mercados. Como inversionista, analice este escenario.\n\na. ¿Cuál es la tendencia del índice S&P 500? ¿Por qué?\nb. ¿Cuál sería la tendencia de las tasas de interés?\nc. ¿Habría mayor o menor liquidez en los mercados?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, compre o venda los siguientes activos.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 10,
      "rango": null,
      "dividendos": false,
      "activos": [
        {
          "ticker": "OILC",
          "precio": 10
        },
        {
          "ticker": "XAU",
          "precio": 5000
        }
      ]
    }
  },
  {
    "id": "p1a_16",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Índices de la Bolsa",
    "body": "Las principales potencias alcanzan una tregua en su guerra comercial. Como inversionista, analice este escenario.\n\na. ¿Cuál es la tendencia del índice S&P 500? ¿Por qué?\nb. ¿Cuál sería la tendencia de las tasas de interés?\nc. ¿Habría mayor o menor liquidez en los mercados?\nd. ¿Cómo podría este escenario afectar su economía?\n\nSi responde correctamente, compre o venda los siguientes activos.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 40,
      "rango": null,
      "dividendos": false,
      "activos": [
        {
          "ticker": "OILC",
          "precio": 40
        },
        {
          "ticker": "XAU",
          "precio": 3200
        }
      ]
    }
  },
  {
    "id": "p1a_17",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa Inmobiliaria Reit Inc",
    "body": "El precio de los inmuebles ha aumentado un 12 % durante el último año. Como inversionista, analice este escenario.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi responde correctamente y posee un inmueble, podrá vender uno por un 50 % adicional a su valor. Además, podrá comprar o vender acciones.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "REIT",
      "precio": 70,
      "rango": "$ 30 a $ 60",
      "dividendos": true,
      "rendimiento_pct": 10
    }
  },
  {
    "id": "p1a_18",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa Inmobiliaria Reit Inc",
    "body": "La economía entra en recesión. Como inversionista, analice cómo este escenario podría influir en los mercados.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\nc. ¿De qué manera este escenario podría impactar su economía?\n\nSi responde correctamente, podrá comprar su próximo inmueble con un 50 % de descuento. Además, podrá comprar o vender acciones.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "REIT",
      "precio": 20,
      "rango": "$ 30 a $ 60",
      "dividendos": true,
      "rendimiento_pct": 10
    }
  },
  {
    "id": "p1a_19",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Energía Eólica y Solar",
    "body": "Los tiempos han cambiado y las nuevas tecnologías impulsan el desarrollo sostenible. Su propósito es contribuir a un planeta más limpio y dejar un mejor futuro para las próximas generaciones.\n\nHa creado una empresa de energía eólica capaz de suministrar electricidad a una pequeña región de su país, generando un impacto positivo tanto para el medio ambiente como para la economía.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 2000000,
      "saldo": 1500000,
      "inicial": 500000,
      "ingreso": 10000
    }
  },
  {
    "id": "p1a_20",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Energía Eólica y Solar",
    "body": "Un reconocido inversionista y filántropo invierte $20.000.000 en su empresa de energía eólica tras reconocer su potencial de crecimiento y su impacto positivo en el medio ambiente.\n\nAhora podrá expandir su empresa a nuevas regiones del país. Gane 10 veces el valor de su inversión.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_21",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Energía Eólica y Solar",
    "body": "La Asociación Mundial para el Desarrollo Sostenible ha seleccionado su empresa de energía eólica para implementar sus proyectos en varias ciudades del mundo. ¡Felicitaciones! Su visión y perseverancia han contribuido a construir un mundo más sostenible.\n\nMultiplique por 1.000 sus ganancias.\n\nEsta carta solo es válida si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_22",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Limpieza del mar",
    "body": "Usted identificó una forma innovadora de limpiar los océanos aprovechando las corrientes marinas. Su tecnología ofrece una solución eficiente para las ciudades costeras comprometidas con la protección del medio ambiente.\n\nSu ciudad natal confía en su proyecto y alquila el primer sistema por 100 dolares.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 1000000,
      "saldo": 800000,
      "inicial": 200000,
      "ingreso": 100
    }
  },
  {
    "id": "p1a_23",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Limpieza del mar",
    "body": "Su sistema de limpieza de océanos ha demostrado su eficacia. Más de 1.000 ciudades costeras han implementado su tecnología para proteger el medio ambiente, impulsando el crecimiento de su empresa a nivel internacional.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_24",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Limpieza del mar",
    "body": "La Convención Mundial del Medio Ambiente ha incorporado su sistema de limpieza de océanos a una iniciativa de alcance global. Gracias al respaldo de organismos internacionales, las ciudades costeras podrán implementar su tecnología mediante programas de financiación internacional. ¡Felicitaciones! Su innovación ha contribuido a transformar el mundo y a proteger los océanos para las futuras generaciones.\nMultiplique por 1.000 sus ganancias.\nEsta carta solo es válida si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_25",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Ciudades Verdes Para el mundo",
    "body": "Desde muy joven soñó con diseñar ciudades verdes donde las personas y la naturaleza convivieran en armonía.\n\nConvencido de que era posible transformar el entorno, eligió una zona deprimida de la ciudad para hacer realidad su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 1200000,
      "saldo": 800000,
      "inicial": 400000,
      "ingreso": -5000
    }
  },
  {
    "id": "p1a_26",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Ciudades Verdes Para el mundo",
    "body": "Su proyecto de Ciudades Verdes se ha convertido en un referente de desarrollo urbano sostenible.\n\nInspiradas por sus resultados, numerosas ciudades del mundo han decidido invertir en su modelo e implementar sus soluciones para mejorar la calidad de vida y proteger el medio ambiente.\n\nA partir de ahora, gane USD 100.000 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "bono_recarga",
          "negocio": "NEGOCIO: Ciudades Verdes Para el mundo",
          "monto": 100000
        }
      ]
    }
  },
  {
    "id": "p1a_27",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Ciudades Verdes Para el mundo",
    "body": "Las principales capitales del mundo han seleccionado su proyecto Ciudades Verdes para el Mundo como modelo piloto de desarrollo urbano sostenible. Su iniciativa será implementada para transformar la calidad de vida de millones de personas y promover una convivencia armónica con la naturaleza. ¡Felicitaciones! Su visión ha contribuido a transformar el mundo.\n\nMultiplique por 1.000 sus ganancias.\nEsta carta solo es válida si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_28",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Centro de Enseñanza Escolar Virtual Mundial",
    "body": "Con el deseo de ayudar a otras personas a aprender, comenzó a crear videos educativos para apoyar a estudiantes y familias. La calidad de su contenido hizo que miles de niños y jóvenes empezaran a seguir sus enseñanzas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 300000,
      "saldo": 200000,
      "inicial": 100000,
      "ingreso": -1000
    }
  },
  {
    "id": "p1a_29",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro de Enseñanza Escolar Virtual Mundial",
    "body": "Su plataforma de educación virtual se ha convertido en una de las más exitosas del mercado. Millones de estudiantes visitan diariamente su Centro de Enseñanza Virtual y un importante inversionista ha decidido financiar su crecimiento para expandir su impacto a nivel internacional.\n\nA partir de ahora, cada vez que pase por RECARGA, reciba USD 30.000 por concepto de utilidades de su empresa.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "bono_recarga",
          "negocio": "NEGOCIO: Centro de Enseñanza Escolar Virtual Mundial",
          "monto": 30000
        }
      ]
    }
  },
  {
    "id": "p1a_30",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro de Enseñanza Escolar Virtual Mundial",
    "body": "Su Centro de Enseñanza Virtual se ha convertido en una de las plataformas educativas más importantes del mundo. Millones de estudiantes acceden gratuitamente a sus contenidos, transformando la educación y ampliando las oportunidades de aprendizaje para las futuras generaciones. ¡Felicitaciones! Su legado ha cambiado el mundo a través de la educación.\n\nMultiplique por 1.000 sus ganancias.\nEsta carta solo es válida si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_31",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Domo Alimentación Saludable y Sostenible",
    "body": "Desarrolló un domo agrícola capaz de producir vegetales de alto valor nutricional en cualquier entorno, sin depender de las condiciones climáticas.\n\nSu innovación puede alimentar a más de 1.000 personas y representa una solución para la seguridad alimentaria.\n\nSu ciudad confía en su proyecto y alquila el primer domo. A partir de ahora, gana USD 100 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 500000,
      "saldo": 450000,
      "inicial": 50000,
      "ingreso": 100
    }
  },
  {
    "id": "p1a_32",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Domo Alimentación Saludable y Sostenible",
    "body": "Gracias a una importante inversión, su empresa amplió la producción y ha instalado 1.000 Domos de Alimentación Saludable y Sostenible en diferentes comunidades. Su innovación mejora la seguridad alimentaria y se consolida como un modelo de desarrollo sostenible.\n\nMultiplique por 1.000 las ganancias obtenidas con su inversión inicial.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_33",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Domo Alimentación Saludable y Sostenible",
    "body": "El Programa Mundial de Alimentos ha seleccionado sus Domos de Alimentación Saludable y Sostenible como una solución innovadora para fortalecer la seguridad alimentaria en las regiones más vulnerables del mundo. Su tecnología contribuirá a combatir el hambre y mejorar la calidad de vida de millones de personas. ¡Felicitaciones! Su innovación ha contribuido a transformar el mundo.\nMultiplique por 1.000 sus ganancias.\nEsta carta solo es válida si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_34",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Recuperación del Aire",
    "body": "La ciudad donde ha vivido registra uno de los índices de contaminación del aire más altos de la región.\n\nHa decidido a cambiar esta realidad, desarrolló un sistema de purificación del aire que funciona con energía solar y contribuye a mejorar la calidad de vida de sus habitantes.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 400000,
      "saldo": 300000,
      "inicial": 100000,
      "ingreso": -1000
    }
  },
  {
    "id": "p1a_35",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Recuperación del Aire",
    "body": "Su sistema de purificación del aire ha demostrado excelentes resultados. Una empresa líder del sector ha decidido invertir en su proyecto y distribuir su tecnología por toda la ciudad, acelerando el crecimiento de su empresa.\n\nA partir de ahora, gane USD 35.000 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "bono_recarga",
          "negocio": "NEGOCIO: Recuperación del Aire",
          "monto": 35000
        }
      ]
    }
  },
  {
    "id": "p1a_36",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Recuperación del Aire",
    "body": "La Organización Mundial de la Salud ha reconocido la eficacia de su sistema de purificación del aire y ha recomendado su implementación en las principales ciudades del mundo. Gobiernos y organismos internacionales han unido esfuerzos para llevar esta tecnología a millones de personas, mejorando la calidad del aire y la salud de las futuras generaciones. ¡FELICIDADES, HA CONTRIBUIDO A MEJORAR LA SALUD DE MILES DE PERSONAS!\nMultiplique por 1000 sus ganancias.\nEsta carta es válida únicamente si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_37",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Agua Potable Para el Mundo",
    "body": "Desarrolló un innovador sistema de potabilización de agua mediante nanotecnología, capaz de llevar agua segura a comunidades donde este recurso es escaso. Su primera planta ya está en funcionamiento y genera ingresos por su alquiler.\n\nA partir de ahora, gane USD 5.000 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 1000000,
      "saldo": 800000,
      "inicial": 200000,
      "ingreso": 4000
    }
  },
  {
    "id": "p1a_38",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Agua Potable Para el Mundo",
    "body": "Su tecnología para potabilizar agua ha demostrado excelentes resultados. Gracias a una importante inversión, su empresa ha instalado y alquilado 10 plantas adicionales, llevando agua potable a más comunidades y consolidando el crecimiento de su negocio.\n\nA partir de ahora, gane USD 50.000 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "bono_recarga",
          "negocio": "NEGOCIO: Agua Potable Para el Mundo",
          "monto": 50000
        }
      ]
    }
  },
  {
    "id": "p1a_39",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Agua Potable Para el Mundo",
    "body": "En el Foro Mundial del Agua, su sistema de potabilización mediante nanotecnología ha sido reconocido como una solución innovadora para ampliar el acceso al agua potable en los países más vulnerables. Gracias al apoyo de organismos internacionales, su tecnología será implementada en distintas regiones del mundo. ¡FELICITACIONES! HA CAMBIADO EL MUNDO CON SU INNOVACIÓN.\n\nMultiplique por 1.000 sus ganancias.\nEsta carta es válida únicamente si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_40",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Centro de Desarrollo Turístico Espacial",
    "body": "Ha iniciado un ambicioso proyecto para construir hoteles autosostenibles fuera de la atmósfera terrestre. Tras adquirir una empresa especializada en granjas autosuficientes en gravedad cero y asociarse con los principales promotores del turismo espacial, se prepara para liderar una nueva industria.\n\nPor ahora, su proyecto requiere grandes inversiones y aún no genera utilidades.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 5000000,
      "saldo": 4500000,
      "inicial": 500000,
      "ingreso": -5000
    }
  },
  {
    "id": "p1a_41",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro de Desarrollo Turístico Espacial",
    "body": "Su Centro de Desarrollo Turístico Espacial ha despertado el interés de inversionistas internacionales. Varios magnates han adquirido el 20 % de su empresa mediante una inversión millonaria, impulsando la expansión de su proyecto. Las reservas para los próximos cinco años confirman el éxito de su modelo de negocio.\n\nA partir de ahora, gane USD 500.000 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "bono_recarga",
          "negocio": "NEGOCIO: Centro de Desarrollo Turístico Espacial",
          "monto": 500000
        }
      ]
    }
  },
  {
    "id": "p1a_42",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro de Desarrollo Turístico Espacial",
    "body": "Su Centro de Desarrollo Turístico Espacial ha sido seleccionado como base para la investigación científica y el desarrollo de tecnologías que permitirán la vida humana fuera de la Tierra. Su proyecto contribuirá a los futuros programas de exploración y colonización espacial. ¡FELICITACIONES! HA CAMBIADO EL MUNDO CON SU INNOVACIÓN.\n\nMultiplique por 1.000 sus ganancias.\nEsta carta solo es válida si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_43",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Centro de Psico Inteligencia Artificial",
    "body": "Desarrolló un algoritmo basado en inteligencia artificial capaz de analizar patrones de comportamiento y apoyar a los profesionales en el tratamiento de fobias y trastornos emocionales. Su innovación ha demostrado excelentes resultados y ya se utiliza en varios centros de atención psicológica de su ciudad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 200000,
      "saldo": 160000,
      "inicial": 40000,
      "ingreso": 1000
    }
  },
  {
    "id": "p1a_44",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro de Psico Inteligencia Artificial",
    "body": "Su algoritmo de apoyo psicológico basado en inteligencia artificial ha demostrado excelentes resultados. Cada vez más centros especializados han decidido invertir en su empresa e implementar su tecnología, ampliando el acceso a tratamientos personalizados para miles de pacientes.\n\nAhora sus ingresos son 100 veces mayores que los obtenidos al inicio de su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "multiplicar_flujo_negocio",
          "negocio": "NEGOCIO: Centro de Psico Inteligencia Artificial",
          "factor": 100
        }
      ]
    }
  },
  {
    "id": "p1a_45",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro de Psico Inteligencia Artificial",
    "body": "Su Algoritmo de Ayuda Psicológica basado en Inteligencia Artificial ha revolucionado la atención de la salud mental. Tras demostrar su eficacia en millones de personas, la Organización Mundial de la Salud lo ha reconocido como uno de los mayores avances para el bienestar de la humanidad y ha promovido su implementación en centros de salud de todo el mundo. ¡FELICIDADES, HA CAMBIADO EL MUNDO CON SU INNOVACIÓN!\nMultiplique por 1000 sus ganancias.\nEsta carta es válida si previamente ha recibido un inversionista en su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_46",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Centro Médico Virtual Para el Mundo",
    "body": "Convencido de que la salud debe estar al alcance de todos, creó una plataforma digital gratuita que, mediante inteligencia artificial, permite a médicos de cualquier parte del mundo brindar orientación y asistencia a pacientes sin importar su ubicación. Su iniciativa ha reunido a miles de profesionales de la salud, incluidos reconocidos especialistas, convirtiéndose en una red médica de alcance mundial.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 300000,
      "saldo": 280000,
      "inicial": 20000,
      "ingreso": 1
    }
  },
  {
    "id": "p1a_47",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro Médico Virtual Para el Mundo",
    "body": "Una fundación internacional ha realizado una donación millonaria para expandir su Centro Médico Virtual para el Mundo. Gracias a este respaldo, millones de personas podrán acceder a orientación médica de calidad sin importar su ubicación.\n\nA partir de ahora, gane USD 30.000 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "bono_recarga",
          "negocio": "NEGOCIO: Centro Médico Virtual Para el Mundo",
          "monto": 30000
        }
      ]
    }
  },
  {
    "id": "p1a_48",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Centro Médico Virtual Para el Mundo",
    "body": "La Organización Mundial de la Salud ha seleccionado su plataforma de Centros Médicos Virtuales como modelo para transformar la atención médica en el mundo. Gracias a la inteligencia artificial y a la colaboración de miles de profesionales de la salud, millones de personas tendrán acceso a atención médica de calidad, sin importar dónde se encuentren. ¡FELICIDADES, HA CAMBIADO EL MUNDO CON SU INNOVACIÓN!\nMultiplique por 1000 sus ganancias.\nEsta carta es válida únicamente si previamente ha conseguido un inversionista",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_49",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: BANCA ÉTICA",
    "body": "Usted y su equipo tienen la oportunidad de fundar un Banco Ético, una entidad financiera que solo capta recursos e invierte en empresas con sólidos principios humanos, sociales y ambientales. Su modelo demuestra que es posible generar rentabilidad sin renunciar a los valores.\n\nLos inversionistas recibirán una rentabilidad del 4 % anual por sus depósitos y los préstamos se otorgarán con una tasa del 8 % anual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1a_50",
    "type": "mercado1",
    "perception": 1,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: TECNOLOGÍA",
    "body": "Movido por el deseo de mejorar la inclusión, desarrolló una aplicación que permite a las personas con discapacidad visual comunicarse y acceder con mayor facilidad al mundo digital. Su proyecto está cambiando vidas, aunque todavía no genera ingresos.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 100000,
      "saldo": 70000,
      "inicial": 30000,
      "ingreso": -30
    }
  },
  {
    "id": "p1a_51",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: TECNOLOGÍA",
    "body": "Su aplicación para facilitar la comunicación de las personas con discapacidad visual ha demostrado un gran impacto social. Un grupo internacional de inversionistas y expertos en mercadeo ha adquirido el 20 % de su empresa para impulsar su expansión a nivel mundial. Gracias a esta alianza estratégica, su aplicación llegará a millones de personas.\n\nA partir de ahora, gane USD 30.000 cada vez que pase por RECARGA.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "bono_recarga",
          "negocio": "NEGOCIO: TECNOLOGÍA",
          "monto": 30000
        }
      ]
    }
  },
  {
    "id": "p1a_52",
    "type": "mercado1",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: TECNOLOGÍA",
    "body": "Su aplicación para facilitar la comunicación de las personas con discapacidad visual ha sido reconocida por la Organización Mundial de la Salud como un modelo de innovación e inclusión. Hoy millones de personas en todo el mundo disfrutan de una mayor autonomía y una mejor calidad de vida gracias a su tecnología. ¡FELICIDADES HA CAMBIADO EL MUNDO CON SU INNOVACIÓN!\n\nMultiplique por 1.000 sus ganancias.\nEsta carta solo es válida si previamente obtuvo un inversionista para su proyecto.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_1",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Coliving - Casa en venta (6 habitaciones – 3 baños)",
    "body": "Una persona de avanzada edad vende una casa de 6 habitaciones y 3 baños, sin garaje, ubicada en un barrio popular. Aunque requiere mantenimiento, el precio incluye un negocio de alquiler en funcionamiento. Usted negocia la compra por debajo del valor mínimo de la zona.\n\nValor de mercado en la zona: USD 220.000 a USD 270.000.\n\nGanancia esperada al vender: 25 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 200000,
      "hip_rem": 160000,
      "inicial": 50000,
      "ingreso": 750
    }
  },
  {
    "id": "p1b_2",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Coliving - Casa en venta (10 habitaciones – 5 baños)",
    "body": "Los herederos de una propiedad desean vender una casa de 10 habitaciones y 5 baños, sin garaje, ubicada en un barrio popular y en buen estado de mantenimiento. El precio incluye un negocio de alquiler en funcionamiento. Usted logra adquirirla por el valor más bajo de la zona.\n\nValor de mercado en la zona: USD 290.000 a USD 430.000.\n\nGanancia esperada al vender: 45 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 290000,
      "hip_rem": 205000,
      "inicial": 90000,
      "ingreso": 900
    }
  },
  {
    "id": "p1b_3",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Coliving - Casa en venta (12 habitaciones – 12 baños)",
    "body": "Por diferencias entre los socios, se vende una casa de 12 habitaciones y 12 baños, con cocina comunal, sin garaje y ubicada cerca de un sector universitario. Requiere un mantenimiento mínimo. Usted logra adquirirla por debajo del valor mínimo de la zona.\n\nValor de mercado en la zona: USD 550.000 a USD 750.000.\n\nGanancia esperada al vender: 35 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 500000,
      "hip_rem": 360000,
      "inicial": 150000,
      "ingreso": 3000
    }
  },
  {
    "id": "p1b_4",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Casas Colindantes",
    "body": "En un sector con cambio de uso del suelo, se venden dos casas colindantes con gran potencial para desarrollar un edificio de altura. Las construcciones están en muy mal estado, por lo que su mayor valor está en el terreno. Usted logra negociarlas por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 230.000 a USD 290.000 cada una.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 370000,
      "hip_rem": 260000,
      "inicial": 111000,
      "ingreso": -600
    }
  },
  {
    "id": "p1b_5",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Casas Colindantes",
    "body": "Una constructora busca adquirir dos casas colindantes para desarrollar un edificio. Cuenta con financiación aprobada y ofrece USD 600.000 por la compra inmediata.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "venta_propiedad",
          "propiedad": "Casas Colindantes",
          "precio": 600000
        }
      ]
    }
  },
  {
    "id": "p1b_6",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Coliving - Casas con habitaciones de Alquiler",
    "body": "Un grupo de inversionistas busca adquirir casas destinadas al alquiler por habitaciones. Le ofrece el valor de mercado, con la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_7",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Coliving - Casas con habitaciones de Alquiler",
    "body": "Un grupo de inversionistas busca adquirir casas destinadas al alquiler por habitaciones. Le ofrece un 30 % adicional sobre la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_8",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Coliving - Casas con habitaciones de Alquiler",
    "body": "Un grupo de inversionistas busca adquirir casas destinadas al alquiler por habitaciones. Le ofrece un 10 % adicional sobre la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_9",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Coliving - Casas con habitaciones de Alquiler",
    "body": "Un grupo de inversionistas busca adquirir casas destinadas al alquiler por habitaciones. Le ofrece un 10 % menos de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_10",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Edificio 6 apartamentos",
    "body": "Se vende un edificio de 6 apartamentos ubicado en una zona turística, actualmente arrendados mediante plataformas de alquiler vacacional. Sus propietarios necesitan liquidez para financiar una nueva inversión. Usted logra adquirirlo por el menor valor de la zona.\n\nValor de mercado en la zona: USD 720.000 a USD 950.000.\n\nGanancia esperada al vender: 25 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 720000,
      "hip_rem": 515000,
      "inicial": 210000,
      "ingreso": 2200
    }
  },
  {
    "id": "p1b_11",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Edificio 8 apartamentos con local",
    "body": "Por un conflicto entre los propietarios, se vende un edificio de 8 amplios apartamentos y un local comercial, ubicado cerca de estaciones de transporte y de importantes vías. El inmueble presenta conflictos con algunos inquilinos y requiere una remodelación integral, que podría duplicar el número de apartamentos.\n\nValor de mercado en la zona: USD 670.000 a USD 860.000.\n\nGanancia esperada al vender: 60 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 560000,
      "hip_rem": 500000,
      "inicial": 120000,
      "ingreso": 1200
    }
  },
  {
    "id": "p1b_12",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Edificio 10 apartamentos",
    "body": "Los herederos de un edificio de 10 apartamentos desean vender la propiedad. El inmueble ha permanecido arrendado durante años, con baja rotación de inquilinos y sin necesidad de mantenimiento. Usted logro negociarlo al precio mínimo de la zona.\n\nValor de mercado en la zona: USD 860.000 a USD 1.000.000.\n\nGanancia esperada al vender: 10 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 860000,
      "hip_rem": 605000,
      "inicial": 260000,
      "ingreso": 2700
    }
  },
  {
    "id": "p1b_13",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Edificio 15 apartamentos 2 locales",
    "body": "Un grupo de inversión vende un edificio de 15 apartamentos y 2 locales comerciales, ubicado en una zona turística. Sus propietarios necesitan liquidez para reinvertir en un nuevo proyecto. El inmueble requiere mantenimiento y usted logra adquirirlo por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 1.800.000 a USD 2.500.000.\n\nGanancia esperada al vender: 30 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 1740000,
      "hip_rem": 1300000,
      "inicial": 500000,
      "ingreso": 5300
    }
  },
  {
    "id": "p1b_14",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Edificio 30 apartamentos con 6 locales comerciales",
    "body": "Por quiebra, una constructora vende un edificio casi terminado, ubicado en una zona popular. La licencia y los permisos están en regla. Solo falta finalizar la obra. Usted logra adquirirlo a un excelente precio.\n\nValor de mercado en la zona: USD 2.000.000 a USD 2.290.000.\n\nGanancia esperada al vender: 40 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 1350000,
      "hip_rem": 1250000,
      "inicial": 300000,
      "ingreso": 3200
    }
  },
  {
    "id": "p1b_15",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Edificio 50 apartamentos con 5 locales comerciales",
    "body": "Un fondo internacional de inversión inmobiliaria vende un edificio de 50 apartamentos y 5 locales comerciales debido a cambios en las políticas tributarias para la inversión extranjera. El inmueble requiere una remodelación mínima y usted logra adquirirlo por un valor muy inferior al del mercado gracias al pago inmediato.\n\nValor de mercado en la zona: USD 6.140.000 a USD 10.000.000.\n\nGanancia esperada al vender: 45 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 5770000,
      "hip_rem": 4060000,
      "inicial": 1710000,
      "ingreso": 18000
    }
  },
  {
    "id": "p1b_16",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Edificios con Locales",
    "body": "Un grupo internacional de inversión inmobiliaria busca adquirir edificios con locales comerciales. Le ofrece la ganancia esperada y el pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_17",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Edificios con Locales",
    "body": "Un inversionista busca adquirir un edificio con locales comerciales. Le ofrece un 30 % adicional sobre la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_18",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Edificios con Locales",
    "body": "Inversionista busca edificio con locales. Ofrece 10% menos del porcentaje de la ganancia esperada. Pago inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_19",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Edificios con Locales",
    "body": "Un inversionista busca adquirir un edificio con locales comerciales. Le ofrece un 20 % menos de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p1b_20",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Pent House",
    "body": "Un reconocido artista, afectado por una quiebra financiera, vende un espectacular penthouse ubicado en el sector más exclusivo de la ciudad. El inmueble, completamente remodelado y con una vista privilegiada, se ofrece al menor valor de la zona. Usted logra negociar un 5 % adicional de descuento sobre el precio ofrecido.\n\nValor de mercado en la zona: USD 290.000 a USD 570.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 270000,
      "hip_rem": 190000,
      "inicial": 80000,
      "ingreso": -2100
    }
  },
  {
    "id": "p1b_21",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "Pent House",
    "body": "Artista ganador del Grammy busca Pent House en el mejor barrio de la ciudad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ofrece": 260000,
      "efectos": [
        {
          "tipo": "venta_propiedad",
          "propiedad": "Pent House",
          "precio": 260000
        }
      ]
    }
  },
  {
    "id": "p1b_22",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Finca de recreo",
    "body": "Por una crisis financiera, se vende una hermosa finca ubicada muy cerca de la capital. El inmueble ofrece un entorno ideal para disfrutar con su familia y amigos. Usted logra adquirirla por el menor valor de la zona.\n\nValor de mercado en la zona: USD 140.000 a USD 170.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 140000,
      "hip_rem": 100000,
      "inicial": 40000,
      "ingreso": -1400
    }
  },
  {
    "id": "p1b_23",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "Finca de recreo",
    "body": "Joven familia busca finca de recreo cerca a la ciudad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ofrece": 140000,
      "efectos": [
        {
          "tipo": "venta_propiedad",
          "propiedad": "Finca de recreo",
          "precio": 140000
        }
      ]
    }
  },
  {
    "id": "p1b_24",
    "type": "mercado2",
    "perception": 1,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Finca de recreo",
    "body": "Los jóvenes herederos de una prestigiosa familia venden una exclusiva finca de recreo con piscina, mirador, habitaciones climatizadas y vista al mar. La propiedad se ofrece a un precio acorde con el valor de mercado de la zona.\n\nValor de mercado en la zona: USD 570.000 a USD 710.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 700000,
      "hip_rem": 490000,
      "inicial": 210000,
      "ingreso": -4000
    }
  },
  {
    "id": "p1b_25",
    "type": "mercado2",
    "perception": 1,
    "subtype": "demanda",
    "category": null,
    "title": "Finca de recreo",
    "body": "Un reconocido escritor busca una finca de recreo con vista al mar para inspirarse y escribir su próxima obra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ofrece": 680000,
      "efectos": [
        {
          "tipo": "venta_propiedad",
          "propiedad": "Finca de recreo",
          "precio": 680000
        }
      ]
    }
  },
  {
    "id": "p1b_26",
    "type": "mercado2",
    "perception": 1,
    "subtype": "problema",
    "category": null,
    "title": "Problemas con arrendatarios",
    "body": "Por no elaborar contratos de arrendamiento adecuados, deberá iniciar un proceso legal para proteger sus derechos como propietario.\n\nSi tiene una propiedad arrendada, pague a su abogado 3 veces el flujo de efectivo mensual de esa propiedad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "pago_multiplo_flujo_propiedad",
          "multiplo": 3,
          "alcance": "una"
        }
      ]
    }
  },
  {
    "id": "p2a_1",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Operadora de Centros comerciales Super Mall",
    "body": "Las bajas ventas en varios centros comerciales han reducido las utilidades de una importante empresa operadora.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "SUPM",
      "precio": 20,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_2",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Operadora de Centros comerciales Super Mall",
    "body": "Las ventas de los locales comerciales de un reconocido operador de centros comerciales se han mantenido estables durante los últimos meses.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "SUPM",
      "precio": 30,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_3",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Operadora de Centros comerciales Super Mall",
    "body": "La economía atraviesa un período de fuerte crecimiento. Las ventas en los centros comerciales alcanzan niveles récord.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "SUPM",
      "precio": 50,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_4",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Cruceros de Turismo WorldSea",
    "body": "La desaceleración económica ha reducido la demanda de viajes y afectado los resultados financieros de una importante empresa de cruceros.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 15,
      "rango": "$ 10 a $ 40",
      "dividendos": false
    }
  },
  {
    "id": "p2a_5",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción de Cruceros de Turismo WorldSea",
    "body": "Esta importante empresa de cruceros ha mantenido un crecimiento constante durante el último año, fortaleciendo su posición en el mercado.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 30,
      "rango": "$ 10 a $ 40",
      "dividendos": false
    }
  },
  {
    "id": "p2a_6",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Cruceros de Turismo WorldSea",
    "body": "Tras una temporada turística excepcional, esta importante empresa de cruceros alcanzó resultados récord, impulsando una fuerte valorización de sus acciones.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 50,
      "rango": "$ 10 a $ 40",
      "dividendos": false
    }
  },
  {
    "id": "p2a_7",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Cruceros de Turismo WorldSea",
    "body": "La crisis económica mundial ha golpeado con fuerza al sector turístico y esta importante línea de cruceros atraviesa el peor momento de su historia.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 10,
      "rango": "$ 10 a $ 40",
      "dividendos": false
    }
  },
  {
    "id": "p2a_8",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "Las dos mayores economías del mundo han iniciado una guerra comercial, aumentando la incertidumbre en los mercados internacionales.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez en los mercados?\nc. ¿Cuál sería la tendencia de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 4000,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p2a_9",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "Las dos mayores economías del mundo han alcanzado una tregua comercial, fortaleciendo la confianza en los mercados internacionales.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez en los mercados?\nc. ¿Cuál sería la tendencia de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 3200,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p2a_10",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "La economía mundial atraviesa un período de fuerte crecimiento, impulsando la confianza de inversionistas y empresas.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez en los mercados?\nc. ¿Cuál sería la tendencia de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 2500,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p2a_11",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "Una grave pandemia afecta la economía mundial, generando incertidumbre en los mercados.\n\na. ¿El precio del oro subiría o bajaría? ¿Por qué?\nb. ¿Habría mayor o menor liquidez en los mercados?\nc. ¿Cuál sería la tendencia de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 2900,
      "rango": "$ 2.500 a $ 4.000",
      "dividendos": false
    }
  },
  {
    "id": "p2a_12",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "La OPEP acordó reducir la producción de petróleo para aumentar su precio. Usted se encuentra en un país exportador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 42,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_13",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "La OPEP acordó aumentar la producción de petróleo para reducir su precio. Usted se encuentra en un país exportador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 35,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_14",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "¡Guerra comercial entre las potencias mundiales! Esto hace que la demanda mundial de petróleo disminuya a sus mínimos históricos.\n\nUsted se encuentra en un país exportador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi las respuestas son correctas, podrá comprar o vender",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 20,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_15",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "La guerra comercial entre las principales economías del mundo ha reducido la demanda de petróleo. Usted se encuentra en un país exportador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 18,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_16",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "La tregua comercial entre las principales economías del mundo ha impulsado la demanda de petróleo. Usted se encuentra en un país importador de petróleo.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá comprar o vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 38,
      "rango": "$ 20 a $ 50",
      "dividendos": false
    }
  },
  {
    "id": "p2a_17",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Emprendimiento",
    "body": "Ha decidido emprender con sus propios ahorros y dedicar todo su tiempo a atender su negocio. Por esta razón, no podrá abrir nuevas sedes, desarrollar otros emprendimientos ni servicios profesionales.\n\nSi adquiere esta carta, devuelva todas las cartas de Emprendimientos y/o Servicios Profesionales que posea y recupere del banco el dinero invertido en ellas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "saldo": 15000,
      "inicial": 5000,
      "ingreso": 800,
      "efectos": [
        {
          "tipo": "devolver_negocios"
        },
        {
          "tipo": "negocio_exclusivo"
        }
      ]
    }
  },
  {
    "id": "p2a_18",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Emprendimiento",
    "body": "Ha iniciado un emprendimiento con sus ahorros y dedica todo el tiempo libre de su trabajo a atenderlo. Por esta razón, no podrá abrir nuevas sedes, desarrollar otros emprendimientos ni servicios profesionales.\n\nSi adquiere esta carta, devuelva todas las cartas de Emprendimientos y/o Servicios Profesionales que posea y reclame al banco el dinero invertido en ellas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "saldo": 15000,
      "inicial": 5000,
      "ingreso": 800,
      "efectos": [
        {
          "tipo": "devolver_negocios"
        },
        {
          "tipo": "negocio_exclusivo"
        }
      ]
    }
  },
  {
    "id": "p2a_19",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Servicios Profesionales",
    "body": "Tras culminar una exitosa carrera profesional y obtener dos posgrados, ha creado su portafolio de servicios profesionales. Dedica todo el tiempo libre de su trabajo a fortalecer su ejercicio profesional. Por esta razón, no podrá desarrollar otros servicios profesionales, abrir nuevas sedes, ni crear emprendimientos.\n\nSi adquiere esta carta, devuelva todas las cartas de Emprendimientos y/o Servicios Profesionales que posea y reclame al banco el dinero invertido en ellas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "saldo": 30000,
      "inicial": 10000,
      "ingreso": 900,
      "efectos": [
        {
          "tipo": "devolver_negocios"
        },
        {
          "tipo": "negocio_exclusivo"
        }
      ]
    }
  },
  {
    "id": "p2a_20",
    "type": "mercado1",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Emprendimiento",
    "body": "Un empresario le ofrece USD 50.000 por su emprendimiento, si ha estandarizado sus procesos mediante manuales de operación.\n\nSi inicialmente no estaba interesado en escalar su negocio, aún podrá aceptar la oferta si obtiene 5 o 6 al lanzar el dado. Para intentarlo, deberá pagar USD 5.000 al banco.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2a_21",
    "type": "mercado1",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Emprendimiento",
    "body": "El éxito de su emprendimiento le permite seguir expandiéndose. Si ya ha abierto más de 5 sedes, podrá abrir 5 sedes adicionales.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2a_22",
    "type": "mercado1",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Emprendimiento",
    "body": "Su emprendimiento ha demostrado un crecimiento sólido. Un importante inversionista le ofrece USD 600.000 si su empresa ya cuenta con 10 sedes o más.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2a_23",
    "type": "mercado1",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Emprendimiento",
    "body": "Ha ingresado al país una empresa altamente tecnificada. Su eficiencia, calidad y economías de escala le permiten ofrecer precios difíciles de igualar.\n\nSi tiene 3 o más emprendimientos, su marca prevalecerá y no quebrará.\n\nSi tiene menos de 3 emprendimientos, su negocio sobrevivirá durante dos turnos más y luego quebrará.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2a_24",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Servicios Profesionales",
    "body": "Tras culminar una exitosa carrera profesional y obtener dos posgrados, ha creado su portafolio de servicios profesionales.\n\nSin embargo, su visión va más allá: está desarrollando una estrategia para convertir su práctica profesional en una empresa de servicios capaz de crecer y expandirse.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "saldo": 32000,
      "inicial": 8000,
      "ingreso": 320
    }
  },
  {
    "id": "p2a_25",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Servicios Profesionales",
    "body": "Tras culminar una exitosa carrera profesional y obtener dos posgrados, ha creado su portafolio de servicios profesionales.\n\nSin embargo, su visión va más allá: está desarrollando una estrategia para convertir su práctica profesional en una empresa de servicios capaz de crecer y expandirse.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "saldo": 32000,
      "inicial": 8000,
      "ingreso": 320
    }
  },
  {
    "id": "p2a_26",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Servicios Profesionales",
    "body": "Tras culminar una exitosa carrera profesional y obtener dos posgrados, ha creado su portafolio de servicios profesionales.\n\nSin embargo, su visión va más allá: está desarrollando una estrategia para convertir su práctica profesional en una empresa de servicios capaz de crecer y expandirse.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "saldo": 32000,
      "inicial": 8000,
      "ingreso": 320
    }
  },
  {
    "id": "p2a_27",
    "type": "mercado1",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Servicios Profesionales",
    "body": "El éxito de su empresa de servicios profesionales le permite seguir expandiéndose. Si ya cuenta con 5 sedes o más, podrá abrir 5 sedes adicionales.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2a_28",
    "type": "mercado1",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Servicios Profesionales",
    "body": "El crecimiento de su empresa de servicios profesionales ha llamado la atención de un importante inversionista. Si su empresa cuenta con 10 sedes o más, recibirá una oferta de inversión por USD 800.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2a_29",
    "type": "mercado1",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Servicios Profesionales",
    "body": "Ha llegado al país una gran empresa de servicios profesionales que, gracias a la inteligencia artificial, su experiencia internacional y sus economías de escala, ofrece servicios de excelente calidad a precios muy competitivos.\n\nSi su empresa de servicios profesionales tiene 3 o más sedes, su marca prevalecerá y no quebrará.\n\nSi tiene menos de 3 sedes, su empresa de servicios profesionales sobrevivirá durante dos turnos más y luego quebrará.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2a_30",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Emprendimiento",
    "body": "Ha iniciado un emprendimiento con sus ahorros y ha estandarizado sus procesos mediante manuales de operación.\n\nGracias a ello, puede delegar funciones y concentrarse en expandir su negocio con nuevas sedes.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "saldo": 15000,
      "inicial": 5000,
      "ingreso": 300
    }
  },
  {
    "id": "p2a_31",
    "type": "mercado1",
    "perception": 2,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Emprendimiento",
    "body": "Ha iniciado un emprendimiento con sus ahorros y ha desarrollado manuales de operación para delegar funciones.\n\nGracias a ello, puede dedicar su tiempo a expandir su empresa y abrir nuevas sedes.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "saldo": 15000,
      "inicial": 5000,
      "ingreso": 300
    }
  },
  {
    "id": "p2b_1",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "La familia de un joven profesional recién graduado vende un excelente apartamento ubicado en una de las mejores zonas de la ciudad. El inmueble no requiere mantenimiento y se encuentra en excelentes condiciones. Usted no negoció su precio.\n\nValor de mercado en la zona: USD 60.000 a USD 75.000.\n\nGanancia esperada al vender: 10% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 70000,
      "hip_rem": 50000,
      "inicial": 20000,
      "ingreso": 40
    }
  },
  {
    "id": "p2b_2",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Una empresa vende un hermoso apartamento de 1 habitación, 1 baño y 1 garaje, ubicado en una de las mejores zonas de la ciudad. El inmueble se encuentra en excelente estado. Usted no negoció su precio.\n\nValor de mercado en la zona: USD 70.000 a USD 90.000.\n\nGanancia esperada al vender: 5% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 80000,
      "hip_rem": 61000,
      "inicial": 20000,
      "ingreso": 30
    }
  },
  {
    "id": "p2b_3",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Inversionista vende apartamento de 1 habitación, 1 baño y 1 garaje, ubicado cerca de una prestigiosa universidad. Usted no negoció su precio.\n\nValor de mercado en la zona: USD 40.000 a USD 55.000.\n\nGanancia esperada al vender: 8% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 50000,
      "hip_rem": 41000,
      "inicial": 10000,
      "ingreso": -100
    }
  },
  {
    "id": "p2b_4",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Por dificultades financieras, un joven profesional vende apartamento de 1 habitación, 1 baño y 1 garaje, ubicado cerca de la zona financiera de la ciudad. La propiedad estaba a punto de ser ejecutada y usted logra adquirirla por el menor valor de la zona. El apartamento requiere una remodelación integral.\n\nValor de mercado en la zona: USD 40.000 a USD 60.000.\n\nGanancia esperada al vender: 40% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "hip_rem": 35000,
      "inicial": 10000,
      "ingreso": -170
    }
  },
  {
    "id": "p2b_5",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Un trabajador de una empresa farmacéutica, próximo a contraer matrimonio, vende apartamento de 1 habitación y 1 baño, sin garaje, ubicado en una zona industrial. El inmueble requiere mantenimiento. Usted logra adquirirlo con un 20% de descuento sobre el menor valor de la zona.\n\nValor de mercado en la zona: USD 25.000 a USD 35.000.\n\nGanancia esperada al vender: 40% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "hip_rem": 19000,
      "inicial": 4000,
      "ingreso": 150
    }
  },
  {
    "id": "p2b_6",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 1H/1B",
    "body": "Inversionista busca adquirir apartamento de 1 habitación y 1 baño. Ofrece la ganancia esperada y el pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_7",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 1H/1B",
    "body": "Inversionista busca adquirir apartamento de 1 habitación y 1 baño. Ofrece 50% más del porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_8",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 1H/1B",
    "body": "Inversionista busca adquirir apartamento de 1 habitación y 1 baño. Ofrece 10% más del porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_9",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 1H/1B",
    "body": "Inversionista busca adquirir apartamento de 1 habitación y 1 baño. Ofrece 20% más del porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_10",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un alto ejecutivo de una multinacional es trasladado a otro país y pone en venta un magnífico apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado cerca del centro financiero. El inmueble no requiere mantenimiento. Usted logra adquirirlo por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 120.000 a USD 160.000.\n\nGanancia esperada al vender: 30% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 110000,
      "hip_rem": 80000,
      "inicial": 30000,
      "ingreso": 40
    }
  },
  {
    "id": "p2b_11",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un alto ejecutivo de una multinacional ha perdido su empleo y pone en venta un magnífico apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado en una de las mejores zonas de la ciudad. El inmueble requiere mantenimiento. Usted logra adquirirlo por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 110.000 a USD 140.000.\n\nGanancia esperada al vender: 25% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 90000,
      "hip_rem": 61000,
      "inicial": 30000,
      "ingreso": 200
    }
  },
  {
    "id": "p2b_12",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/2B",
    "body": "Una joven pareja, a la espera de su primer hijo, vende apartamento de 2 habitaciones, 2 baños y 1 garaje, ubicado en una zona céntrica de la ciudad. El inmueble requiere mantenimiento. Usted logra adquirirlo por debajo del menor valor de la zona. Su estrategia es obtener una ganancia de capital, por lo que no le interesa arrendarlo.\n\nValor de mercado en la zona: USD 110.000 a USD 140.000.\n\nGanancia esperada al vender: 80% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 60000,
      "hip_rem": 40000,
      "inicial": 20000,
      "ingreso": -480
    }
  },
  {
    "id": "p2b_13",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/2B",
    "body": "Usted negocia la compra de apartamento abandonado de 2 habitaciones y 2 baños, ubicado en la zona financiera de la ciudad, cuyos propietarios residen en el exterior. La propiedad estaba a punto de ser ejecutada y usted logra adquirirla por debajo del menor valor de la zona. El inmueble requiere una remodelación integral.\n\nValor de mercado en la zona: USD 100.000 a USD 150.000.\n\nGanancia esperada al vender: 70% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 50000,
      "hip_rem": 48000,
      "inicial": 10000,
      "ingreso": 300
    }
  },
  {
    "id": "p2b_14",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un profesor se traslada a otra ciudad y pone en venta apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado cerca del centro universitario. El inmueble no requiere mantenimiento. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 95.000 a USD 110.000.\n\nGanancia esperada al vender: 5% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 100000,
      "hip_rem": 70000,
      "inicial": 30000,
      "ingreso": 60
    }
  },
  {
    "id": "p2b_15",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un ejecutivo de una empresa manufacturera es trasladado a otra ciudad y pone en venta apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado cerca del sector industrial. El inmueble requiere mantenimiento. Usted logra adquirirlo por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 90.000 a USD 110.000.\n\nGanancia esperada al vender: 40% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 70000,
      "hip_rem": 56000,
      "inicial": 20000,
      "ingreso": -90
    }
  },
  {
    "id": "p2b_16",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/2B",
    "body": "Los padres de unos jóvenes recién graduados venden apartamento de 2 habitaciones, 2 baños y sin garaje, ubicado cerca de un sector universitario. El inmueble requiere mantenimiento. Usted logra adquirirlo por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 80.000 a USD 120.000.\n\nGanancia esperada al vender: 40% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 70000,
      "hip_rem": 54000,
      "inicial": 20000,
      "ingreso": -120
    }
  },
  {
    "id": "p2b_17",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Por dificultades financieras, una familia vende apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado en una zona céntrica de la ciudad. El inmueble requiere una remodelación integral. Usted logra adquirirlo por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 50.000 a USD 90.000.\n\nGanancia esperada al vender: 70% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 30000,
      "hip_rem": 25000,
      "inicial": 10000,
      "ingreso": 300
    }
  },
  {
    "id": "p2b_18",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Por separación familiar, se vende apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado en un barrio popular de la ciudad. El inmueble requiere una remodelación integral. Usted logra adquirirlo con un 60% de descuento sobre el menor valor de la zona.\n\nValor de mercado en la zona: USD 55.000 a USD 80.000.\n\nGanancia esperada al vender: 45% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 30000,
      "hip_rem": 31000,
      "inicial": 10000,
      "ingreso": -200
    }
  },
  {
    "id": "p2b_19",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 2H/1B y 2H/2B",
    "body": "Inversionista busca adquirir apartamentos de 2 habitaciones con 1 o 2 baños. Ofrece la ganancia esperada y el pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_20",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 2H/1B y 2H/2B",
    "body": "Inversionista busca adquirir apartamentos de 2 habitaciones con 1 o 2 baños. Ofrece 20% más del porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_21",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 2H/1B y 2H/2B",
    "body": "Inversionista busca adquirir apartamentos de 2 habitaciones con 1 o 2 baños. Ofrece 10% más del porcentaje de la ganancia esperada, El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_22",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 2H/1B y 2H/2B",
    "body": "Inversionista busca adquirir apartamentos de 2 habitaciones con 1 o 2 baños. Ofrece 20% más del porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_23",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 3H/2B",
    "body": "Por un cambio de empleo, una joven familia vende un modesto apartamento de 3 habitaciones, 2 baños y 1 garaje, ubicado en un barrio popular de la ciudad. El inmueble requiere una remodelación importante. Usted logra adquirirlo por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 110.000 a USD 140.000.\n\nGanancia esperada al vender: 35% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 90000,
      "hip_rem": 75000,
      "inicial": 20000,
      "ingreso": 190
    }
  },
  {
    "id": "p2b_24",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 3H/2B",
    "body": "Por ejecución judicial, se vende apartamento de 3 habitaciones, 2 baños y 1 garaje, ubicado cerca del sector industrial de la capital. El inmueble requiere una remodelación importante. Usted logra adquirirlo por debajo del menor valor de la zona, días antes de su ejecución. Su estrategia es obtener una ganancia de capital, por lo que no tiene previsto arrendarlo.\n\nValor de mercado en la zona: USD 190.000 a USD 220.000.\n\nGanancia esperada al vender: 50% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 110000,
      "hip_rem": 95000,
      "inicial": 30000,
      "ingreso": -350
    }
  },
  {
    "id": "p2b_25",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 3H/2B",
    "body": "Inversionista busca adquirir apartamento de 3 habitaciones y 2 baños. Ofrece el porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_26",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 3H/2B",
    "body": "Inversionista busca adquirir apartamento de 3 habitaciones y 2 baños. Ofrece 20% más del porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_27",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Apartamento 3H/2B",
    "body": "Inversionista busca adquirir apartamento de 3 habitaciones y 2 baños. Ofrece 10% más del porcentaje de la ganancia esperada. El pago será inmediato.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_28",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Casas Colindantes",
    "body": "Los propietarios de dos casas colindantes, ubicadas en un barrio popular, deciden venderlas. El terreno permite desarrollar un edificio de gran altura. Las construcciones se encuentran en muy mal estado, por lo que su mayor valor está en el suelo. Usted logra adquirirlas por debajo del menor valor de la zona.\n\nValor de mercado en la zona: USD 230.000 a USD 290.000 cada una.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 370000,
      "hip_rem": 259000,
      "inicial": 111000,
      "ingreso": -1500
    }
  },
  {
    "id": "p2b_29",
    "type": "mercado2",
    "perception": 2,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Casas Colindantes",
    "body": "Una constructora busca adquirir dos casas colindantes para desarrollar un edificio. Cuenta con financiación aprobada y ofrece USD 600.000 por la compra inmediata.\n\na. ¿Hay mayor o menor liquidez?\nb. ¿Cuál sería la tendencia esperada de las tasas de interés?\n\nSi responde correctamente, podrá vender.",
    "requiresAnswer": true,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "venta_propiedad",
          "propiedad": "Casas Colindantes",
          "precio": 600000
        }
      ]
    }
  },
  {
    "id": "p2b_30",
    "type": "mercado2",
    "perception": 2,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Finca de Recreo",
    "body": "Siempre ha soñado con tener una finca de recreo cerca de la ciudad. Después de una excelente negociación, adquiere una hermosa parcela con una acogedora casa de campo, ideal para disfrutar con su familia y amigos.\n\nValor de mercado en la zona: USD 160.000 a USD 290.000.\n\nGanancia esperada al vender: 45% sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 140000,
      "hip_rem": 100000,
      "inicial": 40000,
      "ingreso": -1000
    }
  },
  {
    "id": "p2b_31",
    "type": "mercado2",
    "perception": 2,
    "subtype": "problema",
    "category": null,
    "title": "No averiguó la norma",
    "body": "Las dos casas que adquirió para desarrollar un edificio fueron declaradas bienes de interés patrimonial. Como consecuencia, no podrán demolerse ni destinarse al proyecto previsto. Al intentar venderlas para ese fin, usted enfrenta un proceso legal y pierde ambos activos.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p2b_32",
    "type": "mercado2",
    "perception": 2,
    "subtype": "problema",
    "category": null,
    "title": "Problemas con arrendatarios",
    "body": "Los contratos de arrendamiento que firmó con sus inquilinos presentan errores importantes y no protegen adecuadamente sus intereses.\n\nSi tiene una propiedad arrendada, pague a su abogado el equivalente a 3 veces el flujo de efectivo mensual de esa propiedad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "pago_multiplo_flujo_propiedad",
          "multiplo": 3,
          "alcance": "una"
        }
      ]
    }
  },
  {
    "id": "p2b_33",
    "type": "mercado2",
    "perception": 2,
    "subtype": "problema",
    "category": null,
    "title": "Arrendatarios destruyen su bien inmueble antes de irse.",
    "body": "Sus arrendatarios desocupan el inmueble y lo dejan en muy mal estado. Deberá asumir el costo de las reparaciones locativas para poder volver a arrendarlo.\n\nSi tiene una propiedad arrendada, pague 3 veces el flujo de efectivo mensual de cada propiedad por concepto de reparaciones locativas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "pago_multiplo_flujo_propiedad",
          "multiplo": 3,
          "alcance": "todas"
        }
      ]
    }
  },
  {
    "id": "p3a_1",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Operadora de Centros Comerciales Super Mall",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "SUPM",
      "precio": 42,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_2",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Operadora de Centros Comerciales Super Mall",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "SUPM",
      "precio": 40,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_3",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Operadora de Centros Comerciales Super Mall",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "SUPM",
      "precio": 42,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_4",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Cruceros de Turismo WorldSea",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 30,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_5",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción de Cruceros de Turismo WorldSea",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 37,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_6",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Cruceros de Turismo WorldSea",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 35,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_7",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acción Cruceros de Turismo WorldSea",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "WOSE",
      "precio": 39,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_8",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 3600,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_9",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 3800,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_10",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 3500,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_11",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Commodities Oro",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "XAU",
      "precio": 3200,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_12",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 40,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_13",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 41,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_14",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 39,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_15",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 38,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_16",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "acciones",
    "title": "Acciones Empresa de Petróleo Oil Corp",
    "body": "",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "ticker": "OILC",
      "precio": 42,
      "rango": null,
      "dividendos": false
    }
  },
  {
    "id": "p3a_17",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "Restaurante en Zona Gourmet de la ciudad",
    "body": "Usted ha invertido en el montaje de un restaurante en Zona Gourmet de la ciudad, con un futuro promisiorio.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 200000,
      "saldo": 180000,
      "inicial": 20000,
      "ingreso": -900
    }
  },
  {
    "id": "p3a_18",
    "type": "mercado1",
    "perception": 3,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Restaurante de Zona Gourmet",
    "body": "Una importante operadora gastronómica ha decidido comprar su restaurante en la Zona Gourmet de la ciudad.\n\nLe ofrece USD 15.000 y asumirá el saldo pendiente del negocio.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "venta_negocio",
          "negocio": "Restaurante en Zona Gourmet de la ciudad",
          "precio": 15000
        }
      ]
    }
  },
  {
    "id": "p3a_19",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "Joyería en exclusivo centro comercial",
    "body": "Usted ha invertido en el montaje de una Boutique en exclusivo centro comercial de la ciudad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 150000,
      "saldo": 130000,
      "inicial": 20000,
      "ingreso": -500
    }
  },
  {
    "id": "p3a_20",
    "type": "mercado1",
    "perception": 3,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Boutique en centro comercial exclusivo",
    "body": "Una prestigiosa cadena de joyerías ha decidido adquirir su negocio ubicado en un exclusivo centro comercial. Le ofrece\n\nUSD 17.000 y asumirá el saldo pendiente del negocio.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "venta_negocio",
          "negocio": "Joyería en exclusivo centro comercial",
          "precio": 17000
        }
      ]
    }
  },
  {
    "id": "p3a_21",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "Bar en Zona Rosa de la ciudad",
    "body": "Usted es un amante de la música y el arte, y su sueño siempre ha sido invertir en el montaje de un Bar Exclusivo en la zona rosa de la ciudad. Tiene mucho potencial.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 220000,
      "saldo": 195000,
      "inicial": 25000,
      "ingreso": -750
    }
  },
  {
    "id": "p3a_22",
    "type": "mercado1",
    "perception": 3,
    "subtype": "demanda",
    "category": null,
    "title": "DEMANDA: Bar en Zona Rosa de la ciudad",
    "body": "El éxito de su bar ha llamado la atención de un reconocido DJ, quien desea adquirirlo.\n\nLe ofrece USD 18.000 y asumirá el saldo pendiente del negocio.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "venta_negocio",
          "negocio": "Bar en Zona Rosa de la ciudad",
          "precio": 18000
        }
      ]
    }
  },
  {
    "id": "p3a_23",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Encuentra una Gran Oportunidad",
    "body": "Un amigo le recomienda a un supuesto experto en inversiones. Él afirma poder generar ganancias del 30 % al 50 % en muy poco tiempo y le ofrece participar en su próximo negocio.\n\nInversión mínima: USD 2.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p3a_24",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Emprendimiento",
    "body": "Ha iniciado un emprendimiento con sus ahorros y dedica todo el tiempo libre de su trabajo a hacerlo crecer.Por esta razón, no podrá abrir nuevas sedes, desarrollar otros emprendimientos ni servicios profesionales.\n\nSi adquiere esta carta, devuelva todas las cartas de Emprendimientos y/o Servicios Profesionales que posea y reclame al banco el dinero invertido en ellas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "saldo": 15000,
      "inicial": 5000,
      "ingreso": 800,
      "efectos": [
        {
          "tipo": "devolver_negocios"
        },
        {
          "tipo": "negocio_exclusivo"
        }
      ]
    }
  },
  {
    "id": "p3a_25",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Emprendimiento",
    "body": "Ha iniciado un emprendimiento con sus ahorros y dedica todo el tiempo libre de su trabajo a hacerlo crecer. Ha decidido no venderlo y, por falta de tiempo, no podrá abrir nuevas sedes, desarrollar otros emprendimientos ni servicios profesionales.\n\nSi adquiere esta carta, devuelva todas las cartas de Emprendimientos y/o Servicios Profesionales que posea y reclame al banco el dinero invertido en ellas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "saldo": 15000,
      "inicial": 5000,
      "ingreso": 800,
      "efectos": [
        {
          "tipo": "devolver_negocios"
        },
        {
          "tipo": "negocio_exclusivo"
        }
      ]
    }
  },
  {
    "id": "p3a_26",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Servicios Profesionales",
    "body": "Tras culminar una exitosa carrera profesional y obtener dos posgrados, ha creado su portafolio de servicios profesionales. Dedica todo el tiempo libre de su trabajo a fortalecer su empresa y ha decidido no venderla. Por esta razón, no podrá desarrollar otros servicios profesionales, abrir nuevas sedes, ni crear emprendimientos.\n\nSi adquiere esta carta, devuelva todas las cartas de Emprendimientos y/o Servicios Profesionales que posea y reclame al banco el dinero invertido en ellas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "saldo": 30000,
      "inicial": 10000,
      "ingreso": 900,
      "efectos": [
        {
          "tipo": "devolver_negocios"
        },
        {
          "tipo": "negocio_exclusivo"
        }
      ]
    }
  },
  {
    "id": "p3a_27",
    "type": "mercado1",
    "perception": 3,
    "subtype": "oferta",
    "category": "negocio",
    "title": "NEGOCIO: Servicios Profesionales",
    "body": "Ha culminado una exitosa carrera profesional y obtenido dos posgrados. Ha creado su empresa de servicios profesionales y dedica todo el tiempo libre de su trabajo a fortalecerla.\nHa decidido no venderla y, por falta de tiempo, no podrá desarrollar otros servicios profesionales, abrir nuevas sedes, ni crear emprendimientos.\n\nSi adquiere esta carta, devuelva todas las cartas de Emprendimientos y/o Servicios Profesionales que posea y reclame al banco el dinero invertido en ellas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "saldo": 30000,
      "inicial": 10000,
      "ingreso": 900,
      "efectos": [
        {
          "tipo": "devolver_negocios"
        },
        {
          "tipo": "negocio_exclusivo"
        }
      ]
    }
  },
  {
    "id": "p3a_28",
    "type": "mercado1",
    "perception": 3,
    "subtype": "no_interesado",
    "category": null,
    "title": "USTED NO ESTA INTERESADO EN NINGÚN NEGOCIO",
    "body": "Salte a la próxima casilla de Impulsos",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p3a_29",
    "type": "mercado1",
    "perception": 3,
    "subtype": "no_interesado",
    "category": null,
    "title": "USTED NO ESTA INTERESADO EN NINGÚN NEGOCIO",
    "body": "Salte a la próxima casilla de Impulsos",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p3a_30",
    "type": "mercado1",
    "perception": 3,
    "subtype": "no_interesado",
    "category": null,
    "title": "USTED NO ESTA INTERESADO EN NINGÚN NEGOCIO",
    "body": "Salte a la próxima casilla de Impulsos",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p3b_1",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "La familia de unos jóvenes universitarios vende un excelente apartamento ubicado en una de las mejores zonas de la ciudad. El inmueble no requiere mantenimiento y se encuentra en excelentes condiciones. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 60.000 a USD 75.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 70000,
      "hip_rem": 50000,
      "inicial": 20000,
      "ingreso": 40
    }
  },
  {
    "id": "p3b_2",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Una empresa vende un hermoso apartamento de 1 habitación, 1 baño y 1 garaje, ubicado en una de las mejores zonas de la ciudad. El inmueble se encuentra en excelente estado. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 70.000 a USD 90.000.\n\nGanancia esperada al vender: 7 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 80000,
      "hip_rem": 61000,
      "inicial": 20000,
      "ingreso": 60
    }
  },
  {
    "id": "p3b_3",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Un inversionista vende un apartamento de 1 habitación, 1 baño y 1 garaje, ubicado cerca de una prestigiosa universidad. El inmueble se encuentra en buen estado. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 40.000 a USD 55.000.\n\nGanancia esperada al vender: 6 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 50000,
      "hip_rem": 41000,
      "inicial": 10000,
      "ingreso": 100
    }
  },
  {
    "id": "p3b_4",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Un joven profesional vende un apartamento de 1 habitación, 1 baño y 1 garaje, ubicado cerca de la zona financiera de la ciudad. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 25.000 a USD 45.000.\n\nGanancia esperada al vender: 8 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 40000,
      "hip_rem": 30000,
      "inicial": 10000,
      "ingreso": -170
    }
  },
  {
    "id": "p3b_5",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 1H/1B",
    "body": "Un trabajador de una empresa farmacéutica, vende un apartamento de 1 habitación y 1 baño, sin garaje, ubicado en una zona industrial. El inmueble requiere mantenimiento.Usted no negoció el precio.\n\nValor de mercado en la zona: USD 15.000 a USD 22.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 20000,
      "hip_rem": 17000,
      "inicial": 7000,
      "ingreso": 90
    }
  },
  {
    "id": "p3b_6",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un profesor pone en venta un apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado cerca del centro universitario. El inmueble se encuentra en excelentes condiciones y no requiere mantenimiento. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 95.000 a USD 110.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 100000,
      "hip_rem": 70000,
      "inicial": 30000,
      "ingreso": 60
    }
  },
  {
    "id": "p3b_7",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un alto ejecutivo de una multinacional pone en venta un magnífico apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado cerca de importantes centros financieros. El inmueble se encuentra en excelente estado.Usted no negoció el precio.\n\nValor de mercado en la zona: USD 70.000 a USD 110.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 105000,
      "hip_rem": 74000,
      "inicial": 31000,
      "ingreso": 130
    }
  },
  {
    "id": "p3b_8",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un alto ejecutivo de una multinacional pone en venta un magnífico apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado en una de las mejores zonas de la ciudad. El inmueble se encuentra en excelente estado. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 70.000 a USD 85.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 83000,
      "hip_rem": 53000,
      "inicial": 30000,
      "ingreso": 150
    }
  },
  {
    "id": "p3b_9",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/2B",
    "body": "Una joven pareja, vende su apartamento de 2 habitaciones, 2 baños y 1 garaje, ubicado en un barrio popular de la ciudad. El inmueble requiere mantenimiento. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 60.000 a USD 85.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 80000,
      "hip_rem": 65000,
      "inicial": 20000,
      "ingreso": -120
    }
  },
  {
    "id": "p3b_10",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/2B",
    "body": "Una familia residente en el exterior vende un apartamento. El inmueble requiere una remodelación. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 35.000 a USD 55.000.\n\nGanancia esperada al vender: 3 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 45000,
      "hip_rem": 42000,
      "inicial": 10000,
      "ingreso": 130
    }
  },
  {
    "id": "p3b_11",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Un ejecutivo de una empresa manufacturera pone en venta un apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado cerca del sector industrial de la ciudad. El inmueble se encuentra en estado regular y requiere mantenimiento. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 55.000 a USD 75.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 70000,
      "hip_rem": 56000,
      "inicial": 20000,
      "ingreso": 120
    }
  },
  {
    "id": "p3b_12",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/2B",
    "body": "Los padres de unos jóvenes universitarios venden un apartamento de 2 habitaciones, 1 baño y sin garaje, ubicado cerca de un sector universitario. El inmueble requiere mantenimiento. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 55.000 a USD 75.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 69000,
      "hip_rem": 55000,
      "inicial": 20000,
      "ingreso": 130
    }
  },
  {
    "id": "p3b_13",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Apartamento en venta 2H/1B",
    "body": "Se vende un apartamento de 2 habitaciones, 1 baño y 1 garaje, ubicado en un barrio popular de la ciudad. El inmueble requiere una remodelación integral. Usted no negoció el precio.\n\nValor de mercado en la zona: USD 20.000 a USD 33.000.\n\nGanancia esperada al vender: 5 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 25000,
      "hip_rem": 23000,
      "inicial": 7500,
      "ingreso": 60
    }
  },
  {
    "id": "p3b_14",
    "type": "mercado2",
    "perception": 3,
    "subtype": "oferta",
    "category": "inmobiliario",
    "title": "Finca de Recreo",
    "body": "Siempre ha soñado con tener una finca de recreo cerca de la ciudad. Después de una excelente negociación, adquiere una hermosa parcela con una acogedora casa de campo, ideal para disfrutar de momentos inolvidables con su familia y amigos.\n\nValor de mercado en la zona: USD 160.000 a USD 290.000.\n\nGanancia esperada al vender: 45 % sobre el costo de compra.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo": 140000,
      "hip_rem": 100000,
      "inicial": 40000,
      "ingreso": -1000
    }
  },
  {
    "id": "p3b_15",
    "type": "mercado2",
    "perception": 3,
    "subtype": "problema",
    "category": null,
    "title": "Problemas con arrendatarios",
    "body": "Los contratos de arrendamiento que celebró con sus inquilinos no le brindan la protección jurídica necesaria. Como consecuencia, deberá iniciar un proceso legal para proteger sus derechos como propietario.\n\nSi tiene una propiedad arrendada, pague a su abogado el equivalente a 3 veces el flujo de efectivo mensual de esa propiedad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "pago_multiplo_flujo_propiedad",
          "multiplo": 3,
          "alcance": "una"
        }
      ]
    }
  },
  {
    "id": "p3b_16",
    "type": "mercado2",
    "perception": 3,
    "subtype": "problema",
    "category": null,
    "title": "Arrendatarios destruyen su bien inmueble antes de irse.",
    "body": "Sus arrendatarios desocupan el inmueble y lo entregan en muy mal estado. Deberá asumir los costos de las reparaciones locativas para dejarlo nuevamente en condiciones de arrendamiento.\n\nPor cada propiedad arrendada, pague el equivalente a 3 veces el flujo de efectivo mensual por concepto de reparaciones locativas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "pago_multiplo_flujo_propiedad",
          "multiplo": 3,
          "alcance": "todas"
        }
      ]
    }
  },
  {
    "id": "p3b_17",
    "type": "mercado2",
    "perception": 3,
    "subtype": "no_interesado",
    "category": null,
    "title": "USTED NO ESTA INTERESADO EN INVERTIR",
    "body": "USTED NO ESTA INTERESADO EN INVERTIR",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p3b_18",
    "type": "mercado2",
    "perception": 3,
    "subtype": "no_interesado",
    "category": null,
    "title": "USTED NO ESTA INTERESADO EN INVERTIR",
    "body": "USTED NO ESTA INTERESADO EN INVERTIR",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "p3b_19",
    "type": "mercado2",
    "perception": 3,
    "subtype": "no_interesado",
    "category": null,
    "title": "USTED NO ESTA INTERESADO EN INVERTIR",
    "body": "USTED NO ESTA INTERESADO EN INVERTIR",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp1a_1",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Club Social En la Ciudad",
    "body": "Con el propósito de fortalecer sus relaciones personales y profesionales, decide hacerse socio de un prestigioso club de su ciudad. Si no dispone del dinero suficiente, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 3000,
      "pago_mes": 200
    }
  },
  {
    "id": "imp1a_2",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Club Social Campestre",
    "body": "Desea ampliar su círculo social y decide hacerse socio de un Club Campestre. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 6000,
      "pago_mes": 300
    }
  },
  {
    "id": "imp1a_3",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Club de Golf",
    "body": "Con el propósito de ampliar su red de contactos personales y empresariales, decide hacerse socio de un exclusivo Club de Golf. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 10000,
      "pago_mes": 500
    }
  },
  {
    "id": "imp1a_4",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Vehículo gama alta",
    "body": "Ha decidido comprar un vehículo de alta gama para disfrutar de mayor comodidad, seguridad y prestigio. Pague la cuota inicial para adquirirlo.\n\nPago total: USD 60.000",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 4000,
      "pago_mes": 300
    }
  },
  {
    "id": "imp1a_5",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Viajes Nacionales",
    "body": "Después de meses de trabajo y esfuerzo, ha decidido tomar un merecido descanso. Disfrute de un viaje familiar por los destinos más representativos de su país y cree recuerdos inolvidables junto a sus seres queridos.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 5000,
      "pago_mes": 0
    }
  },
  {
    "id": "imp1a_6",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Viajes Internacionales",
    "body": "Ha llegado el momento de cumplir uno de los mayores sueños de su vida: conocer el continente que siempre ha deseado visitar. Aprovecha un atractivo plan de financiación con una baja cuota inicial y el resto en cómodas cuotas.\n\nPago Total: USD 5.000",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000,
      "pago_mes": 250
    }
  },
  {
    "id": "imp1a_7",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Vuelta al mundo",
    "body": "Ha llegado el momento de cumplir el viaje de su vida. Recorrerá el mundo y conocerá culturas, paisajes y experiencias inolvidables. Gracias a un atractivo plan de financiación, solo deberá pagar una baja cuota inicial y el resto en cómodas cuotas.\n\nPago Total: USD 20.000",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2500,
      "pago_mes": 300
    }
  },
  {
    "id": "imp1a_8",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Avioneta",
    "body": "¡Felicitaciones! Junto con los demás jugadores de la mesa, ha adquirido una avioneta en copropiedad. Ahora podrán viajar con mayor comodidad y libertad a cualquier destino.\n\nLa cuota inicial, el pago de la deuda y el mantenimiento, se dividiran en partes iguales entre los propietarios.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 30000,
      "pago_mes": 3000,
      "colectivo": true
    }
  },
  {
    "id": "imp1a_9",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Velero",
    "body": "¡Felicitaciones! Junto con los demás jugadores de la mesa, ha adquirido un velero en copropiedad. Ahora podrán disfrutar de inolvidables travesías navegando al ritmo del viento y las olas, compartiendo momentos únicos con familiares y amigos.\n\nLa cuota inicial, el pago de la deuda y el mantenimiento, se dividiran en partes iguales entre los propietarios.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 25000,
      "pago_mes": 3000,
      "colectivo": true
    }
  },
  {
    "id": "imp1a_10",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "AUDITORIA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp1a_11",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Compre Celular de Gama Alta a Plazos",
    "body": "Decide renovar su tecnología y adquiere un celular de alta gama. Gracias a un atractivo plan de financiación, no paga cuota inicial y el valor del plan mensual de USD 20 ya está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 90
    }
  },
  {
    "id": "imp1a_12",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Compre Nevera Nueva a Plazos",
    "body": "Ha decidido renovar su hogar y adquiere una nevera de mayor capacidad para brindar mayor comodidad a su familia. Gracias a un plan de financiación, no deberá pagar cuota inicial.\n\nPrecio: USD 3.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 90
    }
  },
  {
    "id": "imp1a_13",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Cambie su Televisor a Plazos",
    "body": "Ha decidido renovar el entretenimiento de su hogar y cambia su antiguo televisor por uno de última tecnología. Gracias a un plan de financiación, no deberá pagar cuota inicial. El plan de varias plataformas de streaming de USD 50 está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 120
    }
  },
  {
    "id": "imp1a_14",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Cambie su Computador",
    "body": "Ha decidido invertir en tecnología y adquiere un computador de una de las marcas más prestigiosas del mercado. El equipo incluye un completo paquete de programas de comunicación y diseño. Gracias a un plan de financiación, no deberá pagar cuota inicial.\n\nPrecio: USD 3.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 200
    }
  },
  {
    "id": "imp1a_15",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Viajes nacionales",
    "body": "Ha llegado el momento de descansar y compartir con su familia. Disfrute de unas inolvidables vacaciones junto al mar. Aprovechó un atractivo plan de financiación que le permitió viajar sin pagar cuota inicial y cancelar el saldo en cómodas cuotas.\n\nPrecio: USD 5.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 100
    }
  },
  {
    "id": "imp1a_16",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "AUDITORÍA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp1a_17",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Celebraciones con amigos",
    "body": "Celebración con sus amigos del Club.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp1a_18",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Celebraciones Familiar",
    "body": "Es el cumpleaños de un familiar.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp1a_19",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Zapatos Uso Diario",
    "body": "Compre un par de zapatos.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 80
    }
  },
  {
    "id": "imp1a_20",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Camisa Uso Diario",
    "body": "Compre una camisa.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 80
    }
  },
  {
    "id": "imp1a_21",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Pantalón Uso Diario",
    "body": "Compre un pantalón.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 80
    }
  },
  {
    "id": "imp1a_22",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Vestido Uso Diario",
    "body": "Compre un vestido completo.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 600
    }
  },
  {
    "id": "imp1a_23",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Zapatos Ocasiones Especiales",
    "body": "Compre un par de zapatos de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 250
    }
  },
  {
    "id": "imp1a_24",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Camisa Ocasiones Especiales",
    "body": "Compre una camisa de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp1a_25",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Pantalón Ocasiones Especiales",
    "body": "Compre un pantalón de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp1a_26",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Vestido Ocasiones Especiales",
    "body": "Compre un vestido completo de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 900
    }
  },
  {
    "id": "imp1a_27",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Zapatos Ocasiones Exclusivas",
    "body": "Compre un par de zapatos de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 350
    }
  },
  {
    "id": "imp1a_28",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Camisa Ocasiones Exclusivas",
    "body": "Compre una camisa la mejor marca",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 250
    }
  },
  {
    "id": "imp1a_29",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Pantalón Ocasiones Exclusivas",
    "body": "Compre un pantalón de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 250
    }
  },
  {
    "id": "imp1a_30",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Vestido Ocasiones Exclusivas",
    "body": "Compre vestido para ocasiones especiales.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000
    }
  },
  {
    "id": "imp1a_31",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Joyas",
    "body": "Compre un Collar de Joyas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000
    }
  },
  {
    "id": "imp1a_32",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Aniversario de Matrimonio",
    "body": "Con motivo de una celebración especial, sorprende a su pareja con un reloj de una prestigiosa marca. Un regalo que conmemora este importante momento en sus vidas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 3000
    }
  },
  {
    "id": "imp1a_33",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Novia de su Hijo",
    "body": "Su hijo ha conocido a una persona muy especial y desea invitarla a cenar para celebrar su cumpleaños. Usted decide apoyarlo económicamente para esta ocasión especial.\n\nEntréguele el dinero necesario para la cena.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 100
    }
  },
  {
    "id": "imp1a_34",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Cambio de Colegio",
    "body": "Ha cambiado de colegio a su hijo.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 4000
    }
  },
  {
    "id": "imp1a_35",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Regalo de Grado",
    "body": "Su hija se ha graduado de la universidad y usted ha querido regalarle un auto para que vaya a su nuevo trabajo.\n\nPrecio Total: $ 12.000",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 150
    }
  },
  {
    "id": "imp1a_36",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "Grado de su Hijo",
    "body": "Su hijo se ha graduado del colegio y usted decide celebrar este importante logro con sus compañeros de clase, familiares y amigos. Es una ocasión especial que merece ser recordada.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 800
    }
  },
  {
    "id": "imp1a_37",
    "type": "impulso",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "AUDITORÍA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp2a_1",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Club Social En la Ciudad",
    "body": "Decide hacerse socio de un club en la zona donde vive para ampliar su red de contactos y disfrutar de nuevas actividades sociales y recreativas. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000,
      "pago_mes": 50
    }
  },
  {
    "id": "imp2a_2",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Club Social Campestre",
    "body": "Con el propósito de disfrutar de un entorno exclusivo y fortalecer sus relaciones personales y sociales, decide hacerse socio de un Club Campestre. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1500,
      "pago_mes": 100
    }
  },
  {
    "id": "imp2a_3",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Club de Golf",
    "body": "Decide hacerse socio de un exclusivo Club de Golf para disfrutar de sus instalaciones, practicar este deporte y ampliar su círculo de relaciones personales y profesionales. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000,
      "pago_mes": 120
    }
  },
  {
    "id": "imp2a_4",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Vehículo Económico",
    "body": "Ha adquirido un vehículo económico para facilitar su movilidad diaria. Gracias a un plan de financiación, no deberá pagar cuota inicial y disfrutará de bajas cuotas mensuales.\n\nPrecio: USD 12.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 100
    }
  },
  {
    "id": "imp2a_5",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Vehículo Gama Media",
    "body": "Ha adquirido un vehículo de gama media. Para completar la compra, deberá pagar la cuota inicial y financiar el saldo restante en cómodas cuotas mensuales.\n\nPrecio: USD 24.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000,
      "pago_mes": 150
    }
  },
  {
    "id": "imp2a_6",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Viajes Nacionales",
    "body": "Es momento de hacer una pausa y disfrutar con su familia. Emprenda un viaje por los principales destinos turísticos de su país y cree recuerdos inolvidables.\n\nUsted pago de contado",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000,
      "pago_mes": 0
    }
  },
  {
    "id": "imp2a_7",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Viajes Internacionales",
    "body": "Ha llegado el momento de cumplir uno de los sueños más importantes de su vida. Viajará al continente que siempre quiso conocer y vivirá una experiencia inolvidable. Aprovechó un excelente plan de financiación que le permitió pagar una baja cuota inicial y financiar el saldo en cómodas cuotas.\n\nPrecio: USD 5.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000,
      "pago_mes": 100
    }
  },
  {
    "id": "imp2a_8",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Vuelta al mundo",
    "body": "Dar la vuelta al mundo siempre ha sido uno de sus mayores sueños, y ha llegado el momento de hacerlo realidad. Aprovecha un excelente plan de financiación: paga una baja cuota inicial y el saldo restante en cómodas cuotas.\n\nPrecio: USD 12.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1500,
      "pago_mes": 150
    }
  },
  {
    "id": "imp2a_9",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Velero",
    "body": "¡Felicitaciones! Junto con los demás jugadores de la mesa, ha adquirido un velero en copropiedad. Ahora podrán disfrutar de inolvidables travesías navegando al ritmo del viento y las olas, compartiendo momentos únicos con familiares y amigos.\n\nLa cuota inicial, el pago de la deuda y el mantenimiento, se dividiran en partes iguales entre los propietarios.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 12500,
      "pago_mes": 1500,
      "colectivo": true
    }
  },
  {
    "id": "imp2a_10",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "AUDITORIA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp2a_11",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Compre Celular de Gama Baja a Plazos",
    "body": "Ha comprado un celular de gama básica. No deberá pagar cuota inicial y el plan mensual de USD 15 está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 60
    }
  },
  {
    "id": "imp2a_12",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Compre Celular de Gama Baja a Plazos",
    "body": "Ha comprado un celular de gama básica. No deberá pagar cuota inicial y el plan mensual de USD 15 está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 60
    }
  },
  {
    "id": "imp2a_13",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Compre Celular de Gama Alta a Plazos",
    "body": "Decide renovar su tecnología y adquiere un celular de alta gama. Gracias a un atractivo plan de financiación, no paga cuota inicial y el valor del plan mensual de USD 20 ya está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 90
    }
  },
  {
    "id": "imp2a_14",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Compre Nevera Nueva a Plazos",
    "body": "Ha decidido mejorar su hogar y adquiere una nevera de mayor capacidad para brindar mayor comodidad a su familia. Gracias a un plan de financiación, no deberá pagar cuota inicial.\n\nPrecio: USD 1.500.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 90
    }
  },
  {
    "id": "imp2a_15",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Cambie su Televisor a Plazos",
    "body": "Ha decidido renovar el entretenimiento de su hogar y cambia su antiguo televisor por uno de última tecnología. Gracias a un plan de financiación, no deberá pagar cuota inicial. El plan de varias plataformas de streaming de USD 50 está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 120
    }
  },
  {
    "id": "imp2a_16",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Cambie su Computador",
    "body": "Ha decidido invertir en tecnología y adquiere un computador de una de las marcas más prestigiosas del mercado. El equipo incluye un completo paquete de programas de comunicación y diseño. Gracias a un plan de financiación, no deberá pagar cuota inicial.\n\nPrecio: USD 2.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 100
    }
  },
  {
    "id": "imp2a_17",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Viajes nacionales",
    "body": "Ha llegado el momento de descansar y compartir con su familia. Disfrute de unas inolvidables vacaciones junto al mar. Aprovechó un excelente plan de financiación que le permitió viajar sin pagar cuota inicial y cancelar el saldo en cómodas cuotas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 70
    }
  },
  {
    "id": "imp2a_18",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "AUDITORÍA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp2a_19",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Celebraciones con amigos",
    "body": "Celebración con sus amigos del Club.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 70
    }
  },
  {
    "id": "imp2a_20",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Celebración familiar",
    "body": "Es el cumpleaños de un familiar.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 90
    }
  },
  {
    "id": "imp2a_21",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Zapatos Uso Diario",
    "body": "Compre un par de zapatos.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp2a_22",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Camisa Uso Diario",
    "body": "Compre una camisa.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp2a_23",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Pantalón Uso Diario",
    "body": "Compre un pantalón.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp2a_24",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Vestido Uso Diario",
    "body": "Compre un vestido completo.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 300
    }
  },
  {
    "id": "imp2a_25",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Zapatos Ocasiones Especiales",
    "body": "Compre un par de zapatos de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 100
    }
  },
  {
    "id": "imp2a_26",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Camisa Ocasiones Especiales",
    "body": "Compre una camisa de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 100
    }
  },
  {
    "id": "imp2a_27",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Pantalón Ocasiones Especiales",
    "body": "Compre un pantalón de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 100
    }
  },
  {
    "id": "imp2a_28",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Vestido Ocasiones Especiales",
    "body": "Compre un vestido completo de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 600
    }
  },
  {
    "id": "imp2a_29",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Zapatos Ocasiones Exclusivas",
    "body": "Compre un par de zapatos de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp2a_30",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Camisa Ocasiones Exclusivas",
    "body": "Compre una camisa de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp2a_31",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Pantalón Ocasiones Exclusivas",
    "body": "Compre un pantalón de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp2a_32",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Vestido Ocasiones Exclusivas",
    "body": "Compre un vestido de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000
    }
  },
  {
    "id": "imp2a_33",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Joyas de Fantasía",
    "body": "Collar de joyas de Fantasía.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp2a_34",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Joyas",
    "body": "Compre un Collar de Joyas.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 500
    }
  },
  {
    "id": "imp2a_35",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Aniversario de Matrimonio",
    "body": "Con motivo de una celebración especial, sorprende a su pareja con un elegante reloj de una reconocida marca como símbolo de cariño y reconocimiento por este momento inolvidable.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000
    }
  },
  {
    "id": "imp2a_36",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Novia de su Hijo",
    "body": "Su hijo desea invitar a cenar a la persona con la que está saliendo para celebrar su cumpleaños. Usted decide apoyarlo económicamente para esta ocasión especial.\n\nAsuma el costo de la cena.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp2a_37",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Cambio de Colegio",
    "body": "Ha cambiado de colegio a su hijo.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000
    }
  },
  {
    "id": "imp2a_38",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "Grado de su Hijo",
    "body": "Su hijo ha culminado sus estudios de colegio y usted organiza una celebración para compartir este importante logro con sus compañeros de clase, familiares y amigos.\n\nAsuma los gastos de la celebración.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 300
    }
  },
  {
    "id": "imp2a_39",
    "type": "impulso",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "AUDITORÍA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp3a_1",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Club Social En la Ciudad",
    "body": "Decide hacerse socio de un club en la zona donde vive para ampliar su red de contactos y disfrutar de nuevas actividades sociales y recreativas. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1500,
      "pago_mes": 100
    }
  },
  {
    "id": "imp3a_2",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Club Social Campestre",
    "body": "Con el propósito de disfrutar de un entorno exclusivo y fortalecer sus relaciones personales y sociales, decide hacerse socio de un Club Campestre. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 3000,
      "pago_mes": 200
    }
  },
  {
    "id": "imp3a_3",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Club de Golf",
    "body": "Decide hacerse socio de un exclusivo Club de Golf para disfrutar de sus instalaciones, practicar este deporte y ampliar su círculo de relaciones personales y profesionales. Si no dispone de los recursos necesarios, podrá financiar la membresía mediante un préstamo bancario.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 5000,
      "pago_mes": 300
    }
  },
  {
    "id": "imp3a_4",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Vehículo Económico",
    "body": "Ha adquirido un vehículo económico para facilitar su movilidad diaria. Gracias a un plan de financiación, no deberá pagar cuota inicial y disfrutará de bajas cuotas mensuales.\n\nPrecio: USD 12.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 100
    }
  },
  {
    "id": "imp3a_5",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Vehículo Gama Media",
    "body": "Ha adquirido un vehículo de gama media. Para completar la compra, deberá pagar la cuota inicial y financiar el saldo restante en cómodas cuotas mensuales.\n\nPrecio: USD 24.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000,
      "pago_mes": 200
    }
  },
  {
    "id": "imp3a_6",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Vehículo gama alta",
    "body": "Es momento de hacer una pausa y disfrutar con su familia. Emprenda un viaje por los principales destinos turísticos de su país y cree recuerdos inolvidables.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 4000,
      "pago_mes": 300
    }
  },
  {
    "id": "imp3a_7",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Viajes Nacionales",
    "body": "Es hora de descansar, sale de viaje familiar por su país.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000,
      "pago_mes": 0
    }
  },
  {
    "id": "imp3a_8",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Viajes Internacionales",
    "body": "Uno de los grandes sueños de su vida está por hacerse realidad. Viajará al continente que siempre ha deseado conocer. Gracias a un atractivo plan de financiación, solo deberá pagar una baja cuota inicial y el saldo restante en cómodas cuotas.\n\nPrecio: USD 5.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 500,
      "pago_mes": 150
    }
  },
  {
    "id": "imp3a_9",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Vuelta al mundo",
    "body": "Darle la vuelta al mundo siempre ha estado en su mente y este es el momento en el que su sueño se hace realidad. Y lo mejor de todo, pagó una cuota Inicial baja, y el resto a cómodos plazos. Precio: $ 12.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1500,
      "pago_mes": 250
    }
  },
  {
    "id": "imp3a_10",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Avioneta",
    "body": "¡Felicitaciones! Junto con los demás jugadores de la mesa, ha adquirido una avioneta en copropiedad. Ahora podrán viajar con mayor comodidad y libertad a cualquier destino.\n\nLa cuota inicial, el pago de la deuda y el mantenimiento, se dividiran en partes iguales entre los propietarios.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 30000,
      "pago_mes": 3000,
      "colectivo": true
    }
  },
  {
    "id": "imp3a_11",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Velero",
    "body": "¡Felicitaciones! Junto con los demás jugadores de la mesa, ha adquirido un velero en copropiedad. Ahora podrán disfrutar de inolvidables travesías navegando al ritmo del viento y las olas, compartiendo momentos únicos con familiares y amigos.\n\nLa cuota inicial, el pago de la deuda y el mantenimiento, se dividiran en partes iguales entre los propietarios.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 25000,
      "pago_mes": 3000,
      "colectivo": true
    }
  },
  {
    "id": "imp3a_12",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "AUDITORIA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp3a_13",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Compre Celular de Gama Baja a Plazos",
    "body": "Ha comprado un celular de gama básica. No deberá pagar cuota inicial y el plan mensual de USD 15 está incluido .",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 60
    }
  },
  {
    "id": "imp3a_14",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Compre Celular de Gama Media a Plazos",
    "body": "Ha adquirido un celular de gama media para disfrutar de un mejor rendimiento, conectividad y funcionalidades. Gracias a un plan de financiación, no deberá pagar cuota inicial. El plan mensual de USD 20 ya está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 80
    }
  },
  {
    "id": "imp3a_15",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Compre Celular de Gama Alta a Plazos",
    "body": "Decide renovar su tecnología y adquiere un celular de alta gama. Gracias a un atractivo plan de financiación, no paga cuota inicial y el valor del plan mensual de USD 20 ya está incluido.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 90
    }
  },
  {
    "id": "imp3a_16",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Compre Nevera Nueva a Plazos",
    "body": "Ha comprado una nevera de mayor capacidad para su hogar. No deberá pagar cuota inicial.\n\nPrecio: USD 1.500.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 90
    }
  },
  {
    "id": "imp3a_17",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Cambie su Televisor a Plazos",
    "body": "Ha decidido renovar el entretenimiento de su hogar y cambia su antiguo televisor por uno de última tecnología. Gracias a un plan de financiación, no deberá pagar cuota inicial. El plan de streaming está incluido.\n\nCosto total: USD 1.000",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 100
    }
  },
  {
    "id": "imp3a_18",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Cambie su Computador",
    "body": "Ha adquirido un computador de alta gama con un completo paquete de programas de comunicación y diseño. No deberá pagar cuota inicial.\n\nPrecio: USD 2.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 100
    }
  },
  {
    "id": "imp3a_19",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Viajes nacionales",
    "body": "Ha llegado el momento de descansar y compartir con su familia. Disfrute de unas inolvidables vacaciones junto al mar. Aprovechó un plan de financiación que le permitió viajar sin pagar cuota inicial y cancelar el saldo en cómodas cuotas.\n\nPrecio: USD 2.000.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 70
    }
  },
  {
    "id": "imp3a_20",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "AUDITORÍA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "imp3a_21",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Celebraciones con amigos",
    "body": "Celebración con sus amigos de la universidad.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 70
    }
  },
  {
    "id": "imp3a_22",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Celebración Familiar",
    "body": "Es el cumpleaños de un familiar.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 90
    }
  },
  {
    "id": "imp3a_23",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Zapatos Uso Diario",
    "body": "Compre un par de zapatos.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp3a_24",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Camisa Uso Diario",
    "body": "Compre una camisa.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp3a_25",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Pantalón Uso Diario",
    "body": "Compre un pantalón.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp3a_26",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Vestido Uso Diario",
    "body": "Compre un vestido completo.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 300
    }
  },
  {
    "id": "imp3a_27",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Zapatos Ocasiones Especiales",
    "body": "Compre un par de zapatos de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 100
    }
  },
  {
    "id": "imp3a_28",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Camisa Ocasiones Especiales",
    "body": "Compre una camisa de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 100
    }
  },
  {
    "id": "imp3a_29",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Pantalón Ocasiones Especiales",
    "body": "Compre un pantalón de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 100
    }
  },
  {
    "id": "imp3a_30",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Vestido Ocasiones Especiales",
    "body": "Compre un vestido completo de marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 600
    }
  },
  {
    "id": "imp3a_31",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Zapatos Ocasiones Exclusivas",
    "body": "Compre un par de zapatos de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp3a_32",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Camisa Ocasiones Exclusivas",
    "body": "Compre una camisa de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp3a_33",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Pantalón Ocasiones Exclusivas",
    "body": "Compre un pantalón de la mejor marca.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 150
    }
  },
  {
    "id": "imp3a_34",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Vestido Ocasiones Exclusivas",
    "body": "Compre vestido de la mejor marca",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000
    }
  },
  {
    "id": "imp3a_35",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Joyas de Fantasía",
    "body": "Collar de joyas de Fantasía.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp3a_36",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Joyas Reales",
    "body": "Compre un Collar de Joyas",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 1000
    }
  },
  {
    "id": "imp3a_37",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Aniversario de Matrimonio",
    "body": "Para celebrar una ocasión muy especial, decide obsequiar a su pareja un elegante reloj de una reconocida marca como muestra de su cariño y reconocimiento.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000
    }
  },
  {
    "id": "imp3a_38",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Cumpleaños de su Hijo",
    "body": "Es el cumpleaños de su hijo y desea asistir al concierto de su artista favorito. Usted decide apoyarlo económicamente para que disfrute de esta experiencia inolvidable.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 50
    }
  },
  {
    "id": "imp3a_39",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Cambio de Colegio",
    "body": "Ha cambiado de colegio a su hijo.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 2000
    }
  },
  {
    "id": "imp3a_40",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Regalo de Grado",
    "body": "Su hija se ha graduado de la universidad y, como reconocimiento a su esfuerzo y dedicación, decide obsequiarle un automóvil para facilitar su desplazamiento hacia su nuevo trabajo.\n\nCosto total: USD 12.000",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 0,
      "pago_mes": 150
    }
  },
  {
    "id": "imp3a_41",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "Grado de su Hijo",
    "body": "La graduación de su hijo marca el inicio de una nueva etapa en su vida. Para celebrar este importante logro, organiza una reunión con sus compañeros de clase, familiares y amigos.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "pague": 500
    }
  },
  {
    "id": "imp3a_42",
    "type": "impulso",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "AUDITORÍA FISCAL",
    "body": "Ha recibido una visita de la oficina de impuestos que le hará una auditoria. Comparta sus estados financieros con los demás jugadores de la mesa, quienes actuarán como auditores y determinarán si están correctos o presentan inconsistencias.\n\nSi sus estados financieros presentan errores y recibe ayuda para corregirlos, pague USD 200 a cada jugador de la mesa por cada 5 minutos de revisión.\nSi ya superó con éxito una auditoría anterior, entregue esta carta al siguiente jugador.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des1a_1",
    "type": "destino",
    "perception": 1,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des1a_2",
    "type": "destino",
    "perception": 1,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 2"
    }
  },
  {
    "id": "des1a_3",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_4",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es la regla No 1 o regla única?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_5",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué sus asesores son tan listos como usted?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_6",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique: “El Juego del capitalismo es quién le debe a quién”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_7",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué se recomienda ser un D antes que un I (2 puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_8",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué no se aconseja comprar casa propia (3 puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_9",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cómo se mide la Riqueza?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_10",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cómo mide la pobreza?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_11",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Qué es interés compuesto y cómo lo puede utilizar para vivir de la renta?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_12",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Qué es interés compuesto emocional y cómo lo puede utilizar para vivir de la renta?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_13",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Diga y explique las 3 cualidades de las personas que nacieron pobres y se volvieron ricas (3 Puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_14",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Diga y explique las 3 cualidades de las personas que nacieron ricas y se volvieron pobres (3 Puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_15",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique el concepto: “Páguese Usted Primero”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_16",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿”El dinero es un droga”, explique los problemas de esta adicción?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_17",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la frase “usted no puede hacer eso”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_18",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique la frase “Los bancos no le prestan dinero a las personas sin sistemas”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_19",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es la diferencia entre un hecho y una opinión?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_20",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_21",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué es crucial tener una estrategia?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_22",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Diferencia entre Deuda Buena y Deuda Mala?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_23",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Su casa propia es un activo o un pasivo y por qué?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_24",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique el poder de la asociación?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_25",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué nuestro futuro depende de lo que hagamos en nuestro tiempo libre?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_26",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué nuestros pensamientos nos pueden convertir en ricos o en pobres?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_27",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la siguiente frase: ”Los ricos pagan los gastos y los caprichos con la renta de sus activos”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_28",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la siguiente frase:” Muéstrame tus gastos y te diré tu futuro”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_29",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿La ganancia en bienes raíces está en la compra o en la venta y por qué?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_30",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique los conceptos de trabajar con el tiempo y el dinero de otras personas?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_31",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique qué es una tendencia y la importancia de seguirlas?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_32",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es el antídoto del miedo?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_33",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique el concepto de apalancamiento?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_34",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la importancia de los contactos?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_35",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué son tan importantes los valores en su vida?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_36",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es la diferencia entre pensar en Grande o en Pequeño?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_37",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿Explique la Regla 100, 30, 10, 1?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_38",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es Inteligencia Financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_39",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique la regla 72?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_40",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es la diferencia entre Táctica y Estrategia?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_41",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es la diferencia entre Negocio y Sistema de Negocio?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_42",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuáles son Los Índices Financiero más importantes?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_43",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Nombre tres bolsas del mundo y su ubicación?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_44",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es estrategia de salida y de un ejemplo?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_45",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es su mayor gasto como empresario?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_46",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿Qué es Mantenimiento Diferido?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_47",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿Qué es POT?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_48",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿Qué es índice de edificabilidad?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_49",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿Qué es índice de construcción?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_50",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuáles son las secciones de Triángulo D-I?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_51",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique por qué ganar y perder hacen parte del pensamiento de un D y un I?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_52",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique la importancia del Flujo de Efectivo?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_53",
    "type": "destino",
    "perception": 1,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des1a_54",
    "type": "destino",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acabas de tener un hijo!",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des1a_55",
    "type": "destino",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acabas de tener un hijo!",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des1a_56",
    "type": "destino",
    "perception": 1,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des1a_57",
    "type": "destino",
    "perception": 1,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des1a_58",
    "type": "destino",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  },
  {
    "id": "des1a_59",
    "type": "destino",
    "perception": 1,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  },
  {
    "id": "des2a_1",
    "type": "destino",
    "perception": 2,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des2a_2",
    "type": "destino",
    "perception": 2,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 2"
    }
  },
  {
    "id": "des2a_3",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_4",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es la regla No 1 o regla única?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_5",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué sus asesores son tan listos como usted?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_6",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique: “El Juego del capitalismo es quién le debe a quién”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_7",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué se recomienda ser un D antes que un I (2 puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_8",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué no se aconseja comprar casa propia (3 puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_9",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cómo se mide la Riqueza?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_10",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cómo mide la pobreza?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_11",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Qué es interés compuesto y cómo lo puede utilizar para vivir de la renta?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_12",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Qué es interés compuesto emocional y cómo lo puede utilizar para vivir de la renta?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_13",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Diga y explique las 3 cualidades de las personas que nacieron pobres y se volvieron ricas (3 Puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_14",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Diga y explique las 3 cualidades de las personas que nacieron ricas y se volvieron pobres (3 Puntos)?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_15",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique el concepto: “Páguese Usted Primero”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_16",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿”El dinero es un droga”, explique los problemas de esta adicción?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_17",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la frase “usted no puede hacer eso”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_18",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique la frase “Los bancos no le prestan dinero a las personas sin sistemas”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_19",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es la diferencia entre un hecho y una opinión?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_20",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_21",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué es crucial tener una estrategia?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_22",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Diferencia entre Deuda Buena y Deuda Mala?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_23",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Su casa propia es un activo o un pasivo y por qué?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_24",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique el poder de la asociación?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_25",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué nuestro futuro depende de lo que hagamos en nuestro tiempo libre?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_26",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué nuestros pensamientos nos pueden convertir en ricos o en pobres?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_27",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la siguiente frase: ”Los ricos pagan los gastos y los caprichos con la renta de sus activos”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_28",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la siguiente frase:” Muéstrame tus gastos y te diré tu futuro”?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_29",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿La ganancia en bienes raíces está en la compra o en la venta y por qué?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_30",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique los conceptos de trabajar con el tiempo y el dinero de otras personas?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_31",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique qué es una tendencia y la importancia de seguirlas?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_32",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es el antídoto del miedo?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_33",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique el concepto de apalancamiento?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_34",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la importancia de los contactos?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_35",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué son tan importantes los valores en su vida?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_36",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es la diferencia entre pensar en Grande o en Pequeño?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_37",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es Inteligencia Financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_38",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique la regla 72?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_39",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es la diferencia entre Negocio y Sistema de Negocio?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_40",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuáles son las secciones de Triángulo D-I?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_41",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique por qué ganar y perder hacen parte del pensamiento de un D y un I?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_42",
    "type": "destino",
    "perception": 2,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n¿Cómo influye este concepto en mi vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des2a_43",
    "type": "destino",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acabas de tener un hijo!",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des2a_44",
    "type": "destino",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acabas de tener un hijo!",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des2a_45",
    "type": "destino",
    "perception": 2,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des2a_46",
    "type": "destino",
    "perception": 2,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des2a_47",
    "type": "destino",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  },
  {
    "id": "des2a_48",
    "type": "destino",
    "perception": 2,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  },
  {
    "id": "des2a_49",
    "type": "destino",
    "perception": 2,
    "subtype": "valores",
    "category": null,
    "title": "INDISCIPLINA FINANCIERA",
    "body": "¡Felicidades! Ha recibido $ 30.000 dólares (herencia, lotería, fama, etc…), y sus hábitos ya no están encaminados hacia la libertad financiera. Todas sus decisiones financieras se han vuelto emocionales.\n\nAdemás de bajar de PERCEPCIÓN, multiplicará por 5 el valor sus IMPULSOS. ¡Usted merece lo mejor!",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des2a_50",
    "type": "destino",
    "perception": 2,
    "subtype": "valores",
    "category": null,
    "title": "DESHONESTIDAD",
    "body": "Ha recibido $ 30.000 dólares por ser ventajoso, haber hecho trampa, recibido un soborno o dineros de dudosa procedencia. Sus hábitos ya no están encaminados hacia la libertad financiera y su pensamiento de corto plazono no lo enfoca a pensar a futuro.\nEn este momento nadie está interesado en hacer negocios con usted.\n\nAdemás de bajar de PERCEPCIÓN, multiplicará por 5 el valor sus IMPULSOS. ¡Usted merece lo mejor!\n\nNO TENDRÁ ACESO A CARTAS DE DESTINO-CONCEPTOS QUE CAMBIAN VIDAS.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des3a_1",
    "type": "destino",
    "perception": 3,
    "subtype": "valores",
    "category": null,
    "title": "INDISCIPLINA FINANCIERA",
    "body": "¡Felicidades! Ha recibido $ 30.000 dólares (herencia, lotería, fama, etc…), y sus hábitos ya no están encaminados hacia la libertad financiera. Todas sus decisiones financieras se han vuelto emocionales.\n\nAdemás de bajar de PERCEPCIÓN, multiplicará por 5 el valor sus IMPULSOS. ¡Usted merece lo mejor!",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des3a_2",
    "type": "destino",
    "perception": 3,
    "subtype": "valores",
    "category": null,
    "title": "DESHONESTIDAD",
    "body": "Ha recibido $ 30.000 dólares por ser ventajoso, haber hecho trampa, recibido un soborno o dineros de dudosa procedencia. Sus hábitos ya no están encaminados hacia la libertad financiera y su pensamiento de corto plazono no lo enfoca a pensar a futuro.\nEn este momento nadie está interesado en hacer negocios con usted.\n\nAdemás de bajar de PERCEPCIÓN, multiplicará por 5 el valor sus IMPULSOS. ¡Usted merece lo mejor!\n\nNO TENDRÁ ACESO A CARTAS DE DESTINO-CONCEPTOS QUE CAMBIAN VIDAS.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": null
  },
  {
    "id": "des3a_3",
    "type": "destino",
    "perception": 3,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des3a_4",
    "type": "destino",
    "perception": 3,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des3a_5",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_6",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es la regla No 1 o regla única?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_7",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué sus asesores son tan listos como usted?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_8",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique: “El Juego del capitalismo es quién le debe a quién”?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_9",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué se recomienda ser un D antes que un I (3 puntos)?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_10",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Por qué no se aconseja comprar casa propia (3 puntos)?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_11",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cómo se mide la Riqueza?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_12",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Qué es interés compuesto y cómo lo puede utilizar para vivir de la renta?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_13",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Qué es interés compuesto emocional y cómo lo puede utilizar para vivir de la renta?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_14",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Diga y explique las 3 cualidades de las personas que nacieron pobres y se volvieron ricas (3 Puntos)?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_15",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Diga y explique las 3 cualidades de las personas que nacieron ricas y se volvieron pobres (3 Puntos)?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_16",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique el concepto: “Páguese Usted Primero”?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_17",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿”El dinero es un droga”, explique los problemas de esta adicción?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_18",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la frase “usted no puede hacer eso”?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_19",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique la frase “Los bancos no le prestan dinero a las personas sin sistemas”?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_20",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es la diferencia entre un hecho y una opinión?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_21",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_22",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Diferencia entre Deuda Buena y Deuda Mala?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_23",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Su casa propia es un activo o un pasivo y por qué?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_24",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique el poder de la asociación?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_25",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué nuestro futuro depende de lo que hagamos en nuestro tiempo libre?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_26",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué nuestros pensamientos nos pueden convertir en ricos o en pobres?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_27",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la siguiente frase:” Los ricos pagan los gastos y los caprichos con la renta de sus activos”?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_28",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la siguiente frase:” Muéstrame tus gastos y te diré tu futuro”?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_29",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE INMOBILIARIO\n¿La ganancia en bienes raíces está en la compra o en la venta y por qué?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_30",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique qué es una tendencia y la importancia de seguirlas?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_31",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es el antídoto del miedo?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_32",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique el concepto de apalancamiento?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_33",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique la importancia de los contactos?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_34",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Por qué son tan importantes los valores en su vida?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_35",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Cuál es la diferencia entre pensar en Grande o en Pequeño?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_36",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE VIDA\n¿Explique el concepto de retrasar las gratificaciones?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_37",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique la regla 72?\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_38",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuál es la diferencia entre Negocio y Sistema de Negocio?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_39",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Cuáles son las secciones de Triángulo D-I?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_40",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Explique por qué ganar y perder hacen parte del pensamiento de un D y un I?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_41",
    "type": "destino",
    "perception": 3,
    "subtype": "concepto",
    "category": null,
    "title": "CONCEPTOS QUE CAMBIAN VIDAS",
    "body": "ENFOQUE FINANCIERO\n¿Qué es inteligencia financiera?\n\nSi la respuesta es CORRECTA, podrá tomar 2 cartas en los próximos 2 turnos de Mercado 1 o 2, de Cualquier Percepción.\n\nSi la respuesta es INCORRECTA no podrá tomar cartas de Mercado 1 o 2, por 2 turnos, de Cualquier Percepción.",
    "requiresAnswer": true,
    "destinoReward": true,
    "numbers": null
  },
  {
    "id": "des3a_42",
    "type": "destino",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  },
  {
    "id": "des3a_43",
    "type": "destino",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  },
  {
    "id": "des3a_44",
    "type": "destino",
    "perception": 3,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des3a_45",
    "type": "destino",
    "perception": 3,
    "subtype": "valores",
    "category": null,
    "title": "VALORES",
    "body": "Tener una estrategia, una vida guiada por valores, controlar las emociones, mantener hábitos financieros saludables y apoyarse en una disciplina constante son la base para construir patrimonio, generar riqueza y alcanzar la libertad financiera.\n\nSi tiene cartas de antivalores, podrá eliminar sus efectos pagando USD 30.000 al banco después de adquirir esta carta.\n\nA partir de ese momento, quedará protegido frente a los efectos de las cartas de antivalores.\n\nSi no desea comprar esta carta, devuélvala.\n\nPuedes donar esta carta a una persona que la necesite.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "costo_texto": "Ingresos X 1"
    }
  },
  {
    "id": "des3a_46",
    "type": "destino",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  },
  {
    "id": "des3a_47",
    "type": "destino",
    "perception": 3,
    "subtype": null,
    "category": null,
    "title": "MOMENTOS QUE CAMBIAN VIDAS",
    "body": "¡Felicidades acaba de tener un hijo!\n\nIncremente el 10% de su sueldo, en gasto mensual.",
    "requiresAnswer": false,
    "destinoReward": false,
    "numbers": {
      "efectos": [
        {
          "tipo": "gasto_mensual_pct_salario",
          "pct": 10,
          "concepto": "Hijo (10% del salario)"
        }
      ]
    }
  }
];
