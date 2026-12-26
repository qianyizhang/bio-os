import { choose, zh, link } from './language.js'
import { pageLanguage } from './page-locale.js'

const archive = document.getElementById('archive')
function revealArchive() {
  const item = document.getElementById(location.hash.slice(1))
  if (item && archive.contains(item)) {
    archive.open = true
    item.scrollIntoView()
  }
}
revealArchive()
addEventListener('hashchange', revealArchive)
pageLanguage()
if (zh) {
  document.getElementById('alternate-title').lang = 'en'
  const cover = document.querySelector('.cover img')
  cover.alt = cover.dataset.zhAlt
}

// Keep one ordinary video link for browsers without dialog support. The
// chapter link follows the current frame even when the preview is paused.
const preview = document.getElementById('preview')
const movie = preview.querySelector('video')
const destination = document.getElementById('enter')
const title = document.getElementById('current-film')
const screenArea = document.getElementById('screen')
const toggle = document.getElementById('pause')
const icon = toggle.querySelector('path')
const playIcon = icon.getAttribute('d')
const expand = document.getElementById('expand')
const slider = preview.querySelector('input')
const elapsed = document.getElementById('elapsed')
const cuts = Array.from(preview.querySelectorAll('[data-start]')).map((button) => ({
  start: Number(button.dataset.start),
  end: Number(button.dataset.end),
  from: Number(button.dataset.from),
  to: Number(button.dataset.to),
  link: link(button.dataset.link),
  film: choose(button.dataset.film, button.dataset.filmZh),
  button,
}))
let last
function sync() {
  const time = movie.currentTime
  const cut = cuts.findLast((c) => time >= c.start) ?? cuts[0]
  const progress = Math.min(1, Math.max(0, (time - cut.start) / (cut.end - cut.start)))
  const offset = cut.from + (cut.to - cut.from) * progress
  destination.href = cut.link + '&offset=' + offset.toFixed(2)
  slider.value = time
  elapsed.textContent = Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')
  slider.setAttribute('aria-valuetext', elapsed.textContent + ' · ' + cut.film)
  if (last === cut) return
  title.textContent = cut.film
  last?.button.removeAttribute('aria-current')
  cut.button.setAttribute('aria-current', 'true')
  last = cut
}
function play() {
  movie.play().catch(() => {
    if (movie.error) document.getElementById('media-error').hidden = false
  })
}
if (preview.showModal)
  document.getElementById('watch').onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    preview.showModal()
    preview.scrollTop = 0
    if (movie.ended) movie.currentTime = 0
    sync()
    play()
  }
preview.querySelector('.close').onclick = () => preview.close()
preview.onclose = () => {
  movie.pause()
  fit(false)
}
for (const cut of cuts)
  cut.button.onclick = () => {
    movie.currentTime = cut.start
    sync()
    toggle.focus({ preventScroll: true })
    preview.scrollTop = 0
    play()
  }
movie.ontimeupdate = movie.onseeking = movie.onseeked = sync
movie.onplay = movie.onpause = () => {
  toggle.setAttribute(
    'aria-label',
    movie.paused ? choose('Play preview', '播放预告') : choose('Pause preview', '暂停预告'),
  )
  icon.setAttribute('d', movie.paused ? playIcon : 'M1 2h4v12H1zM9 2h4v12H9z')
  sync()
}
movie.onerror = () => (document.getElementById('media-error').hidden = false)
slider.oninput = () => {
  movie.pause()
  movie.currentTime = Number(slider.value)
  sync()
}
movie.onclick = toggle.onclick = () => {
  if (movie.paused) return play()
  movie.pause()
  sync()
}
function fit(on) {
  preview.classList.toggle('fit', on)
  expand.setAttribute(
    'aria-label',
    on ? choose('Restore preview', '退出全屏') : choose('Full screen', '全屏'),
  )
}
expand.onclick = async () => {
  if (document.fullscreenElement === screenArea) return document.exitFullscreen()
  if (preview.classList.contains('fit')) return fit(false)
  if (document.fullscreenEnabled) {
    try {
      await screenArea.requestFullscreen()
      return
    } catch {
      // Embedded and file viewers can decline native fullscreen. In that
      // case keep the video and controls together in the available window.
    }
  }
  fit(true)
}
document.onfullscreenchange = () => fit(document.fullscreenElement === screenArea)
preview.oncancel = (e) => {
  if (preview.classList.contains('fit')) {
    e.preventDefault()
    fit(false)
  }
}
preview.onkeydown = (e) => {
  if (e.key === ' ' && !e.target.closest('button,input,a,summary')) {
    e.preventDefault()
    toggle.click()
  }
}
destination.onclick = () => {
  movie.pause()
  sync()
}
window.addEventListener('pagehide', () => movie.pause())
