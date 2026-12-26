import { zh, link, languageSwitch } from './language.js'

export function pageLanguage(origin) {
  languageSwitch((url) => {
    // Keep the nearest visible paragraph or film on reflow.
    const items = [...document.querySelectorAll('.passage, .question, .journey')]
    const top = document.getElementById('outline') && innerWidth <= 900 ? 144 : 88
    const current = items.findLast(
      (el) => el.getClientRects().length && el.getBoundingClientRect().top <= top + 8,
    )
    if (origin) url.searchParams.set('passage', origin)
    if (current) url.hash = current.id
  })
  for (const el of document.querySelectorAll('[data-zh]')) if (zh) el.textContent = el.dataset.zh
  for (const el of document.querySelectorAll('[data-en]')) if (!zh) el.textContent = el.dataset.en
  for (const el of document.querySelectorAll('[data-zh-content]'))
    if (zh) el.setAttribute('content', el.dataset.zhContent)
  for (const el of document.querySelectorAll('a[href]')) {
    const href = el.getAttribute('href')
    if (/^[\w-]+\.html\b/.test(href)) el.href = link(href)
  }
  for (const el of document.querySelectorAll('[data-label-zh]'))
    if (zh) el.setAttribute('aria-label', el.dataset.labelZh)
}
