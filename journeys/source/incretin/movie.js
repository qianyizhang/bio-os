import { movie } from '../metabolism/movie.js'
import { story } from './story.ts'
import { experiment, match, locate, lcell, travel, reach } from './arrival.js'
import { clipping, binding, design, carrierProtein } from './peptides.js'
import { relay, response } from './relay.js'
import {
  percent,
  belowSkin,
  stomach,
  oralRoute,
  persistence,
  effects,
  emptying,
  table,
} from './medicine.js'

// This small projection is injected by the offline build, never fetched.
const { cases, points, halfLife, records, boundaries } = GUT_SIGNAL
const inputs = {
  locate: 'native_glp1',
  clipping: 'dpp4',
  binding: 'glp1r',
  relay: 'camp',
  response: 'insulin',
  design: 'semaglutide',
  carrierProtein: 'semaglutide',
}
const events = { binding: 'receptor_event', relay: 'camp_event', response: 'secretion_event' }

// Model text stays outside the marked-up editorial captions. Each selected
// output sits with its own claim and source locations.
function modelNotes(notes, b, c, choice) {
  let id = inputs[b.scene]
  if (b.scene === 'binding' && choice === 1) id = 'semaglutide'
  if (b.scene === 'belowSkin')
    id = (choice === null ? c.at >= 21 : choice === 1) ? 'oral_semaglutide_snac' : 'subcutaneous_space'
  if (b.scene === 'effects') id = c.at >= 42 && c.at < 51 ? 'human' : 'stomach'
  const entry = b.scene === 'persistence' ? halfLife : records[id]
  if (!entry) return
  const box = document.createElement('section')
  box.id = 'modelNotes'
  function add(tag, text) {
    const el = document.createElement(tag)
    el.textContent = text
    box.append(el)
    return el
  }
  add('h3', 'Bio OS · ' + (entry.label || 'Elimination model'))
  const event = b.scene === 'binding' && choice === 1 ? null : events[b.scene]
  const index = b.scene === 'response' ? (choice ?? 0) : 0
  const info = event ? cases[index].descriptions[event] : entry.statement
  add('p', info)
  if (b.scene === 'persistence') {
    const samples = choice === null ? points : [points[choice]]
    add('p', samples.map((p) => 'Day ' + p.day + ' · ' + percent(p) + '%').join('    /    '))
    for (const line of boundaries) add('p', line)
  }
  for (const source of entry.sources) {
    const a = add('a', source.title + ' ↗')
    a.href = source.url
    a.target = '_blank'
    a.rel = 'noopener'
    add('p', source.locator)
  }
  const added = new Set(entry.sources.map((s) => s.url))
  for (const link of notes.querySelectorAll(':scope > p > a'))
    if (added.has(link.href)) link.parentElement.remove()
  notes.querySelector('h3 + p').after(box)
}
const time = story.beats.find((b) => b.scene === 'persistence')
for (const [i, opt] of time.compare.options.entries()) {
  const p = points[i]
  opt.result = '<v>' + percent(p) + '%</v> of the starting amount remains. ' + opt.result
}
movie(
  { ...story, modelNotes },
  {
    experiment,
    match,
    locate,
    lcell,
    travel,
    reach,
    clipping,
    binding,
    relay,
    response: (root) => response(root, cases),
    design,
    carrierProtein,
    belowSkin,
    stomach,
    oralRoute,
    persistence: (root) => persistence(root, points),
    effects,
    emptying,
    table,
  },
  ['locate', 'reach'],
)
