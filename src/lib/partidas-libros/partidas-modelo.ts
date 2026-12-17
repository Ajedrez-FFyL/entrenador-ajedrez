/**
 * Partidas modelo de cada curso de aperturas (fase C de A8), elegidas por `scripts/preparar-partidas-modelo.ts`
 * entre las «Partidas de libros».
 */
export interface PartidaModelo {
  /** Id en `partidas-libros.json`. */
  id: string
  /** Medias jugadas que la partida sigue la teoría del curso a partir de la raíz. */
  teoria: number
  /** Media jugada (desde la posición inicial) en la que la partida deja la teoría del curso. */
  sale: number
}

let promesa: Promise<Record<string, PartidaModelo[]>> | undefined
export function cargarPartidasModelo(): Promise<Record<string, PartidaModelo[]>> {
  promesa ??= fetch(`${import.meta.env.BASE_URL}datos/partidas-modelo.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Record<string, PartidaModelo[]>>) : {}))
    .catch(() => ({}))
  return promesa
}
