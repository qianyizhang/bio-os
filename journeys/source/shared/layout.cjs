const assert = require('node:assert/strict')
// scrollWidth alone misses two perfectly in-bounds controls that cover one another.
module.exports = async function layout(p, at) {
  const collisions = await p.evaluate(() => {
    const visible = [
      'tools',
      'map',
      'strip',
      'strip .decode',
      'facts',
      'story',
      'variant',
      'actions',
      'experiments',
      'chapters',
    ]
      .map((id) => [id, document.querySelector('#' + id)?.getBoundingClientRect()])
      .filter(([, r]) => r?.width && r.height)
    const errors = []
    for (const [i, [id, r]] of visible.entries())
      for (const [other, b] of visible.slice(0, i)) {
        const w = Math.min(r.right, b.right) - Math.max(r.left, b.left)
        const h = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top)
        if (w > 1 && h > 1) errors.push([id, other, Math.round(w), Math.round(h)])
      }
    return errors
  })
  assert.deepEqual(
    collisions,
    [],
    'Overlapping controls at ' + at + ' ' + JSON.stringify(collisions),
  )
}
