import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { resolveReference } from '../../shared/world.ts'
const shots = [
  {
    id: 'receptor',
    from: 0,
    to: 4,
    seconds: 4,
    subject: 'glp1r',
    mechanism: 'receptor_activation',
    claim: 'c_receptor_signaling',
    event: 'receptor_event',
  },
  {
    id: 'relay',
    from: 4,
    to: 8,
    seconds: 4,
    subject: 'camp',
    mechanism: 'camp_signaling',
    claim: 'c_receptor_signaling',
    event: 'camp_event',
  },
  {
    id: 'response',
    from: 8,
    to: 12,
    seconds: 4,
    subject: 'insulin',
    mechanism: 'insulin_amplification',
    claim: 'c_glucose_dependence',
    event: 'secretion_event',
  },
]
export function selectSignal(bundle) {
  const { world, signal_cases } = bundle
  if (world.id !== 'glp1') throw Error('Expected GLP-1 world')
  const cases = ['elevated', 'unspecified'].map((glucose) => {
    const selected = signal_cases?.find(
      (c) => c.glucose === glucose && c.exposure === 'available' && c.receptor === 'available',
    )
    if (!selected || shots.some((s) => !selected.descriptions[s.event]))
      throw Error('Incomplete glucose case ' + glucose)
    return selected
  })
  return {
    revision: world.revision,
    cases,
    shots: shots.map((s) => ({ ...s, ...resolveReference(bundle, s) })),
  }
}
export async function buildRehearsal({ name, title, entry }) {
  const read = (file) => readFileSync(file, 'utf8')
  const data = selectSignal(JSON.parse(read('../../web/public/worlds/glp1.json')))
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    target: 'es2021',
    define: { SIGNAL: JSON.stringify(data) },
  })
  const html = read('studio/rehearsal/page.html')
    .replace('<!--TITLE-->', title)
    .replace('/*APP*/', () => result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
  const dir = '../../.artifacts/journeys'
  mkdirSync(dir, { recursive: true })
  writeFileSync(dir + '/' + name + '.html', html)
}
