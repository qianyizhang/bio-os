const { buildSync } = require('esbuild')
const assert = require('node:assert/strict')

// Exercise a third film with real DOM controls without adding a production route.
module.exports = async function checkCompanions(browser) {
  const p = await browser.newPage({ offline: true })
  try {
    const source = buildSync({
      stdin: {
        resolveDir: __dirname,
        contents: `
        import {links} from './timeline.ts'
        import {connect} from './connect.js'
        links.third = ['dna','rbc'].map(id=>({id,title:id,file:id+'.html',at:()=>1}))
        window.connect = connect`,
      },
      bundle: true,
      write: false,
    }).outputFiles[0].text
    await p.addScriptTag({ content: source })
    for (const from of ['dna', 'rbc', null]) {
      const record = await p.evaluate((from) => {
        document.body.innerHTML =
          '<main id="film"><button id="companion"></button><button id="labels" aria-pressed="true"></button><select id="speed"><option>slow</option><option>normal</option></select></main>'
        location.hash =
          'journey=1&at=19&zoom=2&steady=1&layers=1111110&speed=0&interior=0' +
          (from ? '&from=' + from : '')
        const settings = { interior: true }
        const calls = []
        const labels = document.getElementById('labels')
        labels.onclick = () => {
          calls.push('labels')
          labels.setAttribute('aria-pressed', 'false')
        }
        window.connect({
          id: 'third',
          duration: 60,
          ui: { settings },
          seek: (t) => calls.push(t),
          restore: (s) => calls.push(s.zoom),
        })
        return {
          calls,
          interior: settings.interior,
          buttons: Array.from(
            document.querySelectorAll('#journeys button[data-to]'),
            (el) => el.ariaLabel,
          ),
        }
      }, from)
      assert.deepEqual(record.calls, from ? [19] : ['labels', 19, 2])
      assert.equal(record.interior, !!from)
      assert.deepEqual(
        record.buttons,
        ['dna', 'rbc'].map((id) => (from === id ? 'Return to ' + id : id)),
      )
    }
  } finally {
    await p.close()
  }
}
