import { languageSwitch, zh, link } from './language.js'
import { sceneLanguage, sceneText } from './scene-text.js'
import controls from './controls.zh.json'
import lettering from './scene.zh.json'

export function text(key) {
  if (!zh) return key
  return Object.hasOwn(controls, key) ? controls[key] : sceneText(key)
}

export function filmLanguage(story, state, read) {
  const get = (id) => document.getElementById(id)
  languageSwitch((url) => {
    if (!get('stale').hidden) return
    const { chapter, sec, experiment, variant, term } = state()
    const cursor = new URLSearchParams({ chapter: chapter.key, offset: String(sec - chapter.start) })
    if (read) cursor.set('read', read)
    if (experiment) {
      cursor.set('compare', '1')
      cursor.set('choice', String(variant))
    } else if (term) cursor.set('inspect', term)
    url.hash = cursor
  })
  const brand = document.querySelector('.brand')
  const stale = get('stale').querySelector('a')
  for (const el of [brand, stale]) el.href = link(el.getAttribute('href'))
  if (!zh) return
  sceneLanguage(lettering)
  document.title = story.title + ' · 生命是什么？'
  brand.childNodes[1].textContent = '生命是什么？'
  brand.querySelector('span').textContent = story.number + ' · ' + story.title
  brand.setAttribute('aria-label', '返回影片集')
  for (const [id, label] of Object.entries({
    world: '三维动画。拖动或使用方向键旋转，滚动缩放。',
    drawer: '探索本章', dismiss: '关闭面板', chapters: '章节', scrub: '影片进度',
    speed: '播放速度', trial: '对比', close: '关闭',
  })) get(id).setAttribute('aria-label', label)
  get('pace').textContent = '播放速度'
  get('resume').textContent = '继续播放'
  get('stale').firstChild.textContent = '此章节不可用。'
  stale.textContent = '选择章节'
  get('error').textContent = '无法使用 WebGL 2。请在启用硬件加速的浏览器中打开此文件。'
}
