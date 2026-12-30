// Use the actors and local seconds of the films. Keep inspection geometry out
// of the release. No GL scene or material is shared between the two cameras.
import { V, ease, shoot, T } from '../../metabolism/art.js'
import { stage } from '../../metabolism/stage.js'
import { fusion } from '../../metabolism/fusion.js'
import { mitochondrion } from '../../shared/mitochondrion.js'
import { nucleosome } from '../../cycle/molecules.js'
import { sensing } from '../../beta/sense.js'
import { release } from '../../metabolism/release.js'
import { genome, hepatocyte } from '../../../../collections/what-is-life/river/cells.js'
import { turnover } from '../../../../collections/what-is-life/river/scenes.js'
import { chromatin } from '../../../../collections/what-is-life/river/reading.js'
import { motor } from '../../../../collections/what-is-life/turbine/machines.js'
import { builders as turbine } from '../../../../collections/what-is-life/turbine/scenes.js'
import { kaiC } from '../../../../collections/what-is-life/clock/actors.js'
import { forms } from '../../../../collections/what-is-life/clock/scenes.js'
import { planet } from '../../../../collections/what-is-life/clock/sky.js'
import { earth } from '../../../../collections/what-is-life/art/planet/globe.js'
import { skyView } from '../../../../collections/what-is-life/inheritance/ocean.js'
import { duplex, lettersScene } from '../../../../collections/what-is-life/crystal/letters.js'
import {
  heredity,
  samples as beta,
  shots,
  identity,
  machinery,
  timing,
  earlyEarth,
} from '../shots.ts'
import { isolation } from '../../../../collections/what-is-life/sunlight/chambers.js'
import { planet as budget, photon } from '../../../../collections/what-is-life/sunlight/sky.js'
import { carbon } from '../../../../collections/what-is-life/sunlight/carbon.js'
import { sunlightShots } from '../shots.ts'
import { elephant, opening } from '../../../../collections/what-is-life/lineage/elephant.js'
import { eggScene, building, spindle } from '../../../../collections/what-is-life/lineage/first.js'
import { translation } from '../../../../collections/what-is-life/crystal/scenes.js'
import { origins } from '../shots.ts'
import { oocyteScene } from '../../../../collections/what-is-life/newborn/age.js'
import { brain, renewal } from '../../../../collections/what-is-life/newborn/scenes.js'
import { network } from '../../../../collections/what-is-life/art/neural.js'
import { ages } from '../shots.ts'
import { cytochrome } from '../../../../collections/what-is-life/art/proteins.js'
import {
  carrier,
  release as crossing,
  complex,
  apoptosome,
} from '../../../../collections/what-is-life/death/proteins.js'
import { axon } from '../../../../collections/what-is-life/death/tissue.js'
import { loss } from '../shots.ts'
import { runner } from '../../../../collections/what-is-life/chase/animals.js'
import { chase as run, bend } from '../../../../collections/what-is-life/chase/plain.js'
import { limits as bill, worlds } from '../../../../collections/what-is-life/chase/cone.js'
import { ecology } from '../shots.ts'
import { volvox } from '../../../../collections/what-is-life/art/alga.js'
import { labor, inversion } from '../../../../collections/what-is-life/partners/algae.js'
import {
  mitoribosome,
  translate,
  traces,
} from '../../../../collections/what-is-life/partners/organelles.js'
import { unit } from '../../../../collections/what-is-life/partners/scenes.js'
import { partnerships } from '../shots.ts'
import { moment as shoreline } from '../../../../collections/what-is-life/memory/kite.js'
import { cell as memoryCell, synapse } from '../../../../collections/what-is-life/memory/traces.js'
import { rotary, flows } from '../../../../collections/what-is-life/memory/deep.js'
import { histories, openingShots, closingShots } from '../shots.ts'
import { conjectures } from '../../../../collections/what-is-life/art/conjectures.js'
import { unease } from '../../../../collections/what-is-life/prologue/journal.js'
import { dublin } from '../../../../collections/what-is-life/prologue/theatre.js'
import {
  abundance,
  next as finalPage,
} from '../../../../collections/what-is-life/epilogue/questions.js'
import { traces as signals } from '../../../../collections/what-is-life/epilogue/evidence.js'
import { builders as closing } from '../../../../collections/what-is-life/epilogue/scenes.js'
import { films } from '../../shared/films.ts'

function organelle(root) {
  const model = mitochondrion(root)
  return (t, { settings }) => {
    model.folds.visible = model.rim.visible = settings.anatomy
    return {
      ...shoot(V(), 4.45, (ease(t, 0, 8) - 0.5) * 1.6, 0.16),
      marks: {},
      tint: '#24314d',
    }
  }
}

function pore(root) {
  const vesicle = fusion(root)
  return (t, { settings }) => {
    vesicle.update(ease(t, 0, 2), ease(t, 2, 7))
    for (const p of vesicle.g.children) p.material.wireframe = !settings.anatomy
    return { ...shoot(V(0, -1.25, 0), 6.8, 0.06, 0.19), marks: {}, tint: '#162c47' }
  }
}

function spool(root) {
  const { g, histones } = nucleosome(root)
  const center = new T.Box3().setFromObject(g).getCenter(V())
  return (t, { settings }) => {
    histones.visible = settings.anatomy
    return { ...shoot(center, 7.5, (Math.PI * 2 * t) / 12, 0.28), marks: {}, tint: '#242446' }
  }
}

const subjects = [
  {
    id: 'mitochondrion',
    name: 'Mitochondrion',
    type: 'Organelle',
    source: 'shared/mitochondrion.js',
    layer: 'Cristae',
    inspect: organelle,
    length: 8,
    at: 3,
    fit: 1.62,
    note: 'Orbit the opening. Follow the warm rim around the cut and check the gap between the two membranes.',
    credit: 'Schematic section. The number and spacing of folds are illustrative.',
    uses: [
      { ...beta.sensing, actor: sensing, layer: 'ATP pool' },
      { ...identity.change, actor: turnover },
      { ...partnerships.traces, actor: traces },
    ],
  },
  {
    id: 'fusion',
    name: 'Fusion pore',
    type: 'Membrane',
    source: 'metabolism/fusion.js',
    layer: 'Solid surface',
    inspect: pore,
    length: 8,
    at: 3.8,
    fit: 1.12,
    note: 'Scrub across first contact. Check that the cyan leaflet continues into the pore, with a clear route through the opening.',
    credit: 'Authored full fusion. Sample timing shows the motion of the mesh.',
    uses: [{ ...beta.release, actor: release }],
  },
  {
    id: 'core',
    name: 'Nucleosome',
    type: 'Molecular assembly',
    source: 'assets/prepared/nucleosome.json',
    layer: 'Histone core',
    inspect: spool,
    length: 12,
    at: 1.4,
    fit: 1,
    note: 'Remove the core to follow both blue strands. Orbit behind the wrap and watch the spacing of the paired bases.',
    credit: 'PDB 2CV5 · Human nucleosome. Backbone traces and simplified base pairs.',
    reference: 'https://www.rcsb.org/structure/2CV5',
    links: [
      ['One cell becomes two · 2:16', films.cycle.name + '.html#journey=1&at=' + shots.cycle[0].at],
    ],
    uses: [{ ...identity.package, actor: chromatin }],
  },
  {
    id: 'hepatocyte',
    name: 'Hepatocyte',
    type: 'Cell',
    source: 'river/cells.js',
    layer: 'Open section',
    length: 8,
    at: 6,
    fit: 1.08,
    inspect(root) {
      const model = hepatocyte(root)
      return (t, { settings }) => {
        model.section(settings.anatomy ? ease(t, 0, 6) : 0)
        return { ...shoot(V(), 6.51, (t - 5) * 0.096, 0.16), tint: '#0f4143', marks: {} }
      }
    },
    note: 'Watch the green rim uncover the nucleus. Rotate the cell. The opening should stay attached to the envelope.',
    credit:
      'A schematic liver cell. This opening is a viewing aid. The arrangement of organelles is illustrative.',
    uses: [
      { ...identity.window, actor: genome },
      { ...histories.cell, actor: memoryCell },
    ],
  },
  {
    id: 'synthase',
    name: 'ATP synthase',
    type: 'Rotary enzyme',
    source: 'turbine/machines.js',
    layer: 'Catalytic head',
    length: 12,
    at: 4,
    fit: 0.8,
    inspect(root) {
      const m = motor(root)
      return (t, { settings }) => {
        m.pose(t * 0.55)
        m.g.getObjectByName('head').visible = settings.anatomy
        return { ...shoot(V(0, 3.85, 0), 16, 0.33, 0.09), marks: {}, tint: '#242445' }
      }
    },
    note: 'Hide the catalytic head to follow the central shaft. Watch the gold ring turn relative to the purple support.',
    credit: 'PDB 6ZPO · Bovine backbone. Motion is illustrative. The inhibitor is omitted.',
    reference: 'https://www.rcsb.org/structure/6ZPO',
    uses: [
      { ...machinery.turn, actor: turbine.turn },
      { ...machinery.leak, actor: turbine.leak },
      { ...histories.machinery, actor: rotary },
    ],
  },
  {
    id: 'kaic',
    name: 'KaiC',
    type: 'Clock protein',
    source: 'assets/prepared/1tf7.json',
    layer: 'All six chains',
    length: 12,
    at: 4,
    fit: 1,
    inspect(root) {
      const model = kaiC(root)
      return (t, { settings }) => {
        model.pose(settings.anatomy ? 1 : 0, true)
        return {
          ...shoot(V(), 7.03, 0.2, 0.14 + 1.37 * ease(t, 0, 12)),
          marks: {},
          tint: '#142d50',
        }
      }
    },
    note: 'Look down the pore. Isolate the bright chain and trace it through both rings. The colored pair locates two neighboring residues.',
    credit: 'PDB 1TF7 · Cyanobacterial KaiC. Rounded backbone traces, one reference pose.',
    reference: 'https://www.rcsb.org/structure/1TF7',
    uses: [
      { ...timing.forms, actor: forms },
      { ...closingShots.ring, actor: closing.kai },
    ],
  },
  {
    id: 'earth',
    name: 'Earth',
    type: 'Environment',
    source: 'art/planet/globe.js',
    layer: 'Atmosphere',
    length: 18,
    at: 9,
    fit: 1,
    inspect(root) {
      const model = earth(root)
      return (t, { settings }) => {
        model.pose(t * 0.36, t, settings)
        return { ...shoot(V(), 7.05, 0.15, 0.16), marks: {}, tint: '#06111e' }
      }
    },
    note: 'Switch off the atmosphere. Watch the land turn through the fixed boundary between sunlight and darkness.',
    credit: 'Present-day coastlines from Natural Earth. Clouds, terrain and lighting are artistic.',
    reference: 'https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/',
    uses: [
      { ...timing.globe, actor: planet },
      { ...closingShots.planet, actor: closing.question },
      { ...sunlightShots.budget, actor: budget },
      { ...sunlightShots.light, actor: photon },
      { ...earlyEarth, actor: skyView(true, true) },
    ],
  },
  {
    id: 'dna',
    name: 'DNA duplex',
    type: 'Hereditary material',
    source: 'assets/prepared/1bna.json',
    layer: 'Bonds',
    length: 14,
    at: 4,
    fit: 1.06,
    inspect(root) {
      const dna = duplex(root)
      return (t, { settings }) => {
        dna.g.rotation.x = (t * Math.PI) / 7
        dna.bonds.visible = settings.anatomy
        return { ...shoot(V(), 6.91, -0.18, 0.16), marks: {}, tint: '#1c314c' }
      }
    },
    note: 'Trace the blue backbone around the helix. Remove the sticks to see where the atoms sit at the fifth pair.',
    credit:
      'PDB 1BNA · A short DNA crystal structure. Solvent omitted. Neighbors joined for clarity.',
    reference: 'https://www.rcsb.org/structure/1BNA',
    uses: [
      { ...heredity.letters, actor: lettersScene },
      { ...openingShots.puzzle, actor: lettersScene },
    ],
  },
  {
    id: 'stoma',
    name: 'Leaf pore',
    type: 'Boundary',
    source: 'sunlight/carbon.js',
    layer: 'Guard cell walls',
    length: 22,
    at: 12,
    fit: 1.08,
    inspect: carbon,
    uses: [{ ...sunlightShots.pore, actor: carbon }],
    note: 'Look through the pore between guard cells. Track the carbon atom on arrival. The camera stays above the pore as the molecule passes through.',
    credit:
      'Illustrative guard cells with CO₂ enlarged. The path depicts a single inward crossing.',
  },
  {
    id: 'solute',
    name: 'Passive exchange',
    type: 'Study',
    source: 'sunlight/chambers.js',
    layer: 'Box walls',
    length: 53,
    at: 33,
    fit: 1,
    inspect: isolation,
    uses: [{ ...sunlightShots.pump, actor: isolation }],
    note: 'Play through the opening, then watch the active return. A marker should never pass through the partition beside the opening.',
    credit:
      'A neutral solute in two chambers. Markers show the direction of exchange. Rates are illustrative.',
  },
  {
    id: 'ribosome',
    name: 'Ribosome',
    type: 'Molecular assembly',
    source: 'crystal/scenes.js',
    layer: 'Ribosome',
    length: 33,
    at: 11,
    fit: 1.08,
    inspect: translation,
    uses: [{ ...heredity.translation, actor: translation }],
    note: 'Hide the subunits and watch the peptide move to the arriving carrier before the RNA advances.',
    credit:
      'PDB 6QZP and 1EHZ · Human ribosome, representative yeast transfer RNA. Decoding shown outside the opened surface.',
    reference: 'https://www.rcsb.org/structure/6QZP',
  },
  {
    id: 'elephant',
    name: 'Elephant',
    type: 'Animal',
    source: 'lineage/elephant.js',
    layer: 'Ears',
    length: 12,
    at: 4,
    fit: 1.07,
    inspect(root) {
      const m = elephant(root)
      return (t, { settings }) => {
        m.pose(t)
        m.ears.visible = settings.anatomy
        return {
          ...shoot(V(0.51, 2.1, 0), 8.97, 0.54 + 0.22 * t, 0.16),
          tint: '#6c4841',
          marks: {},
        }
      }
    },
    uses: [{ ...origins.elephant, actor: opening }],
    note: 'Inspect the taper, the hinge behind the eye and clearance between the trunk and tusks through a full curl.',
    credit: 'An original study of an African elephant. Proportions and motion are illustrative.',
  },
  {
    id: 'egg',
    name: 'Egg and embryo',
    type: 'Cell',
    source: 'art/embryo.js',
    layer: 'Coat and cytoplasm',
    length: 54,
    at: 14,
    fit: 1.12,
    inspect: eggScene,
    uses: [
      { ...origins.egg, actor: eggScene },
      { ...ages.years, actor: oocyteScene },
      { ...origins.division, actor: spindle },
      { ...origins.section, actor: building },
    ],
    note: 'Trace the two chromosome sets. Follow both spindles through alignment and separation. Check where the outer cells open to reveal the inner group.',
    credit:
      'Schematic mouse stages. First cleavage after Reichmann et al. The two sets are colored by parent.',
    reference: 'https://pubmed.ncbi.nlm.nih.gov/30002254/',
  },
  {
    id: 'network',
    name: 'Neural network',
    type: 'Tissue',
    source: 'art/neural.js',
    layer: 'Background',
    length: 14,
    at: 6,
    fit: 1.12,
    inspect(root) {
      const system = network(root)
      return (t, { settings }) => {
        system.pose(t, 1, settings.anatomy, settings.activity)
        return { ...shoot(V(), 12.75, (t - 7) * 0.12, 0.12), marks: {}, tint: '#082a42' }
      }
    },
    uses: [
      { ...ages.brain, actor: brain },
      { ...loss.branch, actor: axon },
      { ...histories.contact, actor: synapse },
    ],
    note: 'Track the four illuminated connections as a pulse passes between cells. Rotate behind them and check continuity in depth.',
    credit: 'An imagined network. Light does not identify a memory or a measured circuit.',
  },
  {
    id: 'crypt',
    name: 'Intestinal crypt',
    type: 'Tissue',
    source: 'newborn/scenes.js',
    layer: 'Adjacent cells',
    length: 55,
    at: 20,
    fit: 1.05,
    inspect: renewal,
    uses: [{ ...ages.slide, actor: renewal }],
    note: 'Look at the base of the crypt. As the marked cells move up, the unmarked layer should stay in place.',
    credit:
      'One path through adult mouse small-intestinal epithelium, timing and cell counts illustrative.',
    reference: 'https://pubmed.ncbi.nlm.nih.gov/17934449/',
  },
  {
    id: 'cytochrome',
    name: 'Cytochrome c',
    type: 'Molecular carrier',
    source: 'art/proteins.js',
    layer: 'Heme iron',
    length: 12,
    at: 4,
    fit: 1,
    inspect(root) {
      const m = cytochrome(root)
      m.g.scale.setScalar(0.093)
      return (t, { settings }) => {
        m.g.rotation.set(0.14, t * 0.52, 0.08)
        m.iron.visible = m.glow.visible = settings.anatomy
        return { ...shoot(V(), 6.07, 0.03, 0.18), marks: {}, tint: '#2b1e34' }
      }
    },
    uses: [
      { ...loss.chain, actor: carrier },
      { ...loss.move, actor: crossing },
    ],
    note: 'Use the heme as a landmark. Follow the small protein on either side of the membrane and check the clearance through the open section.',
    credit:
      'PDB 1HRC · Horse heart cytochrome c. Cα backbone with a heme symbol. The pore and crossing are diagrams.',
    reference: 'https://www.rcsb.org/structure/1HRC',
  },
  {
    id: 'apoptosome',
    name: 'Apoptosome',
    type: 'Molecular assembly',
    source: 'assets/prepared/3JBT.json',
    layer: 'Apaf-1',
    length: 15,
    at: 6.3,
    fit: 1.07,
    inspect(root) {
      const m = complex(root)
      return (t, { settings }) => {
        m.pose(t, settings.anatomy)
        return { ...shoot(V(), 10.91, 0.14, 0.17), marks: {}, tint: '#2c234d' }
      }
    },
    uses: [{ ...loss.assembly, actor: apoptosome }],
    note: 'Remove the Apaf-1 scaffold. Count seven cytochrome c molecules in the held pose. Check that the light follows each partner through the turn.',
    credit: 'PDB 3JBT · Human Apaf-1 and horse cytochrome c. A single structural state.',
    reference: 'https://www.rcsb.org/structure/3JBT',
  },
  {
    id: 'cheetah',
    name: 'Cheetah',
    type: 'Animal gait',
    source: 'chase/animals.js',
    layer: 'Legs',
    length: 9,
    at: 3.75,
    fit: 1,
    inspect(root) {
      const a = runner(root, true)
      return (t, { settings }) => {
        a.pose((6.1 * t) / 3, 1, 0, t)
        a.limbs.visible = settings.anatomy
        return {
          ...shoot(V(-0.31, 1.39, 0), 5.87, 0.29 * Math.sin(0.52 * t), 0.13),
          marks: {},
          tint: '#624432',
        }
      }
    },
    uses: [
      { ...ecology.stride, actor: run },
      { ...ecology.bend, actor: bend },
    ],
    note: 'Scrub from the gathered stride to the extended flight. Check the shoulder and elbow in profile, then turn behind the animal to compare far-side footfalls.',
    credit:
      'Original gait study. The leg cycle is choreographed. Stride length and speed are illustrative.',
    reference: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2696142/',
  },
  {
    id: 'bill',
    name: 'Crossed bill',
    type: 'Feeding motion',
    source: 'chase/cone.js',
    layer: 'Wings and branch',
    length: 26,
    at: 20,
    fit: 1.06,
    inspect: bill,
    uses: [
      { ...ecology.bill, actor: bill },
      { ...ecology.species, actor: worlds },
    ],
    note: 'Follow the lower tip under the gold scale. During closure it should still touch the scale, with the seed visible in the gap.',
    credit: 'Schematic feeding stroke. The cone is enlarged.',
    reference: 'https://www.allaboutbirds.org/guide/Red_Crossbill/overview',
  },
  {
    id: 'mitoribosome',
    name: 'Mitoribosome',
    type: 'Molecular assembly',
    source: 'assets/prepared/3J9M.json',
    layer: 'Protein',
    length: 16,
    at: 6,
    fit: 1,
    inspect(root) {
      const model = mitoribosome(root)
      return (t, { settings }) => {
        model.pose(t, settings.anatomy)
        return { ...shoot(V(), 9.94, 0.11, 0.23), marks: {}, tint: '#132b46' }
      }
    },
    uses: [{ ...partnerships.protein, actor: translate }],
    note: 'Switch off the protein backbones and inspect the intertwined RNA. Rotate the two subunits as one assembly.',
    credit: 'PDB 3J9M · Human mitochondrial ribosome. Cα and RNA phosphorus traces. A single pose.',
    reference: 'https://www.rcsb.org/structure/3J9M',
  },
  {
    id: 'volvox',
    name: 'Volvox carteri',
    type: 'Multicellular alga',
    source: 'art/alga.js',
    layer: 'Front section',
    length: 16,
    at: 8,
    fit: 1.03,
    inspect(root) {
      const m = volvox(root)
      return (t, { settings }) => {
        m.g.rotation.set(-0.31, 0.27 * t, 0.22)
        m.pose(t, { activity: settings.activity, section: settings.anatomy ? ease(t, 2, 8) : 0 })
        return { ...shoot(V(), 8.47, 0.09, 0.17), marks: {}, tint: '#0c3c3e' }
      }
    },
    uses: [
      { ...partnerships.mature, actor: labor },
      { ...partnerships.turn, actor: inversion },
      { ...partnerships.next, actor: unit },
    ],
    note: 'Watch pairs of flagella with the surface intact. Open the front to check the large cells. During inversion keep track of the gold face.',
    credit:
      'Schematic Volvox carteri. A coordinated wave, an optical cutaway and a separate illustrative fold.',
    reference: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5101179/',
  },
  {
    id: 'kite',
    name: 'The red kite',
    type: 'Landscape',
    source: 'memory/kite.js',
    layer: 'Landscape',
    length: 54,
    at: 4,
    fit: 1.23,
    inspect: shoreline,
    uses: [
      { ...histories.shore, actor: shoreline },
      { ...closingShots.kite, actor: closing.release },
    ],
    note: 'Check that the string stays attached to the spool and the kite through the camera move. Pause to compare the sky and water reflections.',
    credit: 'An original, fictional scene at the shore. Wind, reflections and flight are authored.',
  },
  {
    id: 'flows',
    name: 'Two flows',
    type: 'Diagram',
    source: 'memory/deep.js',
    layer: 'Captions',
    length: 58,
    at: 42,
    fit: 1.02,
    inspect: flows,
    uses: [{ ...histories.flows, actor: flows }],
    note: 'Follow the horizontal transfers at each cell. The vertical path belongs to a lineage. Check the two directions separately from the front and at an angle.',
    credit:
      'An interpretation of Wang’s closing distinction. The directions represent two different relations.',
  },
  {
    id: 'cards',
    name: 'The question card',
    type: 'Paper and focus',
    source: 'art/conjectures.js',
    layer: 'Other cards',
    length: 40,
    at: 18,
    fit: 1.19,
    inspect: conjectures,
    uses: [
      { ...openingShots.cards, actor: conjectures },
      { ...closingShots.cards, actor: abundance },
    ],
    note: 'Track one page in the crowd. Isolate the printed face and check the transition from distant blur to a legible sentence.',
    credit:
      'Original card design and choreography. The number of cards has no statistical meaning.',
  },
  {
    id: 'notebook',
    name: 'The notebook',
    type: 'Drawing',
    source: 'art/writing.js',
    layer: 'Paper and desk',
    length: 46,
    at: 23,
    fit: 1.33,
    inspect: unease,
    uses: [
      { ...openingShots.lines, actor: unease },
      { ...closingShots.underline, actor: finalPage },
    ],
    note: 'Check the contact of the pencil tip with the newest mark, especially as the pencil lifts between lines. Watch the stroke unwind on a reverse seek.',
    credit: 'A pair of hypothetical signals and an open question. The clock face is a prop.',
  },
  {
    id: 'theatre',
    name: 'Lecture theatre',
    type: 'Interior',
    source: 'prologue/theatre.js',
    layer: 'Room and furniture',
    length: 42,
    at: 15,
    fit: 1.37,
    inspect: dublin,
    uses: [{ ...openingShots.hall, actor: dublin }],
    note: 'Follow the move from the benches to the chalk ledge. Look for anything crossing the lens during the approach or retreat.',
    credit:
      'An imagined lecture room. The venue and year follow the School of Physics at Trinity College Dublin.',
    reference: 'https://www.tcd.ie/physics/about/history/',
  },
  {
    id: 'signals',
    name: 'One average',
    type: 'Diagram',
    source: 'epilogue/evidence.js',
    layer: 'Grid',
    length: 27,
    at: 14,
    fit: 1.02,
    inspect: signals,
    uses: [{ ...closingShots.mean, actor: signals }],
    note: 'Read the two colored traces at the moving cursor. Their average stays level as the two changes cancel. Check the flat alternative at the end.',
    credit: 'Idealized traces. The actual study measured individual fibroblasts in culture.',
    reference: 'https://pubmed.ncbi.nlm.nih.gov/15620658/',
  },
]

const builders = {}
export const library = subjects.map(({ inspect, uses, ...item }) => {
  builders[item.id] = inspect
  const samples = [
    {
      id: item.id,
      label: 'Study',
      at: item.at,
      length: item.length,
      fit: item.fit,
      layer: item.layer,
    },
  ]
  for (const { film, chapter: b, actor, at, length, label, layer, href } of uses) {
    const id = item.id + '-' + film.id + '-' + b.scene
    builders[id] = actor
    samples.push({
      id,
      label,
      layer,
      at,
      length,
      start: b.start,
      chapter: b,
      film: film.title,
      filmId: film.id,
      href: href || films[film.id].name + '.html#journey=1&at=' + at,
    })
  }
  return { ...item, samples }
})

const unique = new Set()
for (const { samples } of library) {
  for (const s of samples) {
    if (unique.has(s.id)) throw Error('Duplicate review shot ' + s.id)
    unique.add(s.id)
    if (!s.chapter && (s.at < 0 || s.at > s.length))
      throw Error('Study outside its interval ' + s.id)
  }
}

export function viewport(canvas) {
  const view = stage(canvas, builders)
  const scenes = new Map()
  for (const item of library)
    for (const s of item.samples) {
      scenes.set(s.id, {
        ...s,
        beat: s.chapter
          ? { ...s.chapter, scene: s.id, dissolve: 0 }
          : {
              scene: s.id,
              start: 0,
              seconds: s.length,
              cues: [{ at: 0, end: s.length }],
            },
      })
    }
  return {
    resize: view.resize,
    render(id, seconds, { yaw, pitch, zoom, light, layer, activity }) {
      const sample = scenes.get(id)
      view.render(sample.beat, seconds, {
        mode: 2,
        yaw,
        pitch,
        zoom,
        unlit: !light,
        fit: sample.fit ?? 1.28,
        settings: {
          anatomy: layer,
          pool: layer,
          activity,
          opacity: 20,
          reveal: true,
          interior: true,
          timing: true,
          surface: layer,
        },
      })
    },
  }
}
