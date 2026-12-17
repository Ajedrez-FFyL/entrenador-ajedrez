<script lang="ts">
  import { FEN_INICIAL, lineaSan } from '../../lib/ajedrez/posicion.ts'
  import type { Explicacion } from '../../lib/aperturas/explicaciones.ts'
  import type { Color } from '../../lib/datos/tipos.ts'
  import { cargarPartidasLibros, type PartidaLibro } from '../../lib/partidas-libros/partidas-libros.ts'
  import { cargarPartidasModelo, type PartidaModelo } from '../../lib/partidas-libros/partidas-modelo.ts'
  import BotonJugarDesdeAca from '../../lib/ui/BotonJugarDesdeAca.svelte'
  import Tablero from '../../lib/ui/Tablero.svelte'
  import VisorLinea from '../../lib/ui/VisorLinea.svelte'

  interface Props {
    explicacion: Explicacion
    /** Color con el que se estudia el curso: primero las partidas que ganó ese bando. */
    color: Color
  }
  let { explicacion, color }: Props = $props()

  interface Item { modelo: PartidaModelo; partida: PartidaLibro }
  let items = $state.raw<Item[]>()
  let elegida = $state.raw<Item>()
  let vista = $state<{ fen: string; ultima?: string }>({ fen: FEN_INICIAL })

  $effect(() => {
    const id = explicacion.id
    const gana = color === 'white' ? '1-0' : '0-1'
    Promise.all([cargarPartidasModelo(), cargarPartidasLibros()]).then(([modelos, partidas]) => {
      const porId = new Map(partidas.map((p) => [p.id, p]))
      const lista = (modelos[id] ?? []).flatMap((m) => {
        const p = porId.get(m.id)
        return p ? [{ modelo: m, partida: p }] : []
      })
      // Orden estable: primero las que ganó el bando del curso, después el resto, cada grupo como vino.
      items = [...lista.filter((x) => x.partida.resultado === gana), ...lista.filter((x) => x.partida.resultado !== gana)]
      elegida = undefined
    })
  })

  const titulo = (p: PartidaLibro) => `${p.blancas} – ${p.negras}${p.resultado ? ` (${p.resultado.replace('1/2-1/2', '½-½')})` : ''}`
  const datos = (p: PartidaLibro) => [p.lugar, p.anio].filter(Boolean).join(', ')
  /** «hasta 12.Ae3»: última jugada de teoría del curso que sigue la partida. */
  function hasta(x: Item): string {
    const n = x.modelo.sale
    const san = lineaSan(FEN_INICIAL, x.partida.jugadas.slice(0, n)).at(-1) ?? ''
    return `${Math.ceil(n / 2)}.${n % 2 ? '' : '..'} ${san}`
  }
</script>

{#if !items}
  <p class="suave">Buscando partidas…</p>
{:else if !items.length}
  <p class="suave">
    Todavía no hay partidas modelo para este curso: ninguna de las partidas de libros de la biblioteca sigue esta apertura
    lo suficiente.
  </p>
{:else if elegida}
  <button class="boton enlace" onclick={() => (elegida = undefined)}>← Volver a las partidas modelo</button>
  <h3 class="subtitulo">{titulo(elegida.partida)}</h3>
  <p class="suave">
    {datos(elegida.partida)}{datos(elegida.partida) ? ' · ' : ''}Del libro: <cite>{elegida.partida.fuente.titulo}</cite>{elegida.partida.fuente.capitulo ? `, ${elegida.partida.fuente.capitulo}` : ''}
  </p>
  <p class="suave">El visor arranca donde la partida deja la teoría del curso; con ◀ podés volver al principio.</p>
  <Tablero fen={vista.fen} orientacion={color} ultimaJugada={vista.ultima} />
  <div class="fila"><BotonJugarDesdeAca fen={vista.fen} /></div>
  {#key elegida.partida.id}
    <VisorLinea
      linea={{ titulo: 'Jugadas', fen: FEN_INICIAL, ucis: elegida.partida.jugadas }}
      comentarios={elegida.partida.comentarios}
      autoReproducir={false}
      inicio={elegida.modelo.sale}
      alMover={(f, u) => (vista = { fen: f, ultima: u })}
    />
  {/key}
{:else}
  <p class="suave">
    Partidas de maestros tomadas de los libros de tu biblioteca que siguen la teoría de este curso. Sirven para ver qué
    pasa después de la apertura: los planes y las estructuras en una partida real. Primero van las que ganó el bando con
    el que estudiás el curso.
  </p>
  <ol class="modelos">
    {#each items as x (x.partida.id)}
      <li>
        <span>
          <b>{titulo(x.partida)}</b>{#if datos(x.partida)} <span class="suave">· {datos(x.partida)}</span>{/if}
          <br /><span class="suave">Sigue el curso hasta {hasta(x)} · {x.partida.fuente.titulo}</span>
        </span>
        <button class="boton" onclick={() => (elegida = x)}>Ver partida</button>
      </li>
    {/each}
  </ol>
{/if}

<style>
  .modelos {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .modelos li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    border: 1px solid var(--borde);
    border-radius: var(--radio);
    padding: 8px 12px;
    background: var(--superficie);
  }
  .fila {
    margin: 8px 0;
  }
</style>
