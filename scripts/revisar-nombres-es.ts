/**
 * Lista la traducción al español de todos los nombres del catálogo de aperturas y marca con ✗ los que
 * todavía tienen palabras en inglés. Para revisar la traducción después de tocar `src/lib/aperturas/nombres-es.ts`.
 *
 * Uso: node scripts/revisar-nombres-es.ts [archivo de salida]  (por defecto, solo el resumen y los ✗)
 */
import fs from 'node:fs'
import { familiaEnEspanol, varianteEnEspanol } from '../src/lib/aperturas/nombres-es.ts'

const INGLES = /\b(Variation|Attack|Gambit|Defense|Line|System|Opening|Game|Accepted|Declined|Main|Knights?|Bishop|Queen|King|Pawns?|Exchange|the|of|with|and|Old|New|Countergambit|Counterattack|Deferred|Modern|Classical|Closed|Open|Advance|Wing|Center|Trap|Formation|Reversed|Delayed|Check|Order|Hunt|Walk|Retreat|Sacrifice|Double|Quiet)\b|'s\b/
const datos = JSON.parse(fs.readFileSync('public/datos/aperturas.json', 'utf8')) as { nombre: string }[]
const filas = datos.map(({ nombre }) => {
  const [f, v] = nombre.split(/:\s*/, 2)
  const es = v ? `${familiaEnEspanol(f)}: ${varianteEnEspanol(v)}` : familiaEnEspanol(f)
  return { nombre, es, mal: INGLES.test(es) }
})
const mal = filas.filter((x) => x.mal)
console.log(`${filas.length} nombres; ${mal.length} con palabras en inglés`)
for (const x of mal) console.log(`✗ ${x.nombre}  →  ${x.es}`)
if (process.argv[2]) fs.writeFileSync(process.argv[2], filas.map((x) => `${x.mal ? '✗' : ' '} ${x.nombre}  →  ${x.es}`).join('\n') + '\n')
