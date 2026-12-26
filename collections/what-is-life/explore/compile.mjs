import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { journey, term, cue } from '../source/direction.ts'
import { checkLocale } from '../source/check-locale.mjs'
import { questions } from '../source/questions.mjs'
import { passages } from '../source/passages.mjs'
import { focus, chapters as filmChapters } from '../film/cut.mjs'
import { catalogue } from '../source/releases.mjs'
import { takeScales } from '../source/titles.mjs'
import { cuts, credits } from './cuts.mjs'
import { inserts } from './inserts.mjs'

const terms = {
  extract: [
    term(
      'Extract',
      'Cell-free extract',
      'A mixture from cells that can reproduce some features of apoptosis in the presence of dATP. The response labels describe the mixture as a whole.',
      'wang',
      'c',
    ),
    [
      '提取液',
      '无细胞提取液',
      '来自细胞的混合物，在有 dATP 时可以重现凋亡的部分特征。活性标签描述的是混合物整体。',
    ],
  ],
  rhythm: [
    term(
      'KaiC rhythm',
      'KaiC phosphorylation',
      'The share of KaiC proteins carrying phosphate changes over time. Here we follow a population in solution.',
      'tube',
      'g',
    ),
    [
      'KaiC 节律',
      'KaiC 磷酸化',
      '带磷酸基团的 KaiC 蛋白所占比例随时间改变。这里观察的是溶液中整个群体。',
    ],
  ],
}
const layers = {
  death: [
    ['Cytochrome c', '细胞色素 c'],
    ['Extract with dATP', '含 dATP 的提取液'],
    ['Apoptotic activity', '凋亡活性'],
  ],
  clock: [
    ['KaiC', 'KaiC'],
    ['KaiA, KaiB and ATP', 'KaiA、KaiB 和 ATP'],
    ['Fraction carrying phosphate', '带磷酸基团的比例'],
  ],
  crystal: [
    ['DNA strands', 'DNA 链'],
    ['Heavy and light nitrogen', '重氮和轻氮'],
    ['Density of copied DNA', '复制后 DNA 的密度'],
  ],
  river: [
    ['FoxA1', 'FoxA1'],
    ['DNA sites before division', '分裂前的 DNA 位点'],
    ['Binding detected during division', '分裂时检测到的结合'],
  ],
  chase: [
    ['Crossbills', '交嘴雀'],
    ['Differences in seed access', '取食难度的差异'],
    ['Seeds left after feeding', '取食后剩下的种子'],
  ],
}

export async function compileQuestion(q) {
  const { slug, chapters } = q
  const locale = { beats: {}, notes: {}, terms: {}, scales: takeScales }
  const archive = new Map()
  const refs = {},
    words = {},
    scenes = {},
    titles = {},
    titlesZh = {}
  const track = []
  assert.deepEqual(
    Object.keys(cuts[slug]),
    chapters.map((c) => c[0]),
  )
  for (const [key, seconds, short, cn, passage] of chapters) {
    const cut = cuts[slug][key]
    const fresh = inserts[cut.scene]
    const [folder, original] = (fresh ?? cut).source.split('.')
    if (!archive.has(folder)) {
      const { story } = await import('../' + folder + '/story.ts')
      const zh = JSON.parse(readFileSync(new URL('../' + folder + '/zh.json', import.meta.url)))
      archive.set(folder, { story, zh })
    }
    const { story, zh } = archive.get(folder)
    const b = story.beats.find((c) => c.key === original)
    const local = zh.beats[original]
    const chapter = {
      key,
      seconds,
      short,
      place: b.place,
      scale: b.scale,
      mechanism: b.mechanism,
      sources: b.sources,
      scope: b.scope,
      cues: [],
      takes: [],
    }
    const translation = (locale.beats[key] = {
      short: cn,
      place: local.place,
      scale: local.scale,
      mechanism: local.mechanism,
      scope: local.scope,
      cues: {},
    })
    function line(at, focus, [title, heading, body, copy], source) {
      chapter.cues.push(cue(at, focus, title, body, source))
      translation.cues[at] = [heading, copy]
      for (const id of focus.split(' ')) {
        words[id] = terms[id]?.[0] ?? story.terms[id]
        locale.terms[id] = terms[id]?.[1] ?? zh.terms[id]
      }
    }
    if (fresh) {
      chapter.scene = cut.scene
      scenes[chapter.scene] = { insert: cut.scene }
      for (const k of ['place', 'scale', 'scope']) [chapter[k], translation[k]] = fresh[k]
      chapter.mechanism = layers[folder].map((pair) => pair[0])
      translation.mechanism = layers[folder].map((pair) => pair[1])
      chapter.sources = fresh.refs
      for (const [at, focus, ...pair] of fresh.lines) line(at, focus, pair)
      if (fresh.compare) {
        const [name, question, ...choices] = fresh.compare
        const limit = ['Schematic comparison. No measured amounts.', '示意比较，不表示测量值。']
        chapter.compare = {
          at: Math.floor(seconds * 0.7),
          name: name[0],
          question: question[0],
          limit: limit[0],
          options: choices.map(([label, , result]) => ({ name: label, result })),
        }
        translation.compare = {
          name: name[1],
          question: question[1],
          limit: limit[1],
          options: choices.map(([, label, , result]) => [label, result]),
        }
      }
    } else {
      // The stage subtracts the take boundary before applying its local clock.
      // Use the same conversion for choreography, captions and comparisons.
      const { from, to, lines } = cut
      assert(from >= 0 && to <= b.seconds && from < to, cut.source)
      const rate = (to - from) / seconds
      const at = (t) => +((t - from) / rate).toFixed(2)
      const takes = [{ at: 0, scene: b.scene, offset: b.offset }, ...(b.takes ?? [])]
      const start = takes.findLast((t) => t.at <= from)
      for (const shot of takes.filter((t) => t === start || (t.at > from && t.at < to))) {
        const time = Math.max(shot.at, from)
        const scene = key + '_' + shot.scene
        scenes[scene] = {
          folder,
          name: shot.scene,
          offset: time - shot.at + (shot.offset ?? 0),
          rate,
        }
        if (shot === start) chapter.scene = scene
        else
          chapter.takes.push({ at: at(time), scene, ...(shot.scale ? { scale: shot.scale } : {}) })
      }
      for (const c of b.cues.filter((c) => c.at >= from && c.at < to)) {
        const edit = lines[c.at]
        const [title, heading, body, copy] = edit ?? [
          c.title,
          local.cues[c.at][0],
          c.text,
          local.cues[c.at][1],
        ]
        line(at(c.at), c.focus, [title, heading, body, copy], c.source)
      }
      for (const t of Object.keys(lines))
        assert(
          chapter.cues.some((c) => c.at === at(+t)),
          cut.source,
        )
      if (b.compare && b.compare.at >= from && b.compare.at < to) {
        chapter.compare = { ...b.compare, at: Math.round(at(b.compare.at) * 4) / 4 }
        translation.compare = local.compare
      }
    }
    if (slug === 'rejuvenation' && key === 'stages') {
      chapter.sources += ' clock'
      const next = await import('../newborn/story.ts')
      refs.clock = next.story.refs.clock
      locale.notes.clock = JSON.parse(
        readFileSync(new URL('../newborn/zh.json', import.meta.url)),
      ).notes.clock
    }
    const ids = [
      chapter.sources,
      ...chapter.cues.map((c) => c.source),
      ...chapter.cues.flatMap((c) => c.focus.split(' ').map((k) => words[k].ref)),
      ...(chapter.compare?.options.map((o) => o.source) ?? []),
    ]
    for (const id of ids.filter(Boolean).join(' ').split(' ').filter(Boolean)) {
      if (refs[id]) continue
      refs[id] = story.refs[id]
      locale.notes[id] = zh.notes[id]
    }
    assert(
      passages.some((p) => p.id === passage),
      passage,
    )
    titles[key] = short
    titlesZh[key] = cn
    track.push(chapter)
  }
  if (slug === 'cell-death') {
    refs.wang = {
      ...refs.wang,
      note: 'Abstract. In cell-free extracts with dATP, the authors reported diminished apoptotic activity after cytochrome c depletion and restoration on adding it back. They also observed increased cytosolic cytochrome c during apoptosis.',
    }
    locale.notes.wang =
      '摘要。在含 dATP 的无细胞提取液中，去除细胞色素 c 后凋亡活性减弱，加回后恢复。研究人员也观察到细胞凋亡时胞质中的细胞色素 c 增多。'
  }
  locale.scope = q.question[1]
  locale.credits = credits[slug][1]
  const story = journey({
    id: slug,
    title: q.name[0],
    chapters: track,
    scope: q.question[0],
    credits: credits[slug][0],
    terms: words,
    refs,
  })
  checkLocale(story, locale, { title: q.name[1], question: q.question[1], chapters: titlesZh })
  const related = questions.find((p) => p.slug === q.related)
  if (q.extra) {
    const [stem, key, time] = q.extra
    const { folder } = catalogue.find((f) => f.stem === stem)
    const { story: target } = await import('../' + folder + '/story.ts')
    assert(target.beats.find((b) => b.key === key)?.seconds > time)
  }
  let counterpart
  if (q.watch) {
    const [time] = focus.find(([, id]) => id === q.watch)
    const part = filmChapters.findLast((c) => c.start <= time)
    counterpart = 'film.html#chapter=' + part.key + '&offset=' + (time - part.start)
  }
  function plan(lang) {
    const labels = lang ? titlesZh : titles
    return {
      counterpart,
      series: q.question[lang],
      title: q.name[lang],
      id: '',
      related: { stem: related.slug, title: related.question[lang] },
      extra: q.extra && {
        href: q.extra[0] + '.html#chapter=' + q.extra[1] + '&offset=' + q.extra[2],
        title: q.extra[3 + lang],
      },
      chapters: chapters.map(([key, , , , id]) => ({ key, refs: [id], title: labels[key] })),
      passageLabels: Object.fromEntries(
        chapters.map(([, , , , id]) => {
          const p = passages.find((p) => p.id === id)
          return [id, lang ? p.prompt : p.topic]
        }),
      ),
    }
  }
  return {
    story,
    locale,
    scenes,
    editorial: { ...plan(0), zh: plan(1) },
    folders: [...archive.keys()],
  }
}

// Import only the scene sets used by this cut. The retiming stays local to
// the selected take, including backward seeks and steady-camera sampling.
export function entry({ story, locale, editorial, scenes, folders }) {
  const imports = folders.map(
    (folder) => 'import {builders as ' + folder + '} from "./' + folder + '/scenes.js"',
  )
  const builders = Object.entries(scenes).map(([id, shot]) => {
    const builder = shot.insert
      ? 'newShots.' + shot.insert
      : 'retime(' +
        shot.folder +
        '.' +
        shot.name +
        ', ' +
        JSON.stringify(shot.name) +
        ', ' +
        shot.offset +
        ', ' +
        shot.rate +
        ')'
    return JSON.stringify(id) + ':' + builder
  })
  return [
    ...imports,
    'import * as newShots from "./explore/scenes.js"',
    'import {play} from "./source/player.js"',
    'import {detours} from "./explore/detour.js"',
    'import {illuminate} from "./explore/light.js"',
    'import {retime} from "./explore/scenes.js"',
    'play(' +
      JSON.stringify(story) +
      ',illuminate({' +
      builders.join(',') +
      '}),' +
      JSON.stringify(editorial) +
      ',' +
      JSON.stringify(locale) +
      ',detours)',
  ].join('\n')
}
