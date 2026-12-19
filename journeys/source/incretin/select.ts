// Build only. Pull the claims used on screen and keep the teaching outputs
// intact. No world bundle, equations or solver are loaded in the browser.
import type { WorldBundle } from '../../../web/src/generated/world.d.ts'
import { claimWithSources, resolveReference, signalCases } from '../shared/world.ts'

export function selectIncretin(bundle: WorldBundle) {
  const cases = signalCases(bundle)
  if (
    cases.some((c) => !c.camp_supported || !c.receptor_supported) ||
    cases[0].secretion !== 'potentiation_supported' ||
    cases[1].secretion !== 'not_predicted'
  )
    throw Error('Revisit the two glucose interpretations before rendering this story')

  const native = bundle.scenarios.find((s) => s.id === 'native')
  const injection = bundle.scenarios.find((s) => s.id === 'injection')
  const oral = bundle.scenarios.find((s) => s.id === 'oral')
  const tail = injection?.persistence
  if (
    native?.agent_id !== 'native_glp1' ||
    injection?.agent_id !== 'semaglutide' ||
    oral?.agent_id !== injection.agent_id ||
    oral.route !== 'oral' ||
    injection.route !== 'subcutaneous' ||
    !tail ||
    tail.kind !== 'toy_numeric' ||
    !tail.claim_ids.includes('c_half_life') ||
    tail.time_unit !== 'day' ||
    tail.unit !== 'fraction' ||
    tail.half_life_days !== 7 ||
    JSON.stringify(tail.points) !== JSON.stringify(oral.persistence?.points)
  )
    throw Error('Check the two semaglutide formulations and their post-entry example')
  const points = [0, 7, 14, 21, 28].map((day) => {
    const sample = tail.points.find((p) => p.day === day)
    if (!sample || !(sample.fraction > 0 && sample.fraction <= 1))
      throw Error('Missing persistence value on day ' + day)
    return sample
  })
  const records = [
    ['native_glp1', 'native_release', 'c_native_release'],
    ['dpp4', 'native_inactivation', 'c_native_inactivation'],
    ['glp1r', 'receptor_activation', 'c_receptor_signaling'],
    ['camp', 'camp_signaling', 'c_receptor_signaling'],
    ['insulin', 'insulin_amplification', 'c_glucose_dependence'],
    ['semaglutide', 'receptor_activation', 'c_semaglutide_identity'],
    ['subcutaneous_space', 'injection_absorption', 'c_sc_absorption'],
    ['oral_semaglutide_snac', 'oral_absorption', 'c_oral_absorption'],
    ['stomach', 'indirect_effects', 'c_downstream_outcomes'],
    ['human', 'indirect_effects', 'c_appetite_observation'],
  ].map(([subject, mechanism, claim]) => {
    const ref = resolveReference(bundle, { subject, mechanism, claim })
    return [
      subject,
      { label: ref.entity.label, statement: ref.claim.statement, sources: ref.sources },
    ] as const
  })
  const half = claimWithSources(bundle, 'c_half_life')
  return {
    cases,
    points,
    boundaries: tail.boundaries,
    halfLife: { statement: half.claim.statement, sources: half.sources },
    records: Object.fromEntries(records),
  }
}
