// A file: browser may isolate storage per document. Carry explicit choices on
// local links as well, leaving chapter fragments and external references alone.
const key = 'bio-os.what-is-life.language'
const valid = (value) => value === 'zh' || value === 'en'
const fromUrl = new URLSearchParams(location.search).get('lang')
let preference = valid(fromUrl) ? fromUrl : null
try {
  if (preference) localStorage.setItem(key, preference)
  else preference = localStorage.getItem(key)
} catch {
  // Offline reading and private windows need no storage permission.
}
export const zh = valid(preference) ? preference === 'zh' : /^zh\b/i.test(navigator.language)
export const choose = (en, cn) => zh ? cn : en

export function link(path) {
  if (!valid(preference)) return path
  const [page, hash] = path.split('#')
  return page + (page.includes('?') ? '&' : '?') + 'lang=' + preference + (hash ? '#' + hash : '')
}

export function languageSwitch(resume) {
  document.documentElement.lang = choose('en', 'zh-Hans')
  const button = document.getElementById('language')
  button.textContent = choose('中文', 'EN')
  button.lang = choose('zh-Hans', 'en')
  button.title = choose('切换到中文', 'Switch to English')
  button.setAttribute('aria-label', button.title)
  button.onclick = () => {
    const url = new URL(location.href)
    const next = choose('zh', 'en')
    url.searchParams.set('lang', next)
    try {
      localStorage.setItem(key, next)
    } catch {
      // The URL still carries the choice.
    }
    resume(url)
    location.replace(url)
  }
}
