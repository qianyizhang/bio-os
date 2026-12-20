import { T, V, mesh, merge, grid, stain, tissue, seed, ease, mix, tau, PI, sin, cos } from './art.js'

// The foot of each fold flares out tangent to the same rolling mucosa.
// A curved axis, a turning cross section and a rounded crown vary together.
function bed(x, z) {
  return (
    -2.89 +
    0.3 * sin(0.72 * x + 0.29 * z) +
    0.19 * sin(0.84 * z - 0.54 * x) +
    0.075 * cos(2.3 * x + 1.4 * z)
  )
}
function fold(x, z, height, width, depth, lean, turn, phase) {
  const floor = bed(x, z),
    end = height - 0.95 * width
  return (a, v, inset = 0) => {
    const crown = (PI / 2) * Math.max(0, (v - 0.74) / 0.26)
    const h = Math.min(1, v / 0.74)
    const root = 1 - ease(v, 0, 0.24)
    const angle = turn + 0.21 * sin(4 * v + phase) + 0.12 * v
    const lobe =
      0.109 * sin(3 * a + phase + v * 3) +
      0.068 * cos(5 * a - 3 * v + phase) +
      0.022 * sin(9 * a + 4 * v + phase) +
      0.018 * sin(12 * a + 4 * v + sin(3 * a))
    const swell = 1 + 0.07 * sin(7 * v + phase) + 0.22 * (1 - v) + 0.32 * root + 0.29 * root ** 8
    const r = (swell + cos(crown) * lobe) * cos(crown)
    const X = sin(a) * r * (width - inset)
    const Z = cos(a) * r * (depth - inset) + 0.24 * X * X * sin(phase + 2 * v)
    const px = x + X * cos(angle) + Z * sin(angle) + lean * h * h + 0.22 * sin(5 * v + phase) * h
    const pz = z + Z * cos(angle) - X * sin(angle) + 0.18 * sin(5.2 * v + phase) * h
    const py =
      mix(floor, bed(px, pz), root) +
      end * h * (1 - 0.87 * root ** 5) +
      (0.95 * width - inset) * sin(crown) +
      0.29 * X * sin(phase + v * 6) * h +
      0.15 * Z * cos(phase + 2 * v) * h -
      0.043 * root ** 9
    return V(px, py, pz)
  }
}

export function landscape(parent) {
  const random = seed(712)
  const shade = new T.Color('#602636')
  const ground = stain(
    grid(113, 87, (u, v) => {
      const x = (u - 0.5) * 48,
        z = 16 - 44 * v
      return [x, bed(x, z), z]
    }),
    (u, v) => shade.clone().multiplyScalar(0.54 + 0.082 * sin(56 * u - 18 * v)),
  )
  const folds = [ground]
  for (let j = -6; j <= 3; j++) {
    for (let i = -6; i <= 6; i++) {
      if ((j === 0 && i === 0) || (j === 1 && Math.abs(i) < 2) || (j >= 2 && Math.abs(i) > 4)) continue
      const x =
        i * 2.34 +
        0.82 * sin(3.8 * j) +
        0.54 * (random() - 0.5) +
        (j >= 2 && Math.abs(i) <= 1 ? (i === 1 ? 0.65 : -0.66) : 0)
      const z = j * 2.12 - 1.03 + 0.78 * (random() - 0.5)
      const width = 0.83 + random() * 0.51
      const height =
        j >= 2
          ? 1.85 + 0.72 * random() + 0.49 * sin(x * 1.24 + z) - (Math.abs(x) < 2.52 ? 0.68 : 0)
          : 3.11 +
            1.37 * random() +
            0.38 * sin(x * 1.21 + z * 0.68) +
            (j <= -2 ? 0.31 : 0) -
            (j === 1 ? 0.86 : 0)
      const curl = fold(
        x,
        z,
        height,
        width,
        0.51 + 0.29 * random(),
        1.13 * (random() - 0.5),
        1.34 * (random() - 0.5),
        random() * tau,
      )
      const blush = new T.Color('#a8454e').lerp(new T.Color('#d9755d'), random() * 0.83)
      const distance = 0.78 - 0.53 * ease(-z, 0, 9) - 0.24 * ease(z, 1, 5)
      // Spend faces near the selected fold. The rest stays outside
      // the focal plane, including during the magnified approach.
      const d = Math.hypot(x, z)
      const [around, rows] = d < 4 ? [44, 30] : d < 8 ? [27, 20] : [16, 12]
      const g = grid(around, rows, (u, v) => curl(u * tau + PI, v))
      const tone = new T.Color()
      folds.push(
        stain(g, (u, v) => {
          if (u === 0)
            tone
              .copy(shade)
              .lerp(blush, ease(v, 0.03, 0.88))
              .multiplyScalar(mix(0.54, distance * (0.61 + 0.58 * ease(v, 0.46, 1)), ease(v, 0, 0.21)))
          return tone
        }),
      )
    }
  }
  merge(
    parent,
    tissue('#ffffff', {
      vertexColors: true,
      texture: 2.3,
      soft: true,
      rim: 0.24,
      shine: 22,
      specular: 0x1e1317,
    }),
    folds,
  )
}

// Resolve cell boundaries only in the magnified neighbourhood. The tissue
// coordinates also anchor the label and the bases of the microvilli.
function lining(center, accent) {
  const mat = tissue('#ffffff', {
    vertexColors: true,
    texture: 3.2,
    soft: true,
    rim: 0.38,
    shine: 25,
    specular: 0x301e19,
  })
  const base = mat.onBeforeCompile
  const close = { value: 0 },
    select = { value: 0 }
  mat.customProgramCacheKey = () => 'villus-lining'
  mat.onBeforeCompile = (s) => {
    base(s)
    Object.assign(s.uniforms, {
      site: { value: center },
      accent: { value: new T.Color(accent) },
      closer: close,
      selected: select,
    })
    s.fragmentShader =
      `
      uniform vec3 site,accent;
      uniform float closer,selected;
      vec2 jitter(vec2 id){
        vec2 h=vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)));
        return .26*sin(23.*sin(h));
      }
      ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 delta=surfacePos-site;
        float relief=0.;
        float neighbourhood=1.-smoothstep(.33,1.35,length(delta));
        if(neighbourhood>.001){
          vec2 q=delta.xy*vec2(3.14,3.34);
          q+=.068*sin(4.*q.yx+sin(q*4.));
          vec2 cell=floor(q+.5);
          vec2 nearest=vec2(10.);
          float featured=0.;
          for (int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
            vec2 id=cell+vec2(i,j);
            vec2 d=q-id-jitter(id);
            float dist=dot(d,d);
            if(dist<nearest.x){
              nearest.y=nearest.x;
              nearest.x=dist;
              featured=1.-step(.1,dot(id,id));
            } else nearest.y=min(nearest.y,dist);
          }
          float gap=nearest.y-nearest.x;
          float junction=1.-smoothstep(.0,.16,gap);
          float mask=featured*smoothstep(.01,.14,gap)*selected;
          relief=neighbourhood*closer*(.014*(1.-smoothstep(.08,.7,nearest.x))-.006*junction-.008*nearest.x);
          diffuseColor.rgb=mix(diffuseColor.rgb,accent*(1.32-.74*nearest.x),mask);
          diffuseColor.rgb+=vec3(.17,.09,.039)*mask*neighbourhood*smoothstep(.13,.33,nearest.x);
          diffuseColor.rgb*=1.-closer*neighbourhood*(.23*nearest.x+.34*junction);
          diffuseColor.rgb+=closer*neighbourhood*vec3(.105,.067,.035)*smoothstep(.04,.11,gap)*junction;
        }`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
          #include <normal_fragment_maps>
          nap+=relief;`,
        )
  }
  return { mat, close, select }
}

export function projection(parent, accent) {
  const at = fold(0, 0, 5.4, 1.02, 0.91, -0.14, 0, 1.55)
  const A = 0.095,
    H = 0.696
  const primary = at(A, H)
  const side = at(A + 0.001, H)
    .sub(primary)
    .normalize()
  const axis = at(A, H + 0.001)
    .sub(primary)
    .normalize()
  const normal = V().crossVectors(side, axis).normalize()
  const tip = primary.clone().addScaledVector(normal, 0.116)
  const { mat, close, select } = lining(primary, accent)
  const shade = new T.Color('#602636'),
    salmon = new T.Color('#f48960'),
    gold = new T.Color('#ffbd82')
  const coat = stain(grid(96, 120), (_, v) =>
    shade
      .clone()
      .multiplyScalar(0.54)
      .lerp(salmon, ease(v, 0.036, 0.54))
      .lerp(gold, ease(v, 0.47, 1) * 0.8),
  )
  mesh(parent, coat, mat)
  const inside = stain(grid(64, 120, undefined, true), (_, v) =>
    shade.clone().lerp(new T.Color('#a44a51'), 0.29 + 0.49 * v),
  )
  mesh(
    parent,
    inside,
    tissue('#ffffff', { soft: true, vertexColors: true, texture: 3, shine: 18, rim: 0.1 }),
  )
  const rimColor = new T.Color('#f5a476')
  const rimMat = tissue('#ffffff', { vertexColors: true, soft: true, texture: 3, side: T.DoubleSide })
  const rim = [-1, 1].map(() =>
    mesh(
      parent,
      stain(grid(12, 120), (u, v) =>
        rimColor
          .clone()
          .lerp(new T.Color('#ffe2a4'), 1 - ease(u, 0, 0.17))
          .lerp(new T.Color('#9a4243'), ease(u, 0.7, 1))
          .multiplyScalar(1 + 0.09 * sin(v * 143 + u * 0.51 + sin(v * 20))),
      ),
      rimMat,
    ),
  )
  let last
  function section(open, detail, highlight) {
    close.value = 0.38 + 0.62 * detail
    select.value = highlight
    if (open === last) return
    last = open
    const edge = (v) => {
      const h = Math.min(1, Math.max(0, Math.min((v - 0.15) / 0.19, (0.95 - v) / 0.18)))
      return open * 1.09 * Math.sqrt(1 - (1 - h) ** 2)
    }
    const azimuth = (u, v) => mix(edge(v), tau - edge(v), u)
    coat.reshape((u, v) => at(azimuth(u, v), v))
    inside.reshape((u, v) => at(azimuth(u, v), v, 0.216))
    // Weld the light across the seam wherever the wall is still closed.
    for (const [sheet, stride] of [
      [coat, 97],
      [inside, 65],
    ]) {
      const normals = sheet.attributes.normal
      for (let j = 0; j <= 120; j++) {
        if (edge(j / 120) > 0) continue
        const a = j * stride,
          b = a + stride - 1
        const n = V()
          .fromBufferAttribute(normals, a)
          .add(V().fromBufferAttribute(normals, b))
          .normalize()
        normals.setXYZ(a, n.x, n.y, n.z)
        normals.setXYZ(b, n.x, n.y, n.z)
      }
    }
    rim.forEach((m, i) => {
      m.visible = open > 0
      if (open)
        m.geometry.reshape((u, v) =>
          at((i ? 1 : -1) * (edge(v) * (1 - 0.025 * sin(PI * u))), v, 0.216 * u),
        )
    })
  }
  return { primary, tip, normal, side, section, at: (a, v) => at(A + a, H + v), apex: at(0, 0.973) }
}

// The cross section follows the two sides of the selected cell. The apical
// lip rolls over into the distance, and adjacent cells share their joins.
export function epithelium(parent, slot) {
  const base = new T.Color('#954056'),
    warm = new T.Color('#d57a60')
  const lip = new T.Color(slot ? '#ffc181' : '#fa987b')
  const material = tissue('#ffffff', {
    vertexColors: true,
    side: T.DoubleSide,
    soft: true,
    texture: 2.8,
    shine: 39,
  })
  const n = slot ? 6 : 12
  for (const sign of [-1, 1]) {
    const g = grid(32 * n, 88, (u, v) => {
      const a = PI * 0.5 * (1 - ease(v, 0.11, 0.22))
      const b = PI * 0.5 * ease(v, 0.78, 0.89)
      const h = ease(v, 0.14, 0.86)
      const k = u * n + 0.5 * Number(!slot)
      const x = 1.68 * u * n
      const edge = (0.5 + 0.5 * cos(k * tau)) ** 6
      const dx = (1 - Math.exp(-x)) * (0.19 * sin(x * 1.5 + 2 * h) + 0.082 * cos(x * 2.6 - 5 * h))
      const z = -6 * (1 - ease(v, 0, 0.122) + ease(v, 0.87, 1))
      const curl = slot ? Math.exp(-4 * x) * (0.55 + 0.41 * slot.radius(h)) : 0
      const y =
        4.77 * h -
        2.34 +
        0.17 * (sin(b) - sin(a)) +
        0.078 * sin(0.97 * x * sign + 0.89 * z) +
        0.05 * sin(2.7 * x * sign + z * 1.18) -
        0.06 * edge * (2 * h - 1)
      const flank =
        0.17 +
        0.099 * sin(1.46 * x * sign + 3.16 * h) +
        0.056 * cos(2.67 * x * sign - 5 * h) -
        0.074 * edge
      const gap = slot ? (0.949 * slot.radius(h) * sign + slot.center(h)) * Math.exp(-0.39 * x) : 0
      return [sign * (x + dx) + gap, y, flank + z - curl - 0.32 * (1 - cos(a)) - 0.3 * (1 - cos(b))]
    })
    stain(g, (u, v) => {
      const k = u * n + 0.5 * Number(!slot)
      const edge = (0.5 + 0.5 * cos(tau * k)) ** 6
      const body = base
        .clone()
        .lerp(warm, ease(v, 0.17, 0.65))
        .lerp(lip, ease(v, 0.727, 0.82))
      const shade = 0.85 + 0.077 * sin(4 * k + 0.7 * sign) + 0.088 * sin(7 * k + v * 6) - 0.21 * edge
      const shadow =
        (slot ? 0.62 + 0.38 * ease(u, 0, 0.21) : 1) *
        (0.42 + 0.58 * ease(v, 0.05, 0.19)) *
        (1 - 0.56 * ease(v, 0.89, 1))
      return body.multiplyScalar(shade * shadow)
    })
    mesh(parent, g, material)
  }
}
