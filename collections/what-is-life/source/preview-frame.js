import { stage } from '../../../journeys/source/metabolism/stage.js'
import { cutawayDefaults } from '../../../journeys/source/shared/reveal.js'

// The preview uses the clean film camera and the original Three.js actors.
// Draw the bilingual lettering after rendering each pose, never on the model.
export function view(builders, beat, clip) {
  const input = document.querySelector('canvas')
  const viewport = stage(input, builders)
  viewport.resize()
  const card = document.createElement('canvas')
  card.width = input.width
  card.height = input.height
  const c = card.getContext('2d')
  c.scale(card.width / 1280, card.height / 720)
  const options = {
    mode: 2,
    zoom: 1,
    yaw: 0,
    pitch: 0,
    reduce: false,
    variant: 0,
    experiment: false,
    settings: { ...cutawayDefaults, anatomy: true, surface: true, activity: true, opacity: 20 },
  }
  const shade = c.createLinearGradient(0, 372, 0, 720)
  shade.addColorStop(0, 'rgba(2,10,17,0)')
  shade.addColorStop(0.56, 'rgba(3,12,21,.46)')
  shade.addColorStop(1, 'rgba(3,12,21,.98)')
  const vignette = c.createRadialGradient(58, 100, 18, 58, 100, 385)
  vignette.addColorStop(0, 'rgba(3,10,16,.48)')
  vignette.addColorStop(1, 'rgba(4,10,16,0)')
  const ease = (v) => Math.max(0, Math.min(1, v))
  const blend = (v, from, to) => 0.5 - 0.5 * Math.cos(Math.PI * ease((v - from) / (to - from)))
  const last = clip.stem === 'epilogue'
  const length = clip.end - clip.start
  return (t) => {
    const f = t / length
    viewport.render(beat, beat.start + clip.from + (clip.to - clip.from) * f, options)
    c.drawImage(input, 0, 0, 1280, 720)
    c.fillStyle = vignette
    c.fillRect(0, 0, 1280, 720)
    c.fillStyle = shade
    c.fillRect(0, 0, 1280, 720)
    const credit = last ? blend(t, 2.8, 4.7) : 0
    c.fillStyle = 'rgba(3,15,23,' + credit * 0.76 + ')'
    c.fillRect(0, 0, 1280, 720)
    c.save()
    c.fillStyle = '#acf1d4'
    c.font = '650 16px system-ui, sans-serif'
    c.letterSpacing = '2px'
    c.shadowColor = '#021724'
    c.shadowBlur = 10
    c.globalAlpha = (1 - credit) * 0.94
    c.fillText('BIO OS', 57, 57)
    c.fillStyle = '#e6f3f3'
    c.font = '500 16px system-ui, sans-serif'
    c.fillText(' /   ' + clip.id.toUpperCase() + '    ' + clip.title.toUpperCase(), 135, 57)
    c.restore()
    const appear = last ? credit : blend(t, 0.12, 0.52) * blend(t, length - 0.04, length - 0.34)
    c.save()
    c.globalAlpha = appear
    c.shadowColor = '#03151d'
    c.shadowBlur = 16
    c.fillStyle = '#b2f9df'
    c.font = last ? '500 37px "Songti SC",serif' : '500 27px "Songti SC", serif'
    if (last) c.textAlign = 'center'
    c.letterSpacing = last ? '8px' : '2px'
    c.fillText(clip.zh, last ? 640 : 58, (last ? 291 : 597) + 7 * (1 - appear))
    c.font = last ? '106px Georgia, serif' : '48px Georgia, serif'
    c.fillStyle = '#f5f6ef'
    c.letterSpacing = last ? '-3px' : '-.65px'
    c.fillText(clip.en, last ? 640 : 56, (last ? 413 : 660) + 7 * (1 - appear))
    if (last) {
      c.font = '520 17px system-ui, sans-serif'
      c.letterSpacing = '3px'
      c.fillStyle = '#a5d6ce'
      c.fillText('BIO OS     /     TWELVE JOURNEYS', 640, 487)
    }
    c.restore()
    const fade = last ? blend(t, length - 0.73, length) : clip.start === 0 ? blend(t, 0.35, 0) : 0
    c.fillStyle = 'rgba(2,10,17,' + fade + ')'
    c.fillRect(0, 0, 1280, 720)
    return card.toDataURL('image/jpeg', 0.962).split(',')[1]
  }
}
