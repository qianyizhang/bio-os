import type { WorldBundle } from '../../../web/src/generated/world.d.ts'

type Reference = { subject: string; mechanism: string; claim: string }

// Resolve only what the shot cites. Never ship the entire explorer in a film.
export function resolveReference(bundle: WorldBundle, ref: Reference) {
  function find<T extends { id: string }>(items: T[], id: string) {
    const item = items.find((item) => item.id === id)
    if (!item) throw Error('Missing world record ' + id)
    return item
  }
  const entity = find(bundle.entities, ref.subject)
  const mechanism = find(bundle.mechanisms, ref.mechanism)
  const claim = find(bundle.claims, ref.claim)
  if (
    ![...mechanism.input_ids, ...mechanism.output_ids].includes(entity.id) ||
    !mechanism.claim_ids.includes(claim.id)
  )
    throw Error('Unrelated records for ' + ref.mechanism)
  const sources = claim.evidence.map(({ source_id, locator }) => {
    const { title, url } = find(bundle.sources, source_id)
    if (!/^https?:$/.test(new URL(url).protocol)) throw Error('Invalid source URL ' + source_id)
    return { title, url, locator }
  })
  if (!sources.length) throw Error('Missing evidence for ' + claim.id)
  return { entity, mechanism, claim, sources }
}
