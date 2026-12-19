import { timeline } from '../../shared/timeline.ts'
import { advance } from '../../shared/runtime/clock.ts'
import { session } from '../../shared/runtime/session.ts'

const { shots, cases, revision } = SIGNAL
const track = timeline(shots)
const $ = (id) => document.getElementById(id)
const dialog = document.querySelector('dialog')
let sec = 0,
  last = 0,
  running = false
const visits = session(
  () => ({ sec, running }),
  (saved) => {
    seek(saved.sec)
    play(saved.running)
  },
)
const current = () => track.sample(sec)
function play(on) {
  if (on && sec >= track.length) seek(0)
  running = on
  $('play').textContent = on ? 'Pause' : 'Play'
}
function seek(t) {
  sec = t
  const shot = current()
  const selected = cases.find((c) => c.glucose === $('glucose').value)
  $('scrub').value = sec
  $('place').textContent =
    'Step ' + (track.clips.findIndex((c) => c.id === shot.id) + 1) + ' of ' + track.clips.length
  $('heading').textContent = shot.entity.label
  $('copy').textContent = selected.descriptions[shot.event]
  $('result').textContent = 'Insulin response · ' + selected.secretion.replaceAll('_', ' ')
  $('limits').textContent = shots.at(-1).mechanism.boundaries.join(' ')
  for (const b of $('chapters').children) b.setAttribute('aria-current', String(b.id === shot.id))
  if (sec >= track.length) play(false)
}
function inspect(evidence) {
  visits.enter('inspect')
  play(false)
  const { entity, claim, sources } = current()
  $('name').textContent = evidence ? 'Evidence' : entity.label
  const body = dialog.querySelector('section')
  body.textContent = evidence ? claim.statement : entity.description
  if (evidence)
    for (const { title, url, locator } of sources) {
      const link = document.createElement('a')
      link.href = url
      link.textContent = title + ' · ' + locator
      link.target = '_blank'
      link.rel = 'noopener'
      const p = document.createElement('p')
      p.append(link)
      body.append(p)
    }
  dialog.showModal()
}
for (const shot of track.clips) {
  const b = document.createElement('button')
  b.id = shot.id
  b.textContent = shot.entity.label
  b.onclick = () => {
    play(false)
    seek(shot.start)
  }
  $('chapters').append(b)
}
$('revision').textContent = 'World revision ' + revision + ' · Playback seconds are illustrative.'
$('scrub').max = track.length
$('scrub').oninput = (e) => {
  play(false)
  seek(+e.target.value)
}
$('glucose').onchange = () => seek(sec)
$('play').onclick = () => play(!running)
$('inspect').onclick = () => inspect(false)
$('sources').onclick = () => inspect(true)
$('back').onclick = () => dialog.close()
dialog.onclose = () => visits.back()
function tick(now) {
  if (running) seek(Math.min(track.length, advance(sec, now - last, 1)))
  last = now
  requestAnimationFrame(tick)
}
seek(0)
requestAnimationFrame(tick)
