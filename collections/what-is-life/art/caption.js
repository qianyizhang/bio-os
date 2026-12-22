import { sceneText } from '../source/scene-text.js'
import { T, V } from '../../../journeys/source/metabolism/art.js'

// A label that belongs to a 3D diagram, placed in the same world coordinates
// as the marked object. Every scientific value is also in the HTML captions.
const cache = new Map()
export function caption(parent, text, location, h = 0.32, color = '#def5f9') {
  text = sceneText(text)
  const key = text + color
  let texture = cache.get(key)
  if (!texture) {
    const canvas = document.createElement('canvas')
    const c = canvas.getContext('2d')
    const font = '600 68px system-ui, sans-serif'
    c.font = font
    canvas.width = Math.ceil(c.measureText(text).width) + 26
    canvas.height = 100
    c.font = font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 8
    c.strokeStyle = '#09152c99'
    c.strokeText(text, canvas.width / 2, 48)
    c.fillStyle = color
    c.fillText(text, canvas.width / 2, 48)
    texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    cache.set(key, texture)
  }
  const tag = new T.Sprite(
    new T.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }),
  )
  parent.add(tag)
  tag.position.copy(location.isVector3 ? location : V(...location))
  tag.scale.set((h * texture.image.width) / texture.image.height, h, 1)
  tag.renderOrder = 9
  return tag
}
const labels = new Map()
export function glyph(char) {
  if (!labels.has(char)) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 160
    const c = canvas.getContext('2d')
    c.font = 'bold 112px system-ui'
    c.fillStyle = '#092235'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(char, 80, 79)
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    labels.set(
      char,
      new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    )
  }
  return labels.get(char)
}
