<script lang="ts">
  import { lineaConNumeros } from '../../lib/ajedrez/posicion.ts'
  import { fensDeLinea } from '../../lib/aperturas/arbol.ts'
  import type { Explicacion } from '../../lib/aperturas/explicaciones.ts'
  import type { Color } from '../../lib/datos/tipos.ts'
  import BotonReportarError from '../../lib/ui/BotonReportarError.svelte'

  interface Props {
    explicacion: Explicacion
    /** Color con el que se estudia el curso: sus planes se muestran primero. */
    color: Color
  }
  let { explicacion, color }: Props = $props()

  const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  /** FEN de la posición de la raíz: es la que se manda al reportar un error de un texto general. */
  const fenRaiz = $derived(fensDeLinea(explicacion.raiz.split(' ')).at(-1) ?? INICIAL)

  const parrafos = $derived((explicacion.organizacion ?? '').split(/\n\s*\n/).filter((p) => p.trim()))
  const planes = $derived(
    color === 'white'
      ? [
          { titulo: 'Planes de las blancas', lista: explicacion.planesBlancas },
          { titulo: 'Planes de las negras', lista: explicacion.planesNegras },
        ]
      : [
          { titulo: 'Planes de las negras', lista: explicacion.planesNegras },
          { titulo: 'Planes de las blancas', lista: explicacion.planesBlancas },
        ],
  )
</script>

<section class="sobre">
  <div class="bloque">
    <p>{explicacion.resumen}</p>
    <BotonReportarError curso={explicacion.nombre} campo="Resumen" texto={explicacion.resumen} fen={fenRaiz} />
  </div>

  {#if parrafos.length}
    <div class="bloque">
      <h3>Cómo se organiza</h3>
      {#each parrafos as p (p)}<p>{p}</p>{/each}
      <BotonReportarError curso={explicacion.nombre} campo="Cómo se organiza" texto={explicacion.organizacion ?? ''} fen={fenRaiz} />
    </div>
  {/if}

  {#if explicacion.caracterVariantes?.length}
    <div class="bloque">
      <h3>Las variantes principales</h3>
      <ul class="variantes">
        {#each explicacion.caracterVariantes as v (v.jugadas)}
          {@const ucis = v.jugadas.split(' ')}
          <li>
            <b>{v.nombre}</b> <span class="suave">· {lineaConNumeros(INICIAL, ucis)}</span>
            <p>{v.texto}</p>
            <BotonReportarError curso={explicacion.nombre} campo={`Variante: ${v.nombre}`} texto={v.texto} fen={fensDeLinea(ucis).at(-1) ?? INICIAL} />
          </li>
        {/each}
      </ul>
    </div>
  {/if}

  {#each planes as g (g.titulo)}
    {#if g.lista.length}
      <div class="bloque">
        <h3>{g.titulo}</h3>
        <ul>{#each g.lista as p (p)}<li>{p}</li>{/each}</ul>
        <BotonReportarError curso={explicacion.nombre} campo={g.titulo} texto={g.lista.join(' ')} fen={fenRaiz} />
      </div>
    {/if}
  {/each}

  {#if explicacion.estructura}
    <div class="bloque">
      <h3>Estructura de peones</h3>
      <p>{explicacion.estructura}</p>
      <BotonReportarError curso={explicacion.nombre} campo="Estructura de peones" texto={explicacion.estructura} fen={fenRaiz} />
    </div>
  {/if}

  {#if explicacion.rupturas.length}
    <div class="bloque">
      <h3>Rupturas</h3>
      <ul>{#each explicacion.rupturas as p (p)}<li>{p}</li>{/each}</ul>
      <BotonReportarError curso={explicacion.nombre} campo="Rupturas" texto={explicacion.rupturas.join(' ')} fen={fenRaiz} />
    </div>
  {/if}

  {#if explicacion.piezas.length}
    <div class="bloque">
      <h3>Ubicación de las piezas</h3>
      <ul>{#each explicacion.piezas as p (p)}<li>{p}</li>{/each}</ul>
      <BotonReportarError curso={explicacion.nombre} campo="Ubicación de las piezas" texto={explicacion.piezas.join(' ')} fen={fenRaiz} />
    </div>
  {/if}

  {#if explicacion.trampas.length}
    <div class="bloque">
      <h3>Trampas</h3>
      <ul>
        {#each explicacion.trampas as t (t.jugadas)}
          <li>
            {t.texto}
            <span class="suave">({lineaConNumeros(INICIAL, t.jugadas.split(' '))})</span>
          </li>
        {/each}
      </ul>
      <BotonReportarError curso={explicacion.nombre} campo="Trampas" texto={explicacion.trampas.map((t) => t.texto).join(' ')} fen={fenRaiz} />
    </div>
  {/if}

  {#if explicacion.historia}
    <div class="bloque">
      <h3>Historia</h3>
      <p>{explicacion.historia}</p>
      <BotonReportarError curso={explicacion.nombre} campo="Historia" texto={explicacion.historia} fen={fenRaiz} />
    </div>
  {/if}

  <div class="bloque">
    <h3>Fuentes</h3>
    <ul>
      {#each explicacion.fuentes as f (f.titulo + (f.capitulo ?? ''))}
        <li>
          {#if f.url}<a href={f.url} target="_blank" rel="noopener">{f.titulo}</a>{:else}<cite>{f.titulo}</cite>{/if}{f.capitulo ? `, ${f.capitulo}` : ''}{f.licencia ? ` (${f.licencia})` : ''}
        </li>
      {/each}
    </ul>
    <p class="suave">Explicación generada, puede contener errores. Las jugadas están verificadas con Stockfish.</p>
  </div>
</section>

<style>
  .sobre {
    display: grid;
    gap: 14px;
  }
  .bloque h3 {
    font-size: 1rem;
    margin: 0 0 6px;
  }
  .bloque p {
    margin: 0 0 8px;
  }
  .bloque ul {
    margin: 0 0 6px;
    padding-left: 20px;
    display: grid;
    gap: 4px;
  }
  .variantes {
    list-style: none;
    padding: 0;
    gap: 10px;
  }
  .variantes li {
    border: 1px solid var(--borde);
    border-radius: var(--radio);
    background: var(--superficie);
    padding: 8px 10px;
  }
  .variantes p {
    margin: 4px 0;
  }
</style>
