<script lang="ts">
  import { etiquetasJugadas, FEN_INICIAL } from '../../lib/ajedrez/posicion.ts'
  import { fensDeLinea } from '../../lib/aperturas/arbol.ts'
  import { cargarCatalogo } from '../../lib/aperturas/catalogo.ts'
  import { claveLeccion, type Curso, type EstadoCurso, type Leccion } from '../../lib/aperturas/curso.ts'
  import { armarMapa, type NodoMapa } from '../../lib/aperturas/mapa.ts'
  import { idLinea } from '../../lib/aperturas/repertorio.ts'
  import Tablero from '../../lib/ui/Tablero.svelte'

  interface Props {
    curso: Curso
    estado: EstadoCurso
    /** Abre una lección (aprender o practicar), como el botón de la pestaña Curso. */
    alAbrirLeccion: (l: Leccion) => void
    /** Practica solo las líneas aprendidas de una rama. */
    alRepasar: (lineas: string[][], titulo: string) => void
  }
  let { curso, estado, alAbrirLeccion, alRepasar }: Props = $props()

  const color = $derived(curso.color)
  const raiz = $derived(curso.explicacion.raiz.split(' '))
  const lineas = $derived(curso.secciones.flatMap((s) => s.lecciones.flatMap((l) => l.lineas)))

  let mapa = $state.raw<NodoMapa>()
  $effect(() => {
    const [ls, r, nombre, variantes] = [lineas, raiz, curso.explicacion.nombre, curso.explicacion.caracterVariantes]
    cargarCatalogo().then((c) => {
      mapa = armarMapa(ls, r, nombre, c, variantes)
      elegido = mapa
      abiertos = new Set([mapa.ucis.join(' ')])
    })
  })

  let elegido = $state.raw<NodoMapa>()
  let abiertos = $state(new Set<string>())

  function alternar(n: NodoMapa) {
    const k = n.ucis.join(' ')
    const s = new Set(abiertos)
    if (s.has(k)) s.delete(k)
    else s.add(k)
    abiertos = s
  }

  const aprendidas = (n: NodoMapa) => n.lineas.filter((l) => estado.repasos.has(idLinea(color, l))).length
  /** Jugadas nuevas del nodo respecto de su padre: «3. Cc3 Ab4». */
  function jugadasNuevas(n: NodoMapa): string {
    const etiquetas = etiquetasJugadas(FEN_INICIAL, n.ucis)
    const desde = n.desde
    const primera = etiquetas[desde] ?? ''
    // Si la primera jugada nueva es de las negras, se le agrega su número («3… Ab4»).
    const conNumero = desde % 2 && !/^\d/.test(primera) ? `${Math.ceil(desde / 2)}… ${primera}` : primera
    return [conNumero, ...etiquetas.slice(desde + 1)].join(' ')
  }
  const todasLasJugadas = (n: NodoMapa) => etiquetasJugadas(FEN_INICIAL, n.ucis).join(' ')

  /** Primera lección (en el orden del curso) que tiene una línea de la rama, con su estado. */
  function leccionDe(n: NodoMapa): { leccion: Leccion; seccion: string; estado: string } | undefined {
    const pref = n.ucis.join(' ')
    for (const s of curso.secciones) {
      for (const l of s.lecciones) {
        if (l.lineas.some((x) => x.join(' ') === pref || x.join(' ').startsWith(pref + ' '))) {
          // Si ya está completa, se busca una pendiente de la misma rama más adelante.
          const e = estado.lecciones.get(claveLeccion(l)) ?? 'bloqueada'
          if (e !== 'completa') return { leccion: l, seccion: s.nombre, estado: e }
        }
      }
    }
    for (const s of curso.secciones)
      for (const l of s.lecciones)
        if (l.lineas.some((x) => x.join(' ').startsWith(pref))) return { leccion: l, seccion: s.nombre, estado: 'completa' }
    return undefined
  }

  const notaDe = (n: NodoMapa) => curso.explicacion.notas[n.ucis.join(' ')]?.porQue
  const fenDe = (n: NodoMapa) => fensDeLinea(n.ucis).at(-1) ?? FEN_INICIAL
</script>

{#snippet rama(n: NodoMapa, nivel: number)}
  {@const hechas = aprendidas(n)}
  {@const abierto = abiertos.has(n.ucis.join(' '))}
  <li>
    <div class="nodo" class:elegido={elegido === n}>
      {#if n.hijos.length}
        <button class="flecha" aria-label={abierto ? 'Cerrar rama' : 'Abrir rama'} aria-expanded={abierto} onclick={() => alternar(n)}>{abierto ? '▾' : '▸'}</button>
      {:else}
        <span class="flecha"></span>
      {/if}
      <button class="etiqueta" onclick={() => (elegido = n)}>
        <span class="nombre">{n.nombre}</span>
        {#if nivel > 0}<span class="jugadas">{jugadasNuevas(n)}</span>{/if}
        <span class="avance" title="{hechas} de {n.lineas.length} líneas aprendidas">
          <span class="barra" style="width: {n.lineas.length ? (100 * hechas) / n.lineas.length : 0}%"></span>
        </span>
      </button>
    </div>
    {#if n.hijos.length && abierto}
      <ul>
        {#each n.hijos as h (h.ucis.join(' '))}
          {@render rama(h, nivel + 1)}
        {/each}
      </ul>
    {/if}
  </li>
{/snippet}

{#if !mapa}
  <p class="suave">Armando el mapa…</p>
{:else}
  <p class="suave">
    El árbol del curso con sus variantes con nombre. Tocá una rama para ver su posición, su descripción y su lección; la
    barrita muestra cuántas de sus líneas ya aprendiste.
  </p>
  <div class="mapa">
    <ul class="arbol">
      {@render rama(mapa, 0)}
    </ul>
    {#if elegido}
      {@const l = leccionDe(elegido)}
      {@const hechas = aprendidas(elegido)}
      <aside class="detalle">
        <h4>{elegido.nombre}</h4>
        <p class="suave">{todasLasJugadas(elegido)}</p>
        <div class="tablerito"><Tablero fen={fenDe(elegido)} orientacion={color} ultimaJugada={elegido.ucis.at(-1)} /></div>
        {#if elegido.variante}
          <p>{elegido.variante.texto}</p>
        {:else if notaDe(elegido)}
          <p>{notaDe(elegido)}</p>
        {/if}
        <p class="suave">{elegido.lineas.length} línea{elegido.lineas.length === 1 ? '' : 's'} en el curso · {hechas} aprendida{hechas === 1 ? '' : 's'}</p>
        <div class="fila">
          {#if l}
            {#if l.estado === 'bloqueada'}
              <span class="suave">Esta rama está en la lección {l.leccion.numero} de «{l.seccion}», que todavía no está habilitada: se abre al terminar las anteriores.</span>
            {:else}
              <button class="boton" onclick={() => alAbrirLeccion(l.leccion)}>{l.estado === 'completa' ? 'Practicar' : 'Aprender'} la lección {l.leccion.numero} ({l.seccion})</button>
            {/if}
          {/if}
          {#if hechas}
            <button class="boton" onclick={() => alRepasar(elegido!.lineas.filter((x) => estado.repasos.has(idLinea(color, x))), elegido!.nombre)}>Repasar esta rama ({hechas})</button>
          {/if}
        </div>
      </aside>
    {/if}
  </div>
{/if}

<style>
  .mapa {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 320px);
    gap: 16px;
    align-items: start;
  }
  @media (max-width: 760px) {
    .mapa {
      grid-template-columns: 1fr;
    }
  }
  ul {
    list-style: none;
    margin: 0;
    padding-left: 18px;
    border-left: 1px solid var(--borde);
  }
  .arbol {
    padding-left: 0;
    border-left: none;
  }
  li {
    margin: 4px 0;
  }
  .nodo {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .flecha {
    width: 22px;
    flex: none;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--acento);
    font-size: 1rem;
    padding: 0;
  }
  .etiqueta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
    text-align: left;
    background: var(--superficie);
    border: 1px solid var(--borde);
    border-radius: var(--radio);
    padding: 4px 10px;
    cursor: pointer;
    color: inherit;
    font: inherit;
  }
  .elegido .etiqueta {
    border-color: var(--acento);
    box-shadow: 0 0 0 1px var(--acento);
  }
  .nombre {
    font-weight: 600;
  }
  .jugadas {
    color: var(--texto-suave, inherit);
    opacity: 0.8;
    font-size: 0.9em;
  }
  .avance {
    display: inline-block;
    width: 48px;
    height: 6px;
    border-radius: 3px;
    background: var(--borde);
    overflow: hidden;
  }
  .barra {
    display: block;
    height: 100%;
    background: var(--acento);
  }
  .detalle {
    position: sticky;
    top: 12px;
    border: 1px solid var(--borde);
    border-radius: var(--radio);
    padding: 12px;
    background: var(--superficie);
  }
  .detalle h4 {
    margin: 0 0 4px;
  }
  .tablerito {
    max-width: 280px;
    margin: 8px 0;
  }
  .fila {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
