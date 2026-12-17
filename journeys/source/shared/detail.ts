// Each encounter has a main subject, one visible layer of structure, and
// a deeper question available on pause. Assets may be shared across films.
const levels = {
  body: { context: 'Torso', feature: 'Chambers and vessels', inspect: 'Valve leaflets' },
  marrow: { context: 'Femur', feature: 'Struts and red marrow', inspect: 'Precursor membrane' },
  cell: {
    context: 'Developing cell',
    feature: 'Nucleus and organelles',
    inspect: 'Chromatin and pores',
  },
  helix: { context: 'DNA', feature: 'Base pairs', inspect: 'Template and coding strands' },
  reader: { context: 'Ribosome', feature: 'Subunits and transfer RNA', inspect: 'Codon pairing' },
  protein: { context: 'Hemoglobin', feature: 'Four folded subunits', inspect: 'Heme and iron' },
} as const
type Subject = keyof typeof levels
export function detailLevel(projectedPixels: number, inspected: boolean) {
  return inspected || projectedPixels >= 240
    ? 'close'
    : projectedPixels >= 44
      ? 'teaching'
      : 'context'
}
export function nameOfLevel(subject: Subject, level: ReturnType<typeof detailLevel>) {
  const v = levels[subject]
  return level === 'close' ? v.inspect : level === 'teaching' ? v.feature : v.context
}
