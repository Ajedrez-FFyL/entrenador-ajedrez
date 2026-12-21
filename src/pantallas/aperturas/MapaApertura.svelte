<script lang="ts">
  import { etiquetasJugadas, FEN_INICIAL } from '../../lib/ajedrez/posicion.ts'
  import { fensDeLinea } from '../../lib/aperturas/arbol.ts'
  import { cargarCatalogo } from '../../lib/aperturas/catalogo.ts'
  import { claveLeccion, type Curso, type EstadoCurso, type Leccion } from '../../lib/aperturas/curso.ts'
  import { armarMapa, type NodoMapa } from '../../lib/aperturas/mapa.ts'
  import { idLinea } from '../../lib/aperturas/repertorio.ts'
  import { guardarAjuste, leerAjuste } from '../../lib/datos/db.ts'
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
      cajasOtras.clear()
      const m = armarMapa(ls, r, nombre, c, variantes)
      mapa = m
      elegido = m
      // Abiertas la raíz y, debajo, las ramas que llevan al menos el 15 % de las líneas.
      abiertos = new Set([m.ucis.join(' '), ...m.hijos.filter((h) => h.hijos.length && h.lineas.length >= 0.15 * m.lineas.length).map((h) => h.ucis.join(' '))])
    })
  })

  let elegido = $state.raw<NodoRama>()
  let abiertos = $state(new Set<string>())

  /** Una rama del mapa, o la caja «Otras N ramas» que junta las ramas chicas de un nodo. */
  type NodoRama = NodoMapa & { otras?: boolean }
  const clave = (n: NodoRama) => (n.otras ? 'otras:' : '') + n.ucis.join(' ')

  // Árbol dibujado o lista. Con el mapa angosto (celular) siempre lista: el árbol no entra a lo ancho.
  const ANCHO_MINIMO_ARBOL = 440
  let vista = $state<'arbol' | 'lista'>('arbol')
  let juntar = $state(true)
  let anchoMapa = $state(0)
  const angosto = $derived(anchoMapa > 0 && anchoMapa < ANCHO_MINIMO_ARBOL)
  const vistaEfectiva = $derived(angosto ? 'lista' : vista)
  leerAjuste<'arbol' | 'lista'>('mapa:vista', 'arbol').then((v) => (vista = v))
  leerAjuste<boolean>('mapa:juntar', true).then((v) => (juntar = v))
  function ponerVista(v: 'arbol' | 'lista') {
    vista = v
    guardarAjuste('mapa:vista', v)
  }
  function ponerJuntar(v: boolean) {
    juntar = v
    guardarAjuste('mapa:juntar', v)
    if (elegido?.otras) elegido = mapa
  }

  /** Las ramas de 1 o 2 líneas (respuestas raras del rival) van juntas en una caja, para que no tapen las importantes. */
  const RAMA_CHICA = 2
  const cajasOtras = new Map<string, NodoRama>()
  function hijos(n: NodoRama): NodoRama[] {
    if (n.otras || !juntar) return n.hijos
    const chicas = n.hijos.filter((h) => h.lineas.length <= RAMA_CHICA)
    if (chicas.length < 2) return n.hijos
    const k = n.ucis.join(' ')
    let o = cajasOtras.get(k)
    if (!o) {
      o = { otras: true, ucis: n.ucis, desde: n.ucis.length, nombre: `Otras ${chicas.length} ramas`, lineas: chicas.flatMap((h) => h.lineas), hijos: chicas }
      cajasOtras.set(k, o)
    }
    return [...n.hijos.filter((h) => h.lineas.length > RAMA_CHICA), o]
  }

  function alternar(n: NodoRama) {
    const k = clave(n)
    const s = new Set(abiertos)
    if (s.has(k)) s.delete(k)
    else s.add(k)
    abiertos = s
  }

  const aprendidas = (n: NodoMapa) => n.lineas.filter((l) => estado.repasos.has(idLinea(color, l))).length
  /** Jugadas nuevas del nodo respecto de su padre: «3. Cc3 Ab4». */
  function jugadasNuevas(n: NodoRama): string {
    if (n.otras) return 'poco jugadas en el curso'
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

  const notaDe = (n: NodoRama) => (n.otras ? undefined : curso.explicacion.notas[n.ucis.join(' ')]?.porQue)
  const fenDe = (n: NodoMapa) => fensDeLinea(n.ucis).at(-1) ?? FEN_INICIAL

  // ─── Árbol dibujado: cada hoja visible en su fila, cada padre centrado sobre sus hijos. ───
  const CAJA = { ancho: 220, alto: 44, sepX: 56, sepY: 12, margen: 8 }
  interface Caja { n: NodoRama; x: number; y: number; padre?: Caja }
  const dibujo = $derived.by(() => {
    if (!mapa || vistaEfectiva !== 'arbol') return undefined
    void juntar
    const cajas: Caja[] = []
    let fila = 0
    const ubicar = (n: NodoRama, nivel: number, padre?: Caja): Caja => {
      const c: Caja = { n, x: CAJA.margen + nivel * (CAJA.ancho + CAJA.sepX), y: 0, padre }
      const hs = abiertos.has(clave(n)) ? hijos(n) : []
      if (!hs.length) c.y = CAJA.margen + fila++ * (CAJA.alto + CAJA.sepY)
      else {
        const hc = hs.map((h) => ubicar(h, nivel + 1, c))
        c.y = (hc[0].y + hc.at(-1)!.y) / 2
      }
      cajas.push(c)
      return c
    }
    ubicar(mapa, 0)
    const ancho = Math.max(...cajas.map((c) => c.x)) + CAJA.ancho + 30 + CAJA.margen
    const alto = fila * (CAJA.alto + CAJA.sepY) - CAJA.sepY + 2 * CAJA.margen
    return { cajas, ancho, alto }
  })
  const recortar = (t: string, max: number) => (t.length > max ? t.slice(0, max - 1) + '…' : t)
  /** Grosor de la rama: crece con la raíz cuadrada de las líneas del curso que pasan por ahí. */
  const grosor = (n: NodoRama) => 1.5 + 9 * Math.sqrt(n.lineas.length / Math.max(1, mapa?.lineas.length ?? 1))
  function curva(c: Caja): string {
    const p = c.padre!
    const x1 = p.x + CAJA.ancho + 14, y1 = p.y + CAJA.alto / 2, x2 = c.x, y2 = c.y + CAJA.alto / 2, m = (x1 + x2) / 2
    return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`
  }
  function tecla(e: KeyboardEvent, f: () => void) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      f()
    }
  }
  function abrirTodo() {
    const s = new Set<string>()
    const r = (n: NodoRama) => {
      const hs = hijos(n)
      if (hs.length) s.add(clave(n))
      hs.forEach(r)
    }
    if (mapa) r(mapa)
    abiertos = s
  }
  const cerrarTodo = () => mapa && (abiertos = new Set([clave(mapa)]))
</script>

{#snippet rama(n: NodoRama, nivel: number)}
  {@const hechas = aprendidas(n)}
  {@const abierto = abiertos.has(clave(n))}
  {@const hs = hijos(n)}
  <li>
    <div class="nodo" class:elegido={elegido === n}>
      {#if hs.length}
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
    {#if hs.length && abierto}
      <ul>
        {#each hs as h (clave(h))}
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
  <div class="controles">
    {#if !angosto}
      <div class="segmentado" role="group" aria-label="Cómo ver el mapa">
        <button aria-pressed={vista === 'arbol'} onclick={() => ponerVista('arbol')}>Árbol</button>
        <button aria-pressed={vista === 'lista'} onclick={() => ponerVista('lista')}>Lista</button>
      </div>
    {/if}
    <button class="boton chico" onclick={abrirTodo}>Abrir todo</button>
    <button class="boton chico" onclick={cerrarTodo}>Cerrar todo</button>
    <label class="suave casilla"><input type="checkbox" checked={juntar} onchange={(e) => ponerJuntar(e.currentTarget.checked)} /> Juntar ramas chicas</label>
  </div>
  {#if angosto}<p class="suave nota">En pantallas angostas el mapa se ve como lista.</p>{/if}
  <div class="mapa">
    <div class="lienzo" bind:clientWidth={anchoMapa}>
      {#if dibujo}
        <div class="desplazable">
          <svg width={dibujo.ancho} height={dibujo.alto} role="tree" aria-label="Árbol del curso">
            {#each dibujo.cajas as c (clave(c.n))}
              {#if c.padre}<path class="rama" d={curva(c)} stroke-width={grosor(c.n).toFixed(1)} />{/if}
            {/each}
            {#each dibujo.cajas as c (clave(c.n))}
              {@const n = c.n}
              {@const hechas = aprendidas(n)}
              {@const hs = hijos(n)}
              {@const abierto = abiertos.has(clave(n))}
              <g class="caja" class:elegida={elegido === n} class:descrita={!!n.variante} class:otras={n.otras}
                role="treeitem" aria-selected={elegido === n} tabindex="0"
                onclick={() => { elegido = n; if (hs.length && !abierto) alternar(n) }}
                onkeydown={(e) => tecla(e, () => (elegido = n))}>
                <title>{n.nombre} · {todasLasJugadas(n)}</title>
                <rect x={c.x} y={c.y} width={CAJA.ancho} height={CAJA.alto} rx="10" />
                <text class="nombre" x={c.x + 10} y={c.y + 18}>{recortar(n.nombre, 28)}</text>
                <text class="jugadas" x={c.x + 10} y={c.y + 34}>{recortar(n === mapa ? todasLasJugadas(n) : jugadasNuevas(n), 22)}</text>
                <rect class="pista" x={c.x + CAJA.ancho - 58} y={c.y + 29} width="48" height="5" rx="2.5" />
                <rect class="barra" x={c.x + CAJA.ancho - 58} y={c.y + 29} width={n.lineas.length ? (48 * hechas) / n.lineas.length : 0} height="5" rx="2.5" />
              </g>
              {#if hs.length}
                <g class="boli" role="button" tabindex="0" aria-label={abierto ? 'Cerrar rama' : 'Abrir rama'} aria-expanded={abierto}
                  onclick={() => alternar(n)} onkeydown={(e) => tecla(e, () => alternar(n))}
                  transform="translate({c.x + CAJA.ancho + 14},{c.y + CAJA.alto / 2})">
                  <circle r="11" />
                  <text>{abierto ? '−' : '+'}</text>
                </g>
              {/if}
            {/each}
          </svg>
        </div>
      {:else}
        <ul class="arbol">
          {@render rama(mapa, 0)}
        </ul>
      {/if}
    </div>
    {#if elegido}
      {@const l = elegido.otras ? undefined : leccionDe(elegido)}
      {@const hechas = aprendidas(elegido)}
      <aside class="detalle">
        <h4>{elegido.nombre}</h4>
        <p class="suave">{todasLasJugadas(elegido)}</p>
        <div class="tablerito" class:oculto={elegido.otras}><Tablero fen={fenDe(elegido)} orientacion={color} ultimaJugada={elegido.ucis.at(-1)} /></div>
        {#if elegido.otras}
          <p>Respuestas poco jugadas del rival, con una o dos líneas cada una: {elegido.hijos.map((h) => h.nombre).join(' · ')}.</p>
        {:else if elegido.variante}
          <p>{elegido.variante.texto}</p>
        {:else if notaDe(elegido)}
          <p>{notaDe(elegido)}</p>
        {/if}
        <p class="suave">{elegido.lineas.length} línea{elegido.lineas.length === 1 ? '' : 's'} en el curso · {hechas} aprendida{hechas === 1 ? '' : 's'}</p>
        <div class="fila">
          {#if l && !elegido.otras}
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
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-bottom: 10px;
  }
  .segmentado {
    display: inline-flex;
    border: 1px solid var(--borde);
    border-radius: var(--radio);
    overflow: hidden;
  }
  .segmentado button {
    min-height: 36px;
    padding: 0 14px;
    border: none;
    background: var(--superficie);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .segmentado button[aria-pressed='true'] {
    background: var(--acento);
    color: var(--acento-texto);
    font-weight: 600;
  }
  .casilla {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
  .nota {
    margin: 0 0 8px;
  }
  /* El árbol nunca ensancha la página: se desplaza dentro de su caja. */
  .lienzo {
    min-width: 0;
  }
  .desplazable {
    overflow: auto;
    max-width: 100%;
    max-height: 70vh;
    border: 1px solid var(--borde);
    border-radius: var(--radio);
    background: var(--superficie);
    overscroll-behavior: contain;
  }
  svg {
    display: block;
    font-family: inherit;
  }
  .rama {
    fill: none;
    stroke: var(--marino);
    opacity: 0.3;
  }
  .caja {
    cursor: pointer;
    outline: none;
  }
  .caja rect:first-of-type {
    fill: var(--superficie);
    stroke: var(--borde);
    stroke-width: 1.2;
  }
  .caja.descrita rect:first-of-type {
    fill: var(--celeste-claro);
    stroke: var(--acento);
  }
  .caja.otras rect:first-of-type {
    stroke-dasharray: 4 3;
  }
  .caja.elegida rect:first-of-type,
  .caja:focus-visible rect:first-of-type {
    stroke: var(--acento);
    stroke-width: 3;
  }
  .caja .nombre {
    fill: var(--texto);
    font-weight: 600;
    font-size: 13px;
  }
  .caja .jugadas {
    fill: var(--texto-suave);
    font-size: 12px;
  }
  .caja .pista {
    fill: var(--borde);
    stroke: none;
  }
  .caja .barra {
    fill: var(--acento);
    stroke: none;
  }
  .boli {
    cursor: pointer;
    outline: none;
  }
  .boli circle {
    fill: var(--superficie);
    stroke: var(--acento);
    stroke-width: 1.5;
  }
  .boli:focus-visible circle {
    stroke-width: 3;
  }
  .boli text {
    fill: var(--acento);
    font-size: 14px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: central;
  }
  .oculto {
    display: none;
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
