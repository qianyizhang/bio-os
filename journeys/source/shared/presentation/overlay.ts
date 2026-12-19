import type { Source } from '../story.ts'

// Film credits are curated local records. External world data uses textContent.
export function sourceLink({ title, url, note }: Source) {
  if (!/^https?:\/\//.test(url)) throw Error('Invalid film source ' + title)
  return (
    '<p><a href="' +
    url +
    '" rel="noopener" target="_blank">' +
    title +
    ' ↗</a><br>' +
    note +
    '</p>'
  )
}

export function ruler(value: string, subject: string, pixels?: number) {
  const ticks = document.getElementById('ticks')!
  document.getElementById('dimension')!.textContent = value
  document.getElementById('subject')!.textContent = subject
  ticks.hidden = !pixels
  ticks.style.width = (pixels || 0) + 'px'
}

// Authors choose lanes around anatomy. Keep the label and its leader anchored
// together when the viewport or the measured text changes.
export function placeLabel(
  button: HTMLElement,
  leader: SVGGElement,
  x: number,
  y: number,
  u: number,
  v: number,
  width: number,
  height: number,
  size: { width: number; height: number },
) {
  const { width: w, height: h } = size
  u = Math.max(w / 2 + 4, Math.min(width - w / 2 - 4, u))
  v = Math.max(h / 2 + 4, Math.min(height - h / 2 - 4, v))
  button.style.left = u - w / 2 + 'px'
  button.style.top = v - h / 2 + 'px'
  leader.firstElementChild!.setAttribute('d', 'M' + x + ' ' + y + ' L' + u + ' ' + v)
  leader.lastElementChild!.setAttribute('cx', String(x))
  leader.lastElementChild!.setAttribute('cy', String(y))
}
