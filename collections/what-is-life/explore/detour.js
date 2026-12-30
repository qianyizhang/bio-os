import { choose } from '../source/language.js'

// Keep the actual caller alive, including scroll position, camera, language
// and every earlier detour. Only bind to authored local anchor elements.
export function detours(label) {
  const dialog = document.createElement('dialog')
  dialog.className = 'detour'
  const close = document.createElement('button')
  close.textContent = '← ' + label
  close.onclick = () => dialog.close()
  dialog.append(close)
  document.body.append(dialog)
  dialog.onclose = () => dialog.querySelector('iframe')?.remove()
  return (a) => {
    a.setAttribute('aria-haspopup', 'dialog')
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      const frame = document.createElement('iframe')
      frame.title = a.textContent.trim()
      frame.src = a.href
      frame.allowFullscreen = true
      dialog.setAttribute('aria-label', frame.title || choose('Explore', '探索'))
      dialog.append(frame)
      dialog.showModal()
      close.focus()
    })
  }
}
