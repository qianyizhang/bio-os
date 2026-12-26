import {
  T,
  V,
  group,
  mesh,
  ell,
  ring,
  tube,
  bar,
  light,
  tissue,
  seed,
  shot,
  ease,
  appear,
  sin,
  cos,
  PI,
  tau,
  mint,
  gold,
  sky,
  world,
} from '../../../journeys/source/metabolism/art.js'
import { caption } from '../art/caption.js'
import { cytochrome } from '../art/proteins.js'
import { strand, factor } from '../art/strand.js'
import { pineCone } from '../chase/cone.js'
import { choose } from '../source/language.js'

// A long strip light and a warm return card reflected in the curved
// glass. Grazing angles catch the edge while the middle stays clear.
function glassFinish() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 axis, sight;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        sight=-p.xyz;
        axis=normalMatrix*normal;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 axis, sight;
      float softbox(float x, float spread){
        return exp(-x*x/spread);
      }
      void main(){
        vec3 n=normalize(axis), v=normalize(sight);
        vec3 r=reflect(-v,n);
        float edge=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
        float left=softbox(r.x+.82,.006)+.45*softbox(r.x+.92,.025);
        float right=softbox(r.x-.69,.0012)+.42*softbox(r.x-.84,.003);
        float height=.58+.42*smoothstep(-.58,.45,r.y);
        float shine=(left+right)*height*smoothstep(-.83,-.28,r.z);
        float lip=softbox(n.y+.74,.019);
        vec3 tint=mix(vec3(.23,.69,.97),vec3(.88,.98,1.),clamp(shine+edge,0.,1.));
        float alpha=.028+.74*edge+.24*shine+.085*lip;
        gl_FragColor=vec4(tint,alpha*(gl_FrontFacing?1.:.38));
        #include <colorspace_fragment>
      }`,
  })
}
function glass(parent, x, liquid) {
  const g = group(parent, x, 0, 0)
  const shell = group(g)
  const bowl = Array.from({ length: 25 }, (_, i) => {
    const a = (PI * i) / 48
    return new T.Vector2(0.74 * sin(a), -1.21 - 0.74 * cos(a))
  })
  const jacket = mesh(
    shell,
    new T.LatheGeometry(
      [
        ...bowl,
        new T.Vector2(0.74, 1.8),
        new T.Vector2(0.742, 1.865),
        new T.Vector2(0.755, 1.9),
        new T.Vector2(0.786, 1.93),
        new T.Vector2(0.783, 1.97),
        new T.Vector2(0.753, 1.99),
        new T.Vector2(0.72, 1.96),
        new T.Vector2(0.702, 1.91),
      ],
      96,
    ),
    glassFinish(),
  )
  jacket.renderOrder = 5
  for (const [y, r] of [
    [1.987, 0.76],
    [1.934, 0.789],
    [1.917, 0.719],
  ]) {
    ring(
      shell,
      tissue('#a3deef', { opacity: 0.55, rim: 1.4, shine: 95 }),
      [0, y, 0],
      r,
      0.009,
    ).rotation.x = PI / 2
  }
  if (liquid) {
    const water = mesh(
      shell,
      new T.LatheGeometry(
        [
          ...bowl,
          new T.Vector2(0.74, 0.59),
          new T.Vector2(0.726, 0.546),
          new T.Vector2(0.69, 0.527),
          new T.Vector2(0.6, 0.52),
          new T.Vector2(0, 0.52),
        ],
        96,
      ),
      tissue('#119f96', { opacity: 0.19, side: T.DoubleSide, shine: 89, rim: 0.73 }),
    )
    water.scale.setScalar(0.966)
    ring(
      shell,
      tissue('#6eead3', { opacity: 0.74, glow: 0.27 }),
      [0, 0.528, 0],
      0.698,
      0.01,
    ).rotation.x = PI / 2
    ring(shell, tissue('#9ef8ee', { opacity: 0.57 }), [0, 0.542, 0], 0.709, 0.006).rotation.x =
      PI / 2
    const rng = seed(87)
    for (let i = 0; i < 76; i++) {
      const a = i * 2.4,
        r = 0.6 * Math.sqrt(rng())
      ell(
        shell,
        i % 3 ? '#7cd3c8' : '#b99ae5',
        [r * cos(a), rng() * 1.91 - 1.47, r * sin(a)],
        0.008 + rng() ** 2 * 0.021,
      )
    }
  }
  if (!liquid) {
    const column = mesh(
      shell,
      new T.LatheGeometry(
        [...bowl, new T.Vector2(0.74, 1.63), new T.Vector2(0.66, 1.57), new T.Vector2(0, 1.57)],
        72,
      ),
      tissue('#368dac', { opacity: 0.12, rim: 0.9, side: T.DoubleSide }),
    )
    column.scale.setScalar(0.96)
  }
  return { g, shell }
}

function assay(root, action) {
  const single = action === 'extract',
    restore = action === 'restore'
  const samples = (single ? [0] : [-1.36, 1.36]).map((x, i) => {
    const { g, shell } = glass(root, x, true)
    const protein = cytochrome(g).g
    protein.traverse((o) => {
      if (o.isMesh && o.material.side === T.DoubleSide) o.material.color.set('#ff513c')
    })
    const label = (en, zh, color) => caption(g, choose(en, zh), [0, -2.34, 0], 0.39, color)
    const active = label(
      restore && i ? 'Restored' : 'Active',
      restore && i ? '活性恢复' : '有活性',
      '#8ef5da',
    )
    const low = label('Less active', '活性减弱', '#ffcf98')
    const glow = light(g, mint, 3.1, [0, -0.56, -0.4], 0.32)
    return { g, shell, protein, active, low, glow }
  })
  return (t, { experiment, variant, settings, reduce }) => {
    // The left tube stays the reference. In the add-back shot it begins
    // depleted, so the label must track the right tube even during arrival.
    const adding = restore && (!experiment || variant === 1)
    const change = experiment ? 1 : adding ? ease(t, 10, 21) : ease(t, 14, 23)
    const time = reduce || !settings.activity ? 0 : t
    for (const [i, s] of samples.entries()) {
      const present = adding ? i * change : 1 - i * change
      const show = !single && (experiment || !i || t >= (restore ? 25 : 24))
      s.active.visible = show && present > 0.5
      s.low.visible = show && present <= 0.5
      s.glow.material.opacity = 0.05 + present * 0.17
      s.shell.visible = settings.anatomy
      s.protein.rotation.set(0.31 * sin(time * 0.25), time * 0.23, 0.2)
      s.protein.position.set(
        0.06 * cos(time * 0.33),
        -0.51 + 0.09 * sin(time * 0.49) + 0.86 * (1 - present),
        0.04,
      )
      appear(s.protein, present, 0.031)
    }
    const last = samples.at(-1)
    const pose = single
      ? shot(t, [
          [0, [0, -0.2, 0], 6.8, 0.38, 0.17],
          [12, [0, -0.57, 0], 4.3, -0.18, 0.1],
          [23, [0, -0.51, 0], 2.2, 0.08, 0.03],
          [36, [0, -0.51, 0], 1.58, 0.31, -0.1],
        ])
      : shot(t, [
          [0, [0, -0.24, 0], 8.55, -0.16, 0.12],
          [23, [0, -0.26, 0], 7.98, 0, 0.055],
          [51, [0, -0.23, 0], 8.3, 0.08, 0.1],
        ])
    return {
      ...pose,
      tint: '#124055',
      marks: {
        extract: world(last.g, [0, -1.06, 0]),
        cyt: adding ? last.protein : samples[0].protein,
      },
      strip: choose('Cell-free extract · dATP present', '无细胞提取液 · 含 dATP'),
    }
  }
}
export const extract = (root) => assay(root, 'extract')
export const remove = (root) => assay(root, 'remove')
export const restore = (root) => assay(root, 'restore')

// The first crest and the two continuations occupy the same axes. The
// dashed alternatives are guesses. Neither curve interpolates assay data.
function plot(root, reveal) {
  const frame = group(root)
  const point = (u) => V(2.08 * (u - 1.5), 1.12 * sin(tau * u), 0)
  for (let i = 0; i <= 3; i++) {
    const x = point(i).x
    bar(frame, '#396175', [x, -1.55, -0.2], [x, 1.54, -0.2], 0.011)
    if (i) caption(frame, choose('Day ' + i, '第 ' + i + ' 天'), [x - 1.04, -1.92, 0], 0.37)
  }
  caption(
    frame,
    choose('Fraction of KaiC with phosphate', '带磷酸基团的 KaiC 比例'),
    [0, 2.01, 0],
    0.425,
  )
  bar(frame, '#427b94', [-3.12, -1.54, 0], [3.12, -1.54, 0], 0.018)
  const line = tube(
    root,
    tissue(mint, { glow: 0.32 }),
    Array.from({ length: 181 }, (_, i) => point(i / 60)),
    0.042,
    240,
    8,
  )
  // The moving point belongs at the visible end of the swept tube.
  const tracePath = line.userData.path
  const cursor = ell(root, '#fbffcb', V(), 0.084)
  light(cursor, '#7cfbd2', 8)
  const options = [gold, mint].map((color, i) => {
    const g = group(root)
    for (let n = 0; n < 32; n++) {
      const p = point(1 + n / 16),
        q = point(1 + (n + 0.6) / 16)
      if (!i) p.y = q.y = 0
      bar(g, color, p, q, 0.027)
    }
    return g
  })
  return (t, { experiment, variant, settings }) => {
    const u = reveal
      ? 1 + ease(t, 3, 21) + ease(t, 21, 36)
      : experiment
        ? 1
        : 0.04 + 0.96 * ease(t, 0, 18)
    line.geometry.setDrawRange(0, Math.ceil(u * 80) * 48)
    cursor.position.copy(tracePath.getPointAt(u / 3))
    options.forEach((g, i) => (g.visible = !reveal && (experiment ? variant === i : t >= 24)))
    frame.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [-0.09, 0, 0], 8.3, -0.12, 0.09],
        [25, [0, 0, 0], 8.3, 0, 0],
        [62, [0, 0, 0], 8.35, 0.08, 0.05],
      ]),
      marks: { rhythm: cursor },
      tint: '#113847',
      dust: false,
      strip: reveal
        ? choose('Schematic rhythm · about one day', '节律示意 · 周期约一天')
        : choose('Solid · first cycle   /   Dashed · predictions', '实线为首个周期 · 虚线为预测'),
    }
  }
}
export const predict = (root) => plot(root, false)
export const rhythm = (root) => plot(root, true)

function duplex(root, x, y, scale) {
  const g = group(root, x, y, 0)
  g.scale.setScalar(scale)
  const rails = [-1, 1].map((side) => {
    const p = Array.from({ length: 70 }, (_, i) =>
      V((i - 34.5) * 0.045, side * 0.31 * cos(i * 0.145), side * 0.31 * sin(i * 0.145)),
    )
    const mat = tissue(sky, { glow: 0.24, shine: 60, rim: 0.62 })
    const rail = tube(g, mat, p, 0.073, 80)
    for (let i = 2; i < p.length; i += 4) bar(g, mat, p[i], V(p[i].x, 0, 0), 0.032)
    return rail
  })
  return { g, rails }
}
export function pairs(root) {
  const left = duplex(root, -1.95, 0, 1)
  const right = duplex(root, 1.95, 0, 1)
  const a = caption(root, choose('Together', '在一起'), [0, -1.53, 0], 0.46)
  const b = caption(root, choose('Separated', '分开'), [0, -1.53, 0], 0.46)
  return (t, { experiment, variant, reduce }) => {
    const apart = experiment ? variant : ease(t, 22, 30)
    const add = experiment ? 1 : ease(t, 7, 13)
    left.g.position.x = -1.95 * add
    left.g.rotation.x = right.g.rotation.x = reduce ? 0 : t * 0.16
    appear(right.g, add)
    left.rails[0].material.color.set(sky).lerp(new T.Color(gold), apart)
    right.rails[0].material.color.set(gold)
    right.rails[1].material.color.set(gold).lerp(new T.Color(sky), apart)
    a.visible = add === 1 && apart < 0.5
    b.visible = apart >= 0.5
    return {
      ...shot(t, [
        [0, [0, 0, 0], 5.1, 0.24, 0.14],
        [12, [0, 0, 0], 10.45, 0, 0.08],
        [52, [0, 0, 0], 10.8, 0.05, -0.06],
      ]),
      marks: { parent: left.g, copy: right.g },
      tint: '#162f50',
      strip: 'Blue · parental | Gold · new',
    }
  }
}
function generations(root, second) {
  const samples = [-2.3, 0, 2.3].map((x, i) => {
    const { g, shell } = glass(root, x, false)
    const band = (y, color) =>
      mesh(g, new T.CylinderGeometry(0.711, 0.711, 0.073, 60), tissue(color, { glow: 0.45 }), [
        0,
        y,
        0,
      ])
    const mark = band(i ? 0 : -1.09, i ? mint : sky)
    if (i === 2) band(1.09, gold)
    const glint = light(mark, i ? mint : sky, 2.6, [0, 0, 0], 0.24)
    glint.scale.y = 0.74
    caption(
      g,
      [choose('Heavy', '重'), choose('Round 1', '第一代'), choose('Round 2', '第二代')][i],
      [0, -2.4, 0],
      0.37,
    )
    return { g, mark, shell }
  })
  const copies = group(root)
  for (let i = 0; i < 4; i++) {
    const { rails } = duplex(copies, 0, [1.36, 0.88, 0.24, -0.24][i], 0.49)
    rails[0].material.color.set(i < 2 ? gold : sky)
    rails[1].material.color.set(gold)
  }
  return (t, { settings }) => {
    const show = second ? ease(t, 7, 14) : ease(t, 18, 26)
    samples[1].g.visible = second || show > 0
    samples[1].mark.visible = second || show === 1
    samples[2].g.visible = second && show === 1
    for (const s of samples) s.shell.visible = settings.anatomy
    const split = second ? ease(t, 21, 29) : 0
    copies.position.x = 4.3
    appear(copies, split)
    const target = second ? (show === 1 ? 2 : 1) : show === 1 ? 1 : 0
    return {
      ...(second
        ? shot(t, [
            [0, [-1.1, -0.24, 0], 8.4, -0.05, 0.09],
            [13, [0, -0.24, 0], 9.8, 0.04, 0.07],
            [29, [1, -0.24, 0], 12.7, 0, 0.04],
            [57, [1, -0.24, 0], 12.25, -0.04, 0.08],
          ])
        : shot(t, [
            [0, [-2.3, 0, 0], 8.62, -0.13, 0.12],
            [23, [-1.16, -0.24, 0], 8.9, 0.1, 0.06],
            [57, [-1.16, -0.24, 0], 8.4, 0, 0.05],
          ])),
      marks: { band: samples[target].mark },
      tint: '#11354b',
      strip: choose('DNA density · lighter above', 'DNA 密度 · 上轻下重'),
    }
  }
}
export const first = (root) => generations(root, false)
export const second = (root) => generations(root, true)

function contacts(root, division) {
  const rows = [1, -1].map((side, i) => {
    const { g } = strand(root, 24)
    g.position.y = side * 1.32
    const halo = ring(g, gold, [0, 0, 0], 0.68, 0.04)
    halo.rotation.y = 1.14
    const fox = factor(g, mint, i + 1)
    return { g, halo, fox }
  })
  return (t, { experiment, variant, reduce }) => {
    const change = experiment ? variant : division ? ease(t, 9, 19) : 0
    for (const [i, r] of rows.entries()) {
      const lose = i ? 0 : change
      r.fox.position.set(0.02 - 1.25 * lose, 0.42 + 0.83 * lose, 0.38 + 0.41 * lose)
      r.fox.rotation.y = reduce ? 0 : 0.14 * sin(t * 0.47)
      appear(r.fox, 1 - lose, 0.66)
      r.g.rotation.z = (i ? 1 : -1) * change * 0.11
    }
    return {
      ...shot(t, [
        [0, [0, 0.12, 0], 9.32, -0.22, 0.12],
        [19, [0, 0.21, 0], 8.59, 0.03, 0.06],
        [52, [0, 0.14, 0], 9.19, 0.17, 0.04],
      ]),
      tint: '#26204d',
      marks: { site: rows[0].halo, fox: rows[1].fox },
      strip: 'Human HUH7 cells · illustrative contacts',
    }
  }
}
export const sites = (root) => contacts(root, false)
export const contact = (root) => contacts(root, true)

export function seeds(root) {
  const trees = [-1, 1].map((side, i) => {
    const cone = pineCone(root)
    cone.g.position.set(side * 1.92, 0.55, 0)
    cone.g.scale.setScalar(0.87)
    const row = group(root, side * 1.92, -1.74, 0)
    const kernels = Array.from({ length: 4 }, (_, j) => {
      const k = ell(
        row,
        tissue('#e8ca81', { texture: 6 }),
        [(j - 1.5) * 0.43, 0, 0],
        0.13,
        0.22,
        0.105,
      )
      k.rotation.z = 0.48
      return k
    })
    const count = caption(
      row,
      choose(i ? '3 left' : '1 left', i ? '剩 3 粒' : '剩 1 粒'),
      [0, -0.64, 0],
      0.38,
    )
    return { cone, kernels, count }
  })
  return (t, { settings }) => {
    for (const [i, { cone, kernels, count }] of trees.entries()) {
      const lift = ease(t, 6, 12) * (i ? 0.22 : 1)
      cone.pose(lift)
      cone.g.rotation.y = -0.24 + lift * 0.27
      cone.layer.visible = settings.anatomy
      for (const [j, k] of kernels.entries()) {
        const take = j < (i ? 1 : 3) ? ease(t, 10 + j * 2, 13 + j * 2) : 0
        k.position.y = take * 0.84
        k.visible = take < 1
        k.scale.set(0.13, 0.22, 0.105).multiplyScalar(1 - take)
      }
      count.visible = t > 17
    }
    return {
      ...shot(t, [
        [0, [0, 0.04, 0], 9.2, -0.12, 0.19],
        [15, [0, -0.16, 0], 9.65, 0, 0.04],
        [43, [0, 0, 0], 9.6, 0.1, 0.11],
      ]),
      marks: { cone: trees[0].cone.focus, seed: trees[1].kernels[3] },
      tint: '#243e36',
      strip: choose('Illustration · four seeds per side at first', '示意 · 两侧起初各四粒种子'),
    }
  }
}

// Keep the seal in view when the bypass is revealed. Follow one marked
// cell through inversion using the sheet's own moving point of attachment.
export function retime(make, name, offset, rate) {
  return (root) => {
    const run = make(root)
    const guide = name === 'inversion' && group(root)
    if (guide) {
      ell(guide, '#fff0ae', V(), 0.087)
      light(guide, gold, 0.9, V(), 0.9)
    }
    return (t, state) => {
      const frame = run(offset + t * rate, state)
      if (name === 'leak') {
        frame.span = Math.max(frame.span, 18.8)
        frame.target.y = Math.max(frame.target.y, 2.5)
      }
      if (guide) {
        guide.visible = state.settings.activity
        guide.position.copy(root.worldToLocal(world(frame.marks.sheet)))
        frame.span *= 0.9
      }
      return frame
    }
  }
}
