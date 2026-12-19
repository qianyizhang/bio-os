import type { WorldBundle } from '../../../web/src/generated/world.d.ts'

type Reference = { subject: string; mechanism: string; claim: string }

// Resolve only what the shot cites. Never ship the entire explorer in a film.
export function resolveReference(bundle: WorldBundle, ref: Reference) {
  const entity = find(bundle.entities, ref.subject)
  const mechanism = find(bundle.mechanisms, ref.mechanism)
  const entry = claimWithSources(bundle, ref.claim)
  if (
    ![...mechanism.input_ids, ...mechanism.output_ids].includes(entity.id) ||
    !mechanism.claim_ids.includes(entry.claim.id)
  )
    throw Error('Unrelated records for ' + ref.mechanism)
  return { entity, mechanism, ...entry }
}

function find<T extends { id: string }>(items: T[], id: string) {
  const item = items.find((item) => item.id === id)
  if (!item) throw Error('Missing world record ' + id)
  return item
}

export function claimWithSources(bundle: WorldBundle, id: string) {
  const claim = find(bundle.claims, id)
  const sources = claim.evidence.map(({ source_id, locator }) => {
    const { title, url } = find(bundle.sources, source_id)
    if (!/^https?:$/.test(new URL(url).protocol)) throw Error('Invalid source URL ' + source_id)
    return { title, url, locator }
  })
  if (!sources.length) throw Error('Missing evidence for ' + claim.id)
  return { claim, sources }
}

// Exposure and receptor availability stay fixed while the glucose input changes.
export function signalCases(bundle: WorldBundle) {
  const { world, signal_cases } = bundle
  if (world.id !== 'glp1') throw Error('Expected GLP-1 world')
  const cases = ['elevated', 'unspecified'].map((glucose) => {
    const selected = signal_cases?.find(
      (c) => c.glucose === glucose && c.exposure === 'available' && c.receptor === 'available',
    )
    if (
      !selected ||
      ['receptor_event', 'camp_event', 'secretion_event'].some((event) => !selected.descriptions[event])
    )
      throw Error('Incomplete glucose case ' + glucose)
    return selected
  })
  return cases
}
