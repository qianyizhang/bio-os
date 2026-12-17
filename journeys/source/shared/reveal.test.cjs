const assert = require('node:assert/strict')

// Compare the world at a fixed playhead, away from the control panel. A
// disabled window should expose normal occlusion. Re-enabling must restore it.
module.exports = async function checkReveal(p, seekFilm, time, label = 'See through obstructions') {
  await seekFilm(time)
  const toggle = async (value) => {
    await p.click('#layers')
    await p.getByLabel(label).setChecked(value)
    await p.click('#dismiss')
    await p.mouse.move(2, 2)
    await p.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    )
    assert.equal(Number(await p.inputValue('#scrub')), time)
  }
  const image = async () => p.screenshot({ clip: { x: 635, y: 200, width: 510, height: 420 } })
  await toggle(true)
  const a = await image()
  await toggle(false)
  const b = await image()
  assert(!a.equals(b), 'Foreground failed to change at ' + time)
  await toggle(true)
  assert(a.equals(await image()), 'Reveal failed to restore the same frame at ' + time)
}
