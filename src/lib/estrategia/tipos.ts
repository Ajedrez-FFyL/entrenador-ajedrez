/**
 * Módulo de Estrategia: temas de estrategia posicional armados a partir de los libros de la biblioteca.
 * El temario (`src/contenido/estrategia/temario.json`) lista todos los temas; un tema desarrollado tiene
 * además su propio archivo `src/contenido/estrategia/<id>.json` con posiciones verificadas con Stockfish.
 * Nada de lo que hay acá copia texto de los libros: las ideas están escritas con palabras propias y la
 * posición se cita (autor, libro, capítulo y páginas).
 */

/** Dónde está tratado un tema: libro (con el mismo título que `scripts/biblioteca-equivalencias.json`) y capítulos. */
export interface FuenteTema {
  /** «Autor — Título (Editorial, año)»: el mismo texto que usa `scripts/biblioteca-equivalencias.json`. */
  libro: string
  /** Capítulos o secciones donde se trata el tema, tal como figuran en el índice del libro. */
  capitulos: string
}

export type EstadoTema = 'desarrollado' | 'proximamente'

export interface TemaTemario {
  id: string
  titulo: string
  /** Una o dos oraciones sobre de qué trata el tema. */
  resumen: string
  estado: EstadoTema
  fuentes: FuenteTema[]
}

export interface TemarioEstrategia {
  /** Cómo se armó el temario (para quien lo revise). */
  nota: string
  temas: TemaTemario[]
}

/** Cita de una posición: libro (mismo título que en el temario), capítulo y páginas del libro impreso. */
export interface FuentePosicion {
  titulo: string
  /** Ejemplo: «cap. 2, partida 20 (Ivanchuk – Aronian), pp. 89-91». */
  capitulo: string
}

export interface OpcionPlan {
  /** El plan, descrito en una oración. */
  texto: string
  /** Primera jugada del plan, en UCI: es la que se verifica con Stockfish. */
  jugada: string
  correcta?: boolean
  /** Por qué sí (si es la correcta) o por qué no. */
  explicacion: string
}

export interface ResultadoOpcion {
  /** Pérdida de chances de ganar respecto de la mejor jugada (escala de `chancesDeGanar`). */
  perdida: number
  /** Evaluación tras la jugada, desde el bando que mueve. */
  eval: string
  /** Respuesta de Stockfish (UCI), hasta 6 jugadas. */
  linea: string[]
}

/** Lo que dejó el verificador (`scripts/verificar-estrategia.ts`). Se reescribe en cada corrida. */
export interface VerificacionPosicion {
  profundidad: number
  /** Mejor jugada del motor y su evaluación (desde el bando que mueve). */
  mejor: string
  evalMejor: string
  opciones: Record<string, ResultadoOpcion>
  /** Evaluación al final de `continuacion` (desde el bando que mueve en la posición). */
  evalFinal?: string
}

export interface PosicionEstrategia {
  id: string
  titulo: string
  fen: string
  juegan: 'white' | 'black'
  /** Quiénes jugaron, dónde y cuándo, y en qué momento de la partida está la posición. */
  partida: string
  /** Jugadas (UCI) desde la posición inicial hasta `fen`: solo si la partida está reproducida completa. */
  linea?: string[]
  /** Cómo se obtuvo la posición, para quien la revise. */
  procedencia: string
  /** La idea central, en 2 a 4 oraciones con palabras propias. */
  idea: string
  /** La jugada o el plan clave, en una oración. */
  planClave: string
  /** Jugada clave (UCI). */
  clave: string
  /** Continuación recomendada desde la posición, en UCI (empieza con `clave`). Verificada: todas legales. */
  continuacion: string[]
  fuente: FuentePosicion
  ejercicio: { pregunta: string; opciones: OpcionPlan[] }
  verificacion?: VerificacionPosicion
}

export interface NoConfirmada {
  /** Qué decía el libro. */
  afirmacion: string
  fuente: FuentePosicion
  /** Qué dijo Stockfish. */
  motor: string
}

export interface TemaDesarrollado {
  id: string
  titulo: string
  /** Qué es y por qué importa, en 2 a 4 párrafos cortos. */
  intro: string[]
  /** Ideas para llevarse, una oración cada una. */
  ideas: string[]
  posiciones: PosicionEstrategia[]
  /** Posiciones de los libros que se probaron y no entraron porque el motor no confirmó la afirmación. */
  noConfirmadas: NoConfirmada[]
}

/** Margen para la jugada correcta del ejercicio (pérdida máxima) y mínimo para las incorrectas. */
export const PERDIDA_MAXIMA_CORRECTA = 0.03
export const PERDIDA_MINIMA_INCORRECTA = 0.08
