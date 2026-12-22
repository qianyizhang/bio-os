// Overlay display fields only. Identity, evidence links, article addresses,
// comparison choices and all timing come from the original film.
export function localize(story, zh) {
  const beats = story.beats.map((b) => {
    const text = zh.beats[b.key]
    const cues = b.cues.map((cue) => {
      const [title, body] = text.cues[cue.at]
      return { ...cue, title, text: body }
    })
    const compare = b.compare && {
      ...b.compare,
      ...text.compare,
      options: b.compare.options.map((option, i) => {
        const [name, result] = text.compare.options[i]
        return { ...option, name, result }
      }),
    }
    return {
      ...b,
      short: text.short,
      place: text.place,
      scale: text.scale,
      scope: text.scope,
      mechanism: text.mechanism,
      takes: b.takes?.map((take) => take.scale ? { ...take, scale: zh.scales[take.scale] } : take),
      cues,
      compare,
    }
  })
  const terms = {}
  const targets = {}
  for (const [key, term] of Object.entries(story.terms)) {
    const [label, name, description] = zh.terms[key]
    terms[key] = { ...term, label, name, description, labels: [label], alias: term.name }
    const target = story.targets[key]
    targets[key] = { ...target, title: beats.find((b) => b.start <= target.time && b.end > target.time).short }
  }
  const refs = {}
  for (const [key, ref] of Object.entries(story.refs))
    refs[key] = { ...ref, note: zh.notes[key] }
  return { ...story, terms, targets, beats, refs, scope: zh.scope, credits: zh.credits }
}
