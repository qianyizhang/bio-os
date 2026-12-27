// Check the working set before building a renderer. The upstream handoff
// compares this lock and each payload with the exact AssetKit exports.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const lock = 'journeys/source/assets/med-assets.lock.json'
const prepared = 'journeys/source/assets/prepared/'
const recipe =
  /^(?:scripts|journeys\/source\/(?:rbc|assets)|collections\/what-is-life\/crystal)\/[a-zA-Z0-9_-]+\.(?:py|mjs)$/

export function verifyModels(repo = root) {
  const base = realpathSync(repo)
  function local(file) {
    const path = resolve(base, file)
    if (realpathSync(path) !== path) throw Error('Linked model input: ' + file)
    return path
  }
  const { schemaVersion, inputs } = JSON.parse(readFileSync(local(lock)))
  if (schemaVersion !== 1 || !Array.isArray(inputs) || !inputs.length)
    throw Error('Missing shared model pins')
  const expected = new Set(readdirSync(local(prepared)).filter((name) => name !== '.DS_Store'))
  const uses = new Set(),
    copies = new Set()
  const validPin = (pin) =>
    Number.isSafeInteger(pin?.bytes) &&
    pin.bytes > 0 &&
    typeof pin.sha256 === 'string' &&
    /^[a-f0-9]{64}$/.test(pin.sha256)
  for (const input of inputs) {
    const { ref, stage, target, unpacked } = input
    if (
      typeof target !== 'string' ||
      ![ref?.asset, ref?.revision, ref?.export].every((s) => typeof s === 'string' && s.trim()) ||
      !validPin(input) ||
      (unpacked !== undefined &&
        (stage !== 'display' || !target.endsWith('.json') || !validPin(unpacked)))
    )
      throw Error('Invalid shared model binding: ' + target)
    const key = ref.asset + '@' + ref.revision + ':' + ref.export
    const use = target + '#' + key
    if (uses.has(use)) throw Error('Invalid duplicate binding: ' + use)
    uses.add(use)
    if (stage === 'recipe') {
      if (!recipe.test(target) || !statSync(local(target)).isFile())
        throw Error('Invalid preparation reader: ' + target)
      continue
    }
    const file = target.slice(prepared.length)
    if (
      stage !== 'display' ||
      !target.startsWith(prepared) ||
      !/^[A-Za-z0-9_-]+\.(?:json|mjs)$/.test(file) ||
      copies.has(file.toLowerCase())
    )
      throw Error('Invalid or duplicate prepared file: ' + target)
    copies.add(file.toLowerCase())
    if (!expected.delete(file)) throw Error('Missing prepared file: ' + file)
    const { bytes, sha256 } = unpacked ?? input
    const data = readFileSync(local(target))
    if (data.length !== bytes || createHash('sha256').update(data).digest('hex') !== sha256)
      throw Error('Changed shared model: ' + target + ' from ' + key)
  }
  if (expected.size) throw Error('Unpinned prepared file: ' + [...expected].join(', '))
  if (!copies.size) throw Error('No prepared models in selection')
  return copies.size
}
