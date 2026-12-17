import { clavePosicion, fenDe, jugadaLegal } from '../ajedrez/posicion.ts'
import { Chess, type Position } from 'chessops/chess'
import { nombreEnEspanol, type Catalogo } from './catalogo.ts'
import { nombreDeLinea } from './arbol.ts'
import type { CaracterVariante } from './explicaciones.ts'

/**
 * Mapa de un curso de aperturas: el árbol de sus líneas reducido a las posiciones con nombre (las del
 * catálogo y las variantes principales de «Sobre la apertura»). Cada nodo junta las líneas del curso que
 * pasan por él, para mostrar el avance y abrir su lección.
 */
export interface NodoMapa {
  /** UCI desde la posición inicial hasta la posición del nodo. */
  ucis: string[]
  /** Cuántas de esas jugadas ya estaban en el nodo padre (para mostrar solo las nuevas). */
  desde: number
  nombre: string
  /** Variante principal descrita en «Sobre la apertura» que empieza en este nodo, si hay. */
  variante?: CaracterVariante
  lineas: string[][]
  hijos: NodoMapa[]
}

/** Quita de un nombre del catálogo la parte que repite el nombre del padre («Defensa Francesa: Winawer» → «Winawer»). */
function nombreCorto(nombre: string, padre: string): string {
  const [familia, ...resto] = nombre.split(': ')
  const [familiaPadre] = padre.split(': ')
  if (!resto.length || familia !== familiaPadre) return nombre
  const variante = resto.join(': ')
  const [, ...restoPadre] = padre.split(': ')
  const vPadre = restoPadre.join(': ')
  return vPadre && variante.startsWith(vPadre + ', ') ? variante.slice(vPadre.length + 2) : variante
}

export function armarMapa(lineas: string[][], raiz: string[], nombreRaiz: string, catalogo: Catalogo, variantes: CaracterVariante[] = []): NodoMapa {
  // Las variantes descritas se reconocen por posición: así aparecen aunque la línea del curso llegue por otro orden.
  const porPosicion = new Map<string, CaracterVariante>()
  for (const v of variantes) {
    const pos: Position = Chess.default()
    let ok = true
    for (const u of v.jugadas.split(' ')) {
      const m = jugadaLegal(pos, u)
      if (!m) { ok = false; break }
      pos.play(m)
    }
    if (ok) porPosicion.set(clavePosicion(fenDe(pos)), v)
  }
  const raizNodo: NodoMapa = { ucis: raiz, desde: 0, nombre: nombreRaiz, lineas: [], hijos: [] }
  // Para acortar los nombres de los hijos se usa el nombre del catálogo de la raíz, no el del curso.
  const apRaiz = nombreDeLinea(catalogo, raiz)
  const nombreCompleto = new Map<NodoMapa, string>([[raizNodo, apRaiz ? nombreEnEspanol(apRaiz) : nombreRaiz]])
  const indice = new Map<string, NodoMapa>([[raiz.join(' '), raizNodo]])

  for (const linea of lineas) {
    if (linea.slice(0, raiz.length).join(' ') !== raiz.join(' ')) continue
    const pos: Position = Chess.default()
    let nodo = raizNodo
    nodo.lineas.push(linea)
    for (let i = 0; i < linea.length; i++) {
      const move = jugadaLegal(pos, linea[i])
      if (!move) break
      pos.play(move)
      if (i < raiz.length) continue
      const prefijo = linea.slice(0, i + 1)
      const clave = prefijo.join(' ')
      let hijo = indice.get(clave)
      if (!hijo) {
        const clavePos = clavePosicion(fenDe(pos))
        const variante = porPosicion.get(clavePos)
        const ap = catalogo.porPosicion.get(clavePos)
        const completo = ap ? nombreEnEspanol(ap) : undefined
        const nuevoNombre = completo && completo !== nombreCompleto.get(nodo) && !nombreCompleto.get(nodo)?.startsWith(completo)
        if (!variante && !nuevoNombre) continue
        hijo = {
          ucis: prefijo, desde: nodo.ucis.length,
          nombre: variante?.nombre ?? nombreCorto(completo!, nombreCompleto.get(nodo)!),
          variante, lineas: [], hijos: [],
        }
        nombreCompleto.set(hijo, completo ?? nombreCompleto.get(nodo)!)
        nodo.hijos.push(hijo)
        indice.set(clave, hijo)
      }
      hijo.lineas.push(linea)
      nodo = hijo
    }
  }
  return raizNodo
}
