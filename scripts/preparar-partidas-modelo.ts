/**
 * Fase C de A8: partidas modelo en cada curso de aperturas, elegidas entre las «Partidas de libros»
 * (`public/datos/partidas-libros.json`, que ya están cotejadas con el libro y verificadas con Stockfish).
 *
 * Uso: node scripts/preparar-partidas-modelo.ts  →  public/datos/partidas-modelo.json
 *
 * Criterio (automático, sin texto nuevo):
 * - Una partida entra en un curso si pasa por la posición raíz del curso (por posición, así que cuentan las
 *   transposiciones) en sus primeras 30 medias jugadas.
 * - «En teoría» = cuántas medias jugadas sigue la partida dentro del árbol de teoría del curso a partir de la
 *   raíz (las posiciones de `lineasTeoricas`, también por posición). `sale` = la media jugada (desde la
 *   posición inicial) en que la partida deja la teoría del curso: ahí arranca el visor.
 * - Se descartan las partidas de menos de 30 medias jugadas (miniaturas: muestran una trampa, no cómo se
 *   juega la apertura) y las que no siguen al menos 4 medias jugadas de teoría después de la raíz.
 * - Orden: más teoría seguida (con tope 24, para no premiar solo las líneas largas), después las que tienen
 *   ganador, después las de 40 a 120 medias jugadas. Se eligen hasta 6, repartidas entre las ramas del
 *   curso (la media jugada siguiente a la raíz y la otra) y con 2 por libro como máximo.
 */
import fs from 'node:fs'
import { cargarModulo, cerrarVite } from './lib-vite-node.ts'

interface Pos { clavePosicion(fen: string): string; posDesdeFen(fen: string): unknown; jugarUci(p: unknown, u: string): unknown; fenDe(p: unknown): string; FEN_INICIAL: string }
interface Curso { lineasTeoricas(raiz: string[]): Promise<string[][]> }
interface Partida { id: string; resultado?: string; jugadas: string[]; fuente: { titulo: string } }

const P = await cargarModulo<Pos>('/src/lib/ajedrez/posicion.ts')
const curso = await cargarModulo<Curso>('/src/lib/aperturas/curso.ts')
const { EXPLICACIONES } = await cargarModulo<{ EXPLICACIONES: { id: string; nombre: string; raiz: string }[] }>('/src/lib/aperturas/explicaciones.ts')

const MAX = 6
const POR_LIBRO = 2
const MIN_PLIES = 30
const RAIZ_HASTA = 30
const TOPE_TEORIA = 24
const MIN_TEORIA = 4

/** Claves de las posiciones después de cada media jugada (índice 0 = posición inicial). */
function claves(ucis: string[]): string[] {
  let pos = P.posDesdeFen(P.FEN_INICIAL)
  const r = [P.clavePosicion(P.FEN_INICIAL)]
  for (const u of ucis) {
    const sig = P.jugarUci(pos, u)
    if (!sig) break
    pos = sig
    r.push(P.clavePosicion(P.fenDe(pos)))
  }
  return r
}

const partidas = JSON.parse(fs.readFileSync('public/datos/partidas-libros.json', 'utf8')) as Partida[]
const clavesPartida = new Map(partidas.map((p) => [p.id, claves(p.jugadas)]))

export interface Modelo { id: string; teoria: number; sale: number }
const salida: Record<string, Modelo[]> = {}
let sinPartidas: string[] = []

for (const e of EXPLICACIONES) {
  const raiz = e.raiz.split(' ')
  const claveRaiz = claves(raiz).at(-1)!
  const teoria = new Set<string>()
  for (const l of await curso.lineasTeoricas(raiz)) for (const k of claves(l).slice(raiz.length + 1)) teoria.add(k)

  const candidatas: (Modelo & { rama: string; libro: string; decisiva: boolean; largo: number })[] = []
  for (const p of partidas) {
    if (p.jugadas.length < MIN_PLIES) continue
    const ks = clavesPartida.get(p.id)!
    const i = ks.slice(0, RAIZ_HASTA + 1).indexOf(claveRaiz)
    if (i < 0) continue
    let j = i
    while (j + 1 < ks.length && teoria.has(ks[j + 1])) j++
    const enTeoria = j - i
    if (enTeoria < MIN_TEORIA) continue
    candidatas.push({
      id: p.id, teoria: enTeoria, sale: j, rama: ks.slice(i + 1, i + 3).join('|'), libro: p.fuente.titulo,
      decisiva: p.resultado === '1-0' || p.resultado === '0-1', largo: p.jugadas.length,
    })
  }
  const puntaje = (c: (typeof candidatas)[number]) =>
    Math.min(c.teoria, TOPE_TEORIA) * 10 + (c.decisiva ? 5 : 0) + (c.largo >= 40 && c.largo <= 120 ? 3 : 0)
  candidatas.sort((a, b) => puntaje(b) - puntaje(a) || a.id.localeCompare(b.id))

  // Ronda por ramas: en cada vuelta, la mejor de cada rama que todavía no se usó.
  const elegidas: typeof candidatas = []
  const porLibro = new Map<string, number>()
  const ramas = [...new Set(candidatas.map((c) => c.rama))]
  const restantes = new Map(ramas.map((r) => [r, candidatas.filter((c) => c.rama === r)]))
  while (elegidas.length < MAX && [...restantes.values()].some((l) => l.length)) {
    const vuelta = ramas.map((r) => restantes.get(r)!).filter((l) => l.length).map((l) => l.shift()!)
    vuelta.sort((a, b) => puntaje(b) - puntaje(a))
    for (const c of vuelta) {
      if (elegidas.length >= MAX) break
      if ((porLibro.get(c.libro) ?? 0) >= POR_LIBRO) continue
      elegidas.push(c)
      porLibro.set(c.libro, (porLibro.get(c.libro) ?? 0) + 1)
    }
  }
  elegidas.sort((a, b) => puntaje(b) - puntaje(a))
  if (elegidas.length) salida[e.id] = elegidas.map(({ id, teoria, sale }) => ({ id, teoria, sale }))
  else sinPartidas.push(e.nombre)
}

fs.writeFileSync('public/datos/partidas-modelo.json', JSON.stringify(salida) + '\n')
const n = Object.values(salida).reduce((s, l) => s + l.length, 0)
console.log(`Cursos con partidas modelo: ${Object.keys(salida).length} de ${EXPLICACIONES.length} (${n} partidas)`)
console.log(`Sin partidas (${sinPartidas.length}): ${sinPartidas.join(', ')}`)
await cerrarVite()
