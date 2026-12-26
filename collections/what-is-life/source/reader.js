import { detours } from '../explore/detour.js'
import { questions } from './questions.mjs'
import { choose } from './language.js'
import { pageLanguage } from './page-locale.js'

// Cross-page returns contain only local ids and editorial offsets. Construct
// the destination from a published chapter link. Never redirect to a supplied URL.
const outline = document.querySelector('#outline details')
const narrow = matchMedia('(max-width: 900px)')
const sections = Array.from(document.querySelectorAll('#reader section'))
function dock() {
  outline.open = !narrow.matches
}
dock()
narrow.addEventListener('change', dock)
function track() {
  const section =
    sections.findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.35) || sections[0]
  for (const a of outline.querySelectorAll('a')) {
    if (a.hash === '#' + section.id) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
}
addEventListener('scroll', track, { passive: true })
track()
outline.addEventListener('click', (e) => {
  if (narrow.matches && e.target.closest('a')) outline.open = false
})
const query = new URLSearchParams(location.search)
const chapter = query.get('back')
// The passage that opened the detour may differ from the one being read.
const origin = query.get('passage') ?? location.hash.slice(1)
const legacy = Array.from(document.querySelectorAll('.jump')).find((a) => {
  const href = a.getAttribute('href')
  return href === chapter + '&read=' + origin
})
const question = questions.find((q) =>
  q.chapters.some(
    ([key, , , , id]) => q.slug + '.html#chapter=' + key === chapter && id === origin,
  ),
)
const route = legacy?.getAttribute('href') ?? (question && chapter + '&read=' + origin)
if (route) {
  const offset = Number(query.get('offset'))
  const back = document.getElementById('return')
  back.textContent = choose('← Return to film', '← 返回影片')
  back.href = route + (Number.isFinite(offset) && offset > 0 ? '&offset=' + offset : '')
  back.hidden = false
}

// Validate the unmodified local link before adding the language parameter.
pageLanguage(route && origin)
const visit = detours(choose('Resume reading', '继续阅读'))
for (const a of document.querySelectorAll('.invitation')) visit(a)
