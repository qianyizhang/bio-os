import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dir = resolve(root, '../../.artifacts/journeys/inputs')

// Count only inputs that survived tree shaking. This is intentionally a file
// dependency, not proof that a particular object is visible in a shot.
export function record(id, metafile, extra = []) {
  const files = new Set(extra.map((f) => relative(root, resolve(f))))
  for (const output of Object.values(metafile.outputs))
    for (const [name, file] of Object.entries(output.inputs))
      if (file.bytesInOutput && !name.startsWith('<')) files.add(relative(root, resolve(name)))
  // The reduced crystal reader is a film-specific derivative. Follow its
  // inputs only in bundles where the reduced file survived tree shaking.
  const crystal = '../../collections/what-is-life/crystal/'
  if (files.has(crystal + 'reader.json')) {
    files.add(crystal + 'pack-reader.mjs')
    files.add('assets/prepared/models.json')
  }
  mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, id + '.json'), JSON.stringify([...files].sort()))
}

export function affected(paths, ids) {
  if (!paths.length) throw Error('Supply at least one file relative to journeys/source')
  const inputs = paths.map((p) => relative(root, resolve(root, p)))
  const matches = []
  for (const id of ids) {
    const files = JSON.parse(readFileSync(resolve(dir, id + '.json'), 'utf8'))
    if (inputs.some((file) => files.includes(file))) matches.push(id)
  }
  return matches
}
