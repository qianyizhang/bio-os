const $ = (id) => document.getElementById(id)
const line = (from, to) => 'M' + from.join(' ') + 'L' + to.join(' ')
export function locate(r) {
  for (const name of ['body', 'bone', 'cell']) {
    const layer = $(name + 'Context')
    const on = name === 'body' ? r.zoom < 1 : name === r.local && r.zoom > 0
    layer.style.display = on ? '' : 'none'
    if (!on) continue
    const [x, y] = r.localPoint
    const scale = name === 'body' ? 1 - r.zoom : r.zoom
    const [cx, cy] = name === 'body' ? r.bodyPoint : r.detail
    layer.setAttribute(
      'transform',
      'translate(' + x + ' ' + y + ') scale(' + scale + ') translate(' + -cx + ' ' + -cy + ')',
    )
  }
  $('cellNucleus').style.display = r.t < 155 ? '' : 'none'
  $('activeLeg').setAttribute('d', r.local === 'body' && r.moving ? line(r.from, r.bodyPoint) : '')
  for (const key of ['pin', 'dot']) {
    $(key).setAttribute('cx', r.localPoint[0])
    $(key).setAttribute('cy', r.localPoint[1])
  }
  $('crumb').textContent = r.crumb
  $('place').textContent =
    r.local === 'cell'
      ? r.t < 168
        ? 'Precursor'
        : r.t < 181
          ? 'Reticulocyte'
          : 'Red cell'
      : r.region
  $('map').setAttribute(
    'aria-label',
    r.crumb + ' · ' + $('place').textContent + '. Explore the whole body route',
  )
}
export function overview(r) {
  const body = $('bodyContext').cloneNode(true)
  body.removeAttribute('id')
  body.removeAttribute('style')
  body.removeAttribute('transform')
  const [x, y] = r.bodyPoint
  const leg = r.moving
    ? '<path d="' + line(r.from, r.to) + '" fill="none" stroke="#ffc581" stroke-width="3"/>'
    : ''
  return (
    '<small>One human lineage</small><h2>Follow the route</h2><div class="routeOverview"><svg viewBox="0 0 100 128" aria-hidden="true">' +
    body.outerHTML +
    leg +
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="6" fill="#ffbc64" stroke="#071321" stroke-width="3"/><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="8" fill="none" stroke="#fff"/></svg><div><strong>' +
    r.region +
    '</strong><p>' +
    (r.sec < 34
      ? 'Kidney signal → circulation → red marrow'
      : r.t < 196
        ? 'Left thighbone → marrow → red cell'
        : 'Right heart → lungs → left heart → tissue → veins') +
    '</p></div></div><p>Choose a chapter. The marker shows an example site. Circulation repeats many times.</p>'
  )
}
