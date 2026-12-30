// A file: browser may isolate storage per document. Carry explicit choices on
// local links as well, leaving chapter fragments and external references alone.
const sharedKey = 'lang'
const legacyKey = 'bio-os.what-is-life.language'
const normalize = (value) => {
  if (!value) return null
  const lower = value.trim().toLowerCase()
  if (lower === 'zh' || lower.startsWith('zh-')) return 'zh'
  if (lower === 'en' || lower.startsWith('en-')) return 'en'
  return null
}
const fromUrl = normalize(new URLSearchParams(location.search).get('lang'))
let preference = fromUrl
try {
  if (preference) {
    localStorage.setItem(sharedKey, preference)
    localStorage.setItem(legacyKey, preference)
  } else {
    preference = normalize(localStorage.getItem(sharedKey) ?? localStorage.getItem(legacyKey))
  }
} catch {
  // Offline reading and private windows need no storage permission.
}
export const zh = preference === 'zh'
export const choose = (en, cn) => zh ? cn : en

export function link(path) {
  if (!preference) return path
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
      localStorage.setItem(sharedKey, next)
      localStorage.setItem(legacyKey, next)
    } catch {
      // The URL still carries the choice.
    }
    resume(url)
    location.replace(url)
  }
}
