export function counts(t, unequal = false) {
  const separated = t >= 612,
    born = t >= 743
  return {
    scope: born ? 'Per daughter' : separated ? 'One cell · two sets' : 'One cell',
    chromosomes: born ? (unequal ? '45 / 47' : '46') : separated ? '92' : '46',
    molecules: born
      ? unequal
        ? '45 / 47'
        : '46'
      : separated || t >= 301
        ? '92'
        : t >= 178
          ? 'Copying'
          : '46',
  }
}
export const trials = {
  damage: {
    start: 307,
    end: 395,
    title: 'DNA damage',
    ref: 'cycle',
    heading: 'Pause before division',
    text: 'The red mark represents damage detected after copying. Checkpoint signals can delay entry into mitosis while the cell responds.',
    outcome: 'The cell waits in the second gap phase. Repair is one possible outcome.',
  },
  unattached: {
    start: 562,
    end: 650,
    title: 'Unattached kinetochore',
    ref: 'checkpoint',
    heading: 'One attachment is missing',
    text: 'Watch the gap between the right pole and the gold sister. A checkpoint signal delays the release of cohesion.',
    outcome:
      'The sisters remain joined. Repair of the missing attachment could allow division to continue.',
  },
  unequal: {
    start: 590,
    end: 767,
    title: 'Unequal inheritance',
    ref: 'checkpoint',
    heading: 'Both copies go right',
    text: 'Imagine a segregation error escapes correction. Watch the two gold copies go to the same side. This example forces an outcome.',
    outcome:
      'The left daughter has 45 chromosomes and the right has 47. Survival and later effects are outside this example.',
  },
}
const fates = [
  [
    'Continue',
    'More divisions',
    'Early red cell precursors can divide several times. The number remaining depends on their stage.',
    'divide',
  ],
  [
    'Pause',
    'Quiescence',
    'Some cells leave the active cycle and can re-enter when conditions change. This is sometimes called the resting phase (G0).',
    'fates',
  ],
  [
    'Specialize',
    'Differentiation',
    'In the red cell lineage, late precursors stop dividing. They expel their nuclei as they mature.',
    'divide',
  ],
  [
    'Stop dividing',
    'Senescence',
    'A cell can remain alive and active in a lasting state of growth arrest. This is different from temporary rest.',
    'fates',
  ],
  [
    'Die',
    'Apoptosis',
    'A regulated cell death program dismantles a cell. Other cells can clear the fragments.',
    'fates',
  ],
]
export function outcomePanel() {
  return (
    '<small>Optional comparisons</small><h2>What changes the outcome?</h2><p>Each example runs five times faster than the film. Toggle the normal view to compare. Back to film restores your place.</p>' +
    Object.entries(trials)
      .map(
        ([id, x]) =>
          '<button class="experiment" data-trial="' +
          id +
          '">' +
          x.title +
          '<span>Watch →</span></button>',
      )
      .join('') +
    '<h3>What else can a cell do?</h3><p>These paths span different cell types. Age alone does not decide whether a cell divides.</p>' +
    fates
      .map(
        ([action, name, desc, ref], i) =>
          '<details class="fate"><summary><i>' +
          String(i + 1).padStart(2, '0') +
          '</i>' +
          action +
          ' · ' +
          name +
          '</summary><p>' +
          desc +
          '</p><button data-ref="' +
          ref +
          '">Evidence ↗</button></details>',
      )
      .join('')
  )
}
export function inventory(t, wrong) {
  const n = counts(t, wrong),
    after = t >= 612
  const grid = Array.from({ length: 46 }, (_, i) => {
    const tag = i === 20,
      copy = t >= 301
    const glyph = after ? 'Ⅰ Ⅰ' : copy ? 'Ⅹ' : 'Ⅰ'
    return (
      '<button data-slot="' +
      i +
      '" aria-label="Inspect chromosome slot ' +
      (i + 1) +
      '" class="' +
      (tag ? 'marked' : '') +
      '">' +
      (wrong && after && tag ? '· Ⅱ' : glyph) +
      '<small>' +
      (i < 44 ? Math.floor(i / 2) + 1 : 'S') +
      '</small></button>'
    )
  }).join('')
  return (
    '<small>Inheritance · ' +
    n.scope +
    '</small><h2>Count what travels</h2><p><b>' +
    n.chromosomes +
    ' chromosomes</b> · ' +
    n.molecules +
    ' nuclear DNA molecules</p><div class="inventory">' +
    grid +
    '</div><p>Select a slot to inspect its chromosome at metaphase. Sizes and locations are illustrative. Each slot starts with one of the 46 chromosomes. Two slots share a pair number. S marks a sex chromosome. Gold marks the chromosome 11 we follow.</p><p>' +
    (after
      ? 'Each slot shows the left and right destinations of the former sisters. ' +
        (wrong ? 'The gold pair traveled together in this example.' : 'Each side gets one.')
      : t >= 301
        ? 'Each joined pair of sisters still counts as one chromosome. Each sister contains one DNA molecule.'
        : t >= 178
          ? 'Copying is in progress. The grid keeps the starting symbols until synthesis finishes.'
          : 'Each chromosome contains one double-stranded molecule of deoxyribonucleic acid (DNA).') +
    '</p><p>The inventory excludes mitochondrial DNA.</p><div class="samples">' +
    [
      [87, 'Before'],
      [560, 'Copied'],
      [644, 'Apart'],
      [777, 'Daughters'],
    ]
      .map(([sec, label]) => '<button data-sample="' + sec + '">' + label + '</button>')
      .join('') +
    '</div>'
  )
}
