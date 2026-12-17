import { loadSection } from './section.js'

// Decode the embedded wall before the first frame, including deep links.
loadSection().then(
  () => import('./movie.js'),
  (error) => {
    const notice = document.getElementById('error')
    notice.textContent =
      'Unable to load the heart section. Use a current browser with gzip decompression.'
    notice.hidden = false
    console.error(error)
  },
)
