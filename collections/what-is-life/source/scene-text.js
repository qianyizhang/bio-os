// Preview and Studio render in the source language. Film pages install the
// selected lettering before any scene builds its textures.
let labels = {}
export function sceneLanguage(words) {
  labels = words
}
export function sceneText(text) {
  return Object.hasOwn(labels, text) ? labels[text] : text
}
