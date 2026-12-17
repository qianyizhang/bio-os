// Anchor a scale to one object at its center depth. No shared scale is implied between staged actors.
export function measurements({ $, camera, settings, cast, stage, V, T, film }) {
  const marks = [
    'Nucleus',
    'In nucleus',
    'In nucleus',
    'In nucleus',
    'At pore',
    'Cytoplasm',
    'Cytoplasm',
    'Cytoplasm',
    'Cytoplasm',
    'Cytoplasm',
    'Cytoplasm',
    'Whole cell',
  ]
  const path = [
    [44, 42],
    [44, 42],
    [44, 42],
    [60, 52],
    [74, 47],
    [92, 41],
    [92, 41],
    [92, 41],
    [92, 41],
    [89, 65],
    [89, 65],
    [89, 65],
  ]
  const fmt = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 2 })
  function update({
    intro,
    index,
    t,
    sec,
    W,
    H,
    mode,
    isolated,
    unitScale,
    selection,
    narrow,
    quiet,
  }) {
    let here = path[index].slice()
    if (index > 0 && index !== 4) {
      const f = Math.min(
        1,
        Math.max(0, (sec - [0, 23, 45, 76, 104, 130, 156, 195, 220, 238, 266, 286][index]) / 3),
      )
      here = here.map((x, k) => path[index - 1][k] + (x - path[index - 1][k]) * f)
    }
    if (index === 4) {
      let u = Math.min(1, Math.max(0, (t - 44) / 7))
      here = [60 + 32 * u, 52 - 11 * u]
    }
    $('pin').setAttribute('cx', here[0])
    $('pin').setAttribute('cy', here[1])
    $('place').textContent =
      index === 4 ? (t < 45 ? 'Nuclear side' : t > 49.5 ? 'Cytoplasm' : 'Pore') : marks[index]
    const overview = index === 0 || index === 11
    $('map').classList.toggle('overview', overview)
    if (overview) $('place').textContent = 'Explore route ↗'
    if (mode === 2) return
    const cam = camera()
    const pt = (o, a) => o.localToWorld(a.clone()).project(cam)
    function point(o, a) {
      const v = pt(o, a)
      return [((1 + v.x) * W) / 2, ((1 - v.y) * H) / 2]
    }
    let route = ''
    if (!isolated && ((index === 0 && t < 5.3) || (index === 11 && sec > 294))) {
      const a = point(cast.marker, V()),
        p = point(cast.portal, V()),
        r = point(cast.cluster, V())
      route = 'M' + a.join(' ') + ' Q' + p[0] + ' ' + a[1] + ' ' + p.join(' ') + ' T' + r.join(' ')
    }
    $('routeTrace').setAttribute('d', route)
    let ref,
      unit,
      subject,
      size,
      calibration,
      span,
      mid = V(),
      bar
    let caption = 'At subject depth'
    function surface(o, name, nm) {
      ref = o
      subject = name
      size = nm
      unit = 10
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      mid = o.geometry.boundingBox.getCenter(V())
      span = o.geometry.boundingBox.getSize(V()).x
    }
    if (intro) {
      if (intro.scaled) {
        ref = intro.pin
        unit = 1
        subject = 'Model ruler'
        caption = 'Left femur'
      }
    } else if (isolated) {
      ref = stage
      unit = unitScale * 10
      subject = 'Scale bar'
      caption = 'Structure scale'
    } else if ((index === 0 && t < 5.1) || (index === 11 && sec > 294)) {
      ref = cast.body
      unit = 6.76 / 15000
      size = 15000
      subject = 'Cell diameter'
      span = 6.76
      caption = 'Cell range 12–17 µm'
    } else if (index === 1 || (index === 0 && t > 8 && !quiet)) {
      ref = cast.helix
      unit = 0.385 / 0.34
      subject = 'DNA · 10 base steps'
      size = 3.4
      span = 3.85
      caption = 'Along the helix axis'
    } else if (index === 2 && t > 20 && t < 28) surface(cast.pol, 'Polymerase', 15)
    else if (index === 4 && t < 48.7) {
      ref = cast.gate
      unit = 5 / 120
      subject = 'Pore diameter'
      size = 120
      span = 5
      caption = 'Outer ring · schematic'
    } else if (index === 6) surface(cast.adapter(), 'tRNA · end to end', 7)
    else if ((index === 5 && t >= 56) || index === 7 || (index === 8 && t < 88.4))
      surface(
        index === 8 ? cast.stopLarge : index === 5 ? cast.startLarge : cast.buildLarge,
        'Large subunit',
        28,
      )
    else if (index === 9 && t > 100) {
      ref = cast.fold
      unit = 1.28
      size = 4
      subject = 'β chain'
      caption = 'Folded backbone'
    } else if (index === 10 && t > 111) {
      ref = cast.complex
      mid = V(-13.56, 9.23, -9.8).multiplyScalar(0.128)
      unit = 1.28
      size = 6
      subject = 'Hemoglobin'
      caption = 'Assembled protein'
    }
    let bracket = ''
    if (ref) {
      const center = ref.localToWorld(mid.clone()).applyMatrix4(cam.matrixWorldInverse)
      const lens = cam.isPerspectiveCamera
        ? H / (2 * Math.tan((cam.fov * Math.PI) / 360) * -center.z)
        : H / 9
      const px = lens * cam.zoom * unit * ref.getWorldScale(V()).x
      let limit = Math.min(W * (narrow ? 0.38 : 0.205), 275)
      let n = [
        0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500,
        1000, 2000, 5000, 10000, 20000, 50000, 100000,
      ]
        .filter((a) => a * px < limit)
        .pop()
      if (n && px > 0) {
        bar = n * px
        calibration = fmt(n) + (intro ? ' mm ruler' : ' nm ruler')
        if (span && !narrow && settings.scale && !selection && index !== 6) {
          let a = point(ref, mid.clone().add(V(-span / 2, 0, 0))),
            b = point(ref, mid.clone().add(V(span / 2, 0, 0)))
          let y =
            index === 0 || index === 11
              ? Math.max(a[1], b[1]) + Math.abs(a[0] - b[0]) * 0.5 + 12
              : Math.max(a[1], b[1]) + Math.min(148, bar * 0.73)
          let x1 = Math.min(a[0], b[0]),
            x2 = Math.max(a[0], b[0])
          if (x1 > W * 0.33 && x2 < W * 0.96 && x2 - x1 > 75 && y < H * 0.72 && y > H * 0.25) {
            bracket = 'M' + x1 + ' ' + (y - 7) + 'v7H' + x2 + 'v-7'
            $('spanLabel').setAttribute('x', (x1 + x2) / 2)
            $('spanLabel').setAttribute('y', y + 17)
            $('spanLabel').textContent = '≈ ' + fmt(size) + ' nm'
          }
        }
      }
    }
    if (!bar && intro) {
      subject = 'Marrow'
      calibration = 'Enlargement'
      caption = 'Scale changes'
    } else if (!bar && index === 4 && t > 49.5) {
      subject = 'Message'
      calibration = 'Cytoplasm'
      caption = 'Changing scale'
    } else if (!bar) {
      subject = [
        'Cell diameter',
        'DNA · 10 steps',
        'Polymerase',
        'RNA segments',
        'Pore diameter',
        'Large subunit',
        'tRNA · end to end',
        'Large subunit',
        'Large subunit',
        'Folded β chain',
        'Hemoglobin',
        'Cell diameter',
      ][index]
      size = [15000, 3.4, 15, null, 120, 28, 7, 28, 28, 4, 6, 15000][index]
      caption = index === 3 ? 'Exons and introns shortened' : 'Changing scale'
      calibration = 'Reference only'
    }
    $('bracket').setAttribute('d', bracket)
    if (!bracket) $('spanLabel').textContent = ''
    $('ticks').style.width = (bar || 0) + 'px'
    $('ticks').hidden = !bar
    $('dimension').textContent = size
      ? '≈ ' + fmt(size) + ' nm'
      : bar
        ? calibration.replace(' ruler', '')
        : 'Schematic'
    $('subject').textContent = subject
    $('scaleCaption').textContent =
      bar && intro
        ? 'Reference at femur depth'
        : bar && !size
          ? 'At the center of the model'
          : calibration + ' · ' + caption
  }
  return update
}
