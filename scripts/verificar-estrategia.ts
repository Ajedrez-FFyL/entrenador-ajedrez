/**
 * Verifica con Stockfish los temas desarrollados del módulo de Estrategia (`src/contenido/estrategia/<tema>.json`).
 *
 * Qué comprueba, por cada posición:
 *  1. El FEN es legal y le toca al bando que dice `juegan`.
 *  2. Si trae `linea` (la partida reproducida desde el inicio), esa línea es legal y termina en el mismo FEN.
 *  3. `clave` y toda la `continuacion` son legales, y `continuacion` empieza con `clave`.
 *  4. El ejercicio tiene tres opciones, una sola correcta, y la correcta juega la `clave`.
 *  5. A la profundidad pedida (mínimo 20): la jugada correcta pierde a lo sumo 0,03 respecto de la mejor del
 *     motor, y cada incorrecta pierde al menos 0,08 (pérdida de chances de ganar, escala de `evaluacion.ts`,
 *     la misma de los «por qué no» de Aperturas). Si no, el ejercicio no entra: hay que cambiar la opción.
 *
 * Reescribe cada archivo con el campo `verificacion` (pérdidas, evaluaciones y respuesta del motor a cada opción).
 * Con un solo hilo Stockfish da siempre lo mismo, así que la verificación es reproducible.
 *
 * Uso: node scripts/verificar-estrategia.ts [profundidad] [archivos…]   (sin archivos: todos los temas)
 *      node scripts/verificar-estrategia.ts pv 20 "<FEN>"               (imprime la mejor línea, en UCI y en SAN)
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { chancesDeGanar, invertir, textoEvaluacion } from '../src/lib/ajedrez/evaluacion.ts'
import { clavePosicion, fenDe, jugarUci, lineaSan, posDesdeFen, sanDeUci } from '../src/lib/ajedrez/posicion.ts'
import { fensDeLinea } from '../src/lib/aperturas/arbol.ts'
import {
  PERDIDA_MAXIMA_CORRECTA,
  PERDIDA_MINIMA_INCORRECTA,
  type ResultadoOpcion,
  type TemaDesarrollado,
} from '../src/lib/estrategia/tipos.ts'
import { MotorNativo } from './lib-motor.ts'

const raiz = path.resolve(import.meta.dirname, '..')
const dir = path.join(raiz, 'src/contenido/estrategia')

const args = process.argv.slice(2)
const modoPv = args[0] === 'pv'
if (modoPv) args.shift()
const profundidad = /^\d+$/.test(args[0] ?? '') ? Number(args.shift()) : 20
if (profundidad < 20 && !process.env.PERMITIR_PROFUNDIDAD_BAJA) {
  console.error('La profundidad mínima es 20 (PERMITIR_PROFUNDIDAD_BAJA=1 solo para pruebas).')
  process.exit(1)
}

const motor = new MotorNativo(profundidad)

if (modoPv) {
  const fen = args[0]
  const r = await motor.analizar(fen, 4)
  for (const l of r.lineas) console.log(textoEvaluacion(l.ev).padEnd(7), l.pv.slice(0, 10).join(' '), '|', lineaSan(fen, l.pv.slice(0, 10)).join(' '))
  motor.cerrar()
  process.exit(0)
}

const archivos = (args.length ? args : readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'temario.json')).map((f) =>
  path.isAbsolute(f) ? f : path.join(dir, f.endsWith('.json') ? f : `${f}.json`),
)

let fallas = 0
const falla = (donde: string, msg: string) => {
  fallas++
  console.error(`  ✗ ${donde}: ${msg}`)
}

for (const archivo of archivos) {
  const tema = JSON.parse(readFileSync(archivo, 'utf8')) as TemaDesarrollado
  console.log(`\n${tema.titulo} (${path.basename(archivo)}), profundidad ${profundidad}`)
  for (const p of tema.posiciones) {
    const donde = p.id
    // 1. FEN y bando
    let pos
    try {
      pos = posDesdeFen(p.fen)
    } catch {
      falla(donde, 'FEN ilegal')
      continue
    }
    if (pos.turn !== p.juegan) falla(donde, `el FEN da turno a ${pos.turn} y el campo juegan dice ${p.juegan}`)
    // 2. Línea desde el inicio
    if (p.linea) {
      const fens = fensDeLinea(p.linea)
      if (fens.length !== p.linea.length + 1) falla(donde, 'la línea desde el inicio tiene una jugada ilegal')
      else if (clavePosicion(fens.at(-1)!) !== clavePosicion(p.fen)) falla(donde, `la línea no termina en el FEN (da ${fens.at(-1)})`)
    }
    // 3. Clave y continuación
    if (!jugarUci(pos, p.clave)) falla(donde, `la jugada clave ${p.clave} es ilegal`)
    if (p.continuacion[0] !== p.clave) falla(donde, 'la continuación no empieza con la jugada clave')
    let fenFinal = p.fen
    {
      let actual = pos
      for (const u of p.continuacion) {
        const sig = jugarUci(actual, u)
        if (!sig) {
          falla(donde, `la continuación tiene una jugada ilegal (${u})`)
          break
        }
        actual = sig
      }
      fenFinal = fenDe(actual)
    }
    // 4. Estructura del ejercicio
    const ops = p.ejercicio.opciones
    if (ops.length !== 3) falla(donde, `el ejercicio tiene ${ops.length} opciones (deben ser 3)`)
    if (ops.filter((o) => o.correcta).length !== 1) falla(donde, 'tiene que haber exactamente una opción correcta')
    if (ops.find((o) => o.correcta)?.jugada !== p.clave) falla(donde, 'la opción correcta no juega la jugada clave')
    if (new Set(ops.map((o) => o.jugada)).size !== ops.length) falla(donde, 'dos opciones juegan la misma jugada')
    // 5. Motor
    const top = await motor.analizar(p.fen, 3)
    const antes = top.lineas[0].ev
    const resultados: Record<string, ResultadoOpcion> = {}
    for (const o of ops) {
      const sig = jugarUci(pos, o.jugada)
      if (!sig) {
        falla(donde, `la jugada ${o.jugada} de una opción es ilegal`)
        continue
      }
      const d = await motor.analizar(fenDe(sig))
      const perdida = o.jugada === top.mejor ? 0 : Math.max(0, chancesDeGanar(antes) - chancesDeGanar(invertir(d.ev)))
      resultados[o.jugada] = { perdida: Math.round(perdida * 1000) / 1000, eval: textoEvaluacion(invertir(d.ev)), linea: d.pv.slice(0, 6) }
      if (o.correcta && perdida > PERDIDA_MAXIMA_CORRECTA) falla(donde, `la correcta ${sanDeUci(pos, o.jugada)} pierde ${perdida.toFixed(3)} (máximo ${PERDIDA_MAXIMA_CORRECTA})`)
      if (!o.correcta && perdida < PERDIDA_MINIMA_INCORRECTA) falla(donde, `la incorrecta ${sanDeUci(pos, o.jugada)} pierde solo ${perdida.toFixed(3)} (mínimo ${PERDIDA_MINIMA_INCORRECTA})`)
    }
    const fin = await motor.analizar(fenFinal)
    const turnoFinal = posDesdeFen(fenFinal).turn
    const evalFinal = turnoFinal === p.juegan ? fin.ev : invertir(fin.ev)
    p.verificacion = {
      profundidad,
      mejor: top.mejor,
      evalMejor: textoEvaluacion(antes),
      opciones: resultados,
      evalFinal: textoEvaluacion(evalFinal),
    }
    const resumen = ops.map((o) => `${sanDeUci(pos, o.jugada)} ${resultados[o.jugada]?.perdida.toFixed(3) ?? '?'}${o.correcta ? '*' : ''}`).join('  ')
    console.log(`  ${p.id}: mejor ${sanDeUci(pos, top.mejor)} (${textoEvaluacion(antes)})  ${resumen}  final ${textoEvaluacion(evalFinal)}`)
  }
  writeFileSync(archivo, JSON.stringify(tema, null, 2) + '\n')
}

motor.cerrar()
if (fallas) {
  console.error(`\n${fallas} problema(s). Los archivos se reescribieron con lo medido, pero el contenido no está aprobado.`)
  process.exit(1)
}
console.log('\nTodo verificado.')
