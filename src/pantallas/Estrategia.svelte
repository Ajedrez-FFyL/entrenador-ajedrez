<script lang="ts">
  import { aEspanol, lineaConNumeros, posDesdeFen, sanDeUci } from '../lib/ajedrez/posicion.ts'
  import { hashEstrategia, idEstrategiaDeResto } from '../lib/enlaces.ts'
  import type { OpcionPlan, PosicionEstrategia, TemaDesarrollado, TemarioEstrategia } from '../lib/estrategia/tipos.ts'
  import temarioJson from '../contenido/estrategia/temario.json'
  import BotonCopiarLink from '../lib/ui/BotonCopiarLink.svelte'
  import BotonJugarDesdeAca from '../lib/ui/BotonJugarDesdeAca.svelte'
  import { avisar } from '../lib/ui/avisos.svelte.ts'
  import Tablero from '../lib/ui/Tablero.svelte'

  const temario = temarioJson as TemarioEstrategia
  // Un archivo por tema desarrollado (`src/contenido/estrategia/<id>.json`), salvo el temario.
  const archivos = import.meta.glob<TemaDesarrollado>('../contenido/estrategia/*.json', { eager: true, import: 'default' })
  const desarrollados = new Map<string, TemaDesarrollado>()
  for (const [ruta, tema] of Object.entries(archivos)) if (!ruta.endsWith('/temario.json')) desarrollados.set(tema.id, tema)

  let { resto = [] }: { resto?: string[] } = $props()
  const idPedido = $derived(idEstrategiaDeResto(resto))
  const tema = $derived(idPedido ? desarrollados.get(idPedido) : undefined)
  const temaTemario = $derived(idPedido ? temario.temas.find((t) => t.id === idPedido) : undefined)

  $effect(() => {
    if (idPedido && !tema) avisar(temaTemario ? 'Ese tema todavía no está desarrollado' : 'No encontré ese tema')
  })

  // Estado por posición: opción elegida y si se mira la explicación sin responder.
  let elegidas = $state<Record<string, string>>({})
  let reveladas = $state<Record<string, boolean>>({})

  /** Orden fijo pero no obvio de las opciones (la correcta no siempre primera). */
  function ordenadas(p: PosicionEstrategia): OpcionPlan[] {
    const h = (o: OpcionPlan) => [...p.id + o.jugada].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
    return [...p.ejercicio.opciones].sort((a, b) => h(a) - h(b))
  }

  const san = (p: PosicionEstrategia, uci: string) => sanDeUci(posDesdeFen(p.fen), uci)
  const resuelta = (p: PosicionEstrategia) => elegidas[p.id] !== undefined || reveladas[p.id]
  const flechas = (p: PosicionEstrategia) => (resuelta(p) ? [{ de: p.clave.slice(0, 2), a: p.clave.slice(2, 4), color: 'green' as const }] : [])
</script>

<h1>Estrategia</h1>

{#if tema}
  <div class="barra-tema">
    <button class="boton enlace" onclick={() => (location.hash = '#/estrategia')}>← Temas</button>
    <BotonCopiarLink hash={hashEstrategia(tema.id)} />
  </div>

  <section class="tarjeta">
    <h2>{tema.titulo}</h2>
    {#each tema.intro as parrafo (parrafo)}<p>{parrafo}</p>{/each}
    <h3>Ideas para llevarse</h3>
    <ul>{#each tema.ideas as idea (idea)}<li>{idea}</li>{/each}</ul>
    <p class="suave">
      Las posiciones salen de libros de la biblioteca y las explicaciones están escritas con palabras propias. Cada jugada y cada
      variante se verificó con Stockfish a profundidad 20 o más. Explicación generada, puede contener errores.
    </p>
  </section>

  {#each tema.posiciones as p, n (p.id)}
    {@const orientacion = p.juegan}
    <section class="tarjeta posicion" aria-labelledby={`t-${p.id}`}>
      <h2 id={`t-${p.id}`}>{n + 1}. {p.titulo}</h2>
      <p class="suave">{p.partida}</p>
      <div class="cuerpo">
        <div class="tablero-caja">
          <Tablero fen={p.fen} {orientacion} flechas={flechas(p)} />
        </div>
        <div class="texto">
          <p><b>Juegan {p.juegan === 'white' ? 'las blancas' : 'las negras'}.</b> {p.ejercicio.pregunta}</p>
          <ul class="opciones">
            {#each ordenadas(p) as o (o.jugada)}
              {@const elegida = elegidas[p.id] === o.jugada}
              <li class:elegida class:correcta={resuelta(p) && o.correcta}>
                <button class="boton opcion" onclick={() => (elegidas[p.id] ??= o.jugada)}>
                  {o.texto} <span class="suave">({aEspanol(san(p, o.jugada))})</span>
                </button>
                {#if elegidas[p.id] !== undefined || reveladas[p.id]}
                  <p class="explicacion">
                    <b>{o.correcta ? 'Es el plan.' : 'No.'}</b>
                    {o.explicacion}
                    {#if !o.correcta && p.verificacion?.opciones[o.jugada]}
                      {@const r = p.verificacion.opciones[o.jugada]}
                      <span class="suave">
                        Stockfish: {r.eval} para quien la juega. Sigue {lineaConNumeros(p.fen, [o.jugada, ...r.linea])}.
                      </span>
                    {/if}
                  </p>
                {/if}
              </li>
            {/each}
          </ul>
          {#if !resuelta(p)}
            <button class="boton enlace" onclick={() => (reveladas[p.id] = true)}>Ver la explicación sin responder</button>
          {:else}
            <div class="idea">
              <h3>La idea</h3>
              <p>{p.idea}</p>
              <p><b>Plan clave:</b> {p.planClave}</p>
              <p class="suave">Una continuación sana: {lineaConNumeros(p.fen, p.continuacion)}</p>
              <p class="suave">
                Fuente: <cite>{p.fuente.titulo}</cite>, {p.fuente.capitulo}.
              </p>
              <BotonJugarDesdeAca fen={p.fen} />
            </div>
          {/if}
        </div>
      </div>
    </section>
  {/each}
{:else}
  <p class="descripcion">
    Temas de estrategia posicional armados con los libros de la biblioteca. Cada tema desarrollado tiene posiciones reales con
    la idea, la jugada clave y una pregunta «¿cuál es el plan?».
  </p>
  <section class="tarjeta">
    <ul class="lista">
      {#each temario.temas as t (t.id)}
        {@const dev = desarrollados.get(t.id)}
        <li>
          {#if dev}
            <button class="tema" onclick={() => (location.hash = hashEstrategia(t.id))}>
              <b>{t.titulo}</b>
              <span class="suave">{t.resumen}</span>
              <span class="suave">{dev.posiciones.length} posiciones</span>
            </button>
          {:else}
            <div class="tema prox">
              <b>{t.titulo} <span class="etiqueta">Próximamente</span></b>
              <span class="suave">{t.resumen}</span>
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .barra-tema { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .lista { list-style: none; margin: 0; padding: 0; }
  .lista li { padding: 10px 0; border-bottom: 1px solid var(--borde); }
  .tema { width: 100%; text-align: left; border: none; background: none; color: var(--texto); display: flex; flex-direction: column; gap: 2px; padding: 0; }
  .prox { opacity: 0.75; }
  .cuerpo { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 900px) { .cuerpo { grid-template-columns: minmax(0, 420px) minmax(0, 1fr); } }
  .tablero-caja { width: 100%; max-width: 480px; margin: 0 auto; }
  .opciones { list-style: none; padding: 0; margin: 0 0 8px; display: flex; flex-direction: column; gap: 8px; }
  .opcion { width: 100%; text-align: left; }
  .opciones li.elegida .opcion { border-color: var(--acento); }
  .opciones li.correcta .opcion { border-color: #3f9b4b; }
  .explicacion { margin: 4px 2px 0; font-size: 0.92rem; }
  .idea { border-top: 1px solid var(--borde); padding-top: 8px; }
  h3 { font-size: 0.95rem; margin: 4px 0 0; }
</style>
