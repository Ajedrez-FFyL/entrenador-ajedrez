import type { Fuente } from '../aperturas/explicaciones.ts'

/**
 * Partida tomada de un libro de la biblioteca: jugadas y datos (son hechos, no texto del libro). Los
 * comentarios, si los hay, son propios: ideas del libro con otras palabras, verificadas con Stockfish.
 */
export interface PartidaLibro {
  id: string
  blancas: string
  negras: string
  lugar?: string
  anio?: number
  resultado?: '1-0' | '0-1' | '1/2-1/2'
  /** UCI desde la posición inicial. */
  jugadas: string[]
  /** Comentario después de la media jugada n (1 = después de la primera jugada de las blancas). */
  comentarios?: Record<number, string>
  fuente: Fuente
  /**
   * Otros libros de la biblioteca que traen la misma partida. La partida se guarda una sola vez (en
   * `fuente`); en la lista de cada uno de estos libros aparece como referencia que lleva a ella.
   */
  tambienEn?: Fuente[]
}

/** Si la partida está en ese libro, sea como fuente o como referencia. */
export const estaEnLibro = (p: PartidaLibro, titulo: string) =>
  p.fuente.titulo === titulo || (p.tambienEn ?? []).some((f) => f.titulo === titulo)

/** Todos los libros donde está la partida: primero el que la guarda. */
export const librosDe = (p: PartidaLibro): Fuente[] => [p.fuente, ...(p.tambienEn ?? [])]

let promesa: Promise<PartidaLibro[]> | undefined
export function cargarPartidasLibros(): Promise<PartidaLibro[]> {
  promesa ??= fetch(`${import.meta.env.BASE_URL}datos/partidas-libros.json`)
    .then((r) => (r.ok ? (r.json() as Promise<PartidaLibro[]>) : []))
    .catch(() => [])
  return promesa
}
