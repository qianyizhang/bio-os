// Isolate the prepared input. Scene cameras, explanatory motion and clocks
// are deliberately absent. The second angle uses one neutral material.
import { T, V, group, ell } from '../metabolism/art.js'
import { abdomen } from '../metabolism/abdomen.js'
import { protein } from '../metabolism/molecules.js'
import { bilayer } from '../metabolism/membrane.js'
import { packedCell } from '../metabolism/packing.js'
import { nucleosome } from '../cycle/molecules.js'
import { mitochondrion } from '../shared/mitochondrion.js'
import { disc } from '../rbc/geometry.js'
import { surfaceGeometry } from '../shared/density.js'
import { trace, cytochrome } from '../../../collections/what-is-life/art/proteins.js'
import { motor } from '../../../collections/what-is-life/turbine/machines.js'
import { mitoribosome } from '../../../collections/what-is-life/partners/organelles.js'
import { kaiC } from '../../../collections/what-is-life/clock/actors.js'
import { complex } from '../../../collections/what-is-life/death/proteins.js'
import { duplex } from '../../../collections/what-is-life/crystal/letters.js'

const palette = ['#5ccfbe', '#e28961', '#807fd3', '#edbf61', '#e77083', '#71afe0', '#cb88c5']
const shade = (i) => palette[i % palette.length]
function surface(root, data, i) {
  root.add(
    new T.Mesh(
      surfaceGeometry(data),
      new T.MeshPhongMaterial({ color: shade(i), side: T.DoubleSide }),
    ),
  )
}

function subject(key, data) {
  const root = new T.Group()
  switch (key) {
    case 'abdomen': {
      const { pieces } = abdomen(new T.Group())
      for (const part of [
        'pancreas',
        'liver',
        'portal_vein',
        'stomach',
        'gallbladder',
        'spleen',
        'aorta',
      ]) {
        const m = pieces[part]
        m.name = part
        const context = ['stomach', 'liver'].includes(part)
        m.material = new T.MeshPhongMaterial({
          color: m.material.color, transparent: context, opacity: context ? 0.18 : 1, depthWrite: !context
        })
        root.add(m)
      }
      root.rotation.y = 0.12
      break
    }
    case 'mitochondrion':
      mitochondrion(root)
      break
    case 'membrane':
      bilayer(root, { wide: 10, slots: [[0, 0.85]] })
      break
    case 'packed-cell': {
      const cells = [
        [0, 0, 0],
        [1.7, 0.3, -0.25],
        [0.65, 1.5, 0],
        [0.85, -1.46, 0.15],
      ].map((p) => ({ p: V(...p), r: 0.84 }))
      cells.forEach((cell, i) => {
        const m = new T.Mesh(
          packedCell(cell, cells, new T.Color(shade(i))),
          new T.MeshPhongMaterial({ vertexColors: true }),
        )
        m.position.copy(cell.p)
        root.add(m)
      })
      break
    }
    case 'red-cell':
      disc(root).rotation.x = 0.68
      break
    case '6ZPO':
    case '6FKF':
    case 'synthase': {
      const m = motor(root, key === '6FKF')
      m.pose(1.8, key !== 'synthase')
      break
    }
    case '1tf7':
      kaiC(root).pose(1)
      break
    case '1bna':
      duplex(root)
      break
    case '3J9M':
      mitoribosome(root).pose(2)
      break
    case '3JBT':
      complex(root)
      break
    case '1HRC':
      cytochrome(root)
      break
    case '5GUP':
      for (const [e, runs] of data.traces)
        trace(root, runs, V, shade(e === 1 || e > 55 ? 1 : e < 45 ? 0 : 2))
      break
    case 'nucleosome':
      nucleosome(root)
      break
    case '2hhb':
    case '2dn1':
      Object.values(data).forEach(([points, heme, oxygen], i) => {
        trace(root, [points.map((p) => p.map((v) => v * 10))], V, shade(i))
        const iron = oxygen ? heme.at(-1) : heme.find((p) => p[3] === 'Fe')
        ell(root, '#ffce51', iron.slice(0, 3), 1.65)
        for (const p of oxygen || []) ell(root, '#f14c42', p, 1)
      })
      break
    case 'globin-shells':
      Object.values(data).forEach((part, i) => surface(root, part, i))
      break
    case 'motor':
      surface(root, data.head, 0)
      break
    case 'fork':
      data.ring.forEach((part, i) => surface(root, part, i % 3))
      root.rotation.y = 1.24
      break
    case 'models':
      surface(root, data.large, 0)
      surface(root, data.small, 1)
      break
    case 'precursor':
      surface(root, data.largeCell, 0)
      surface(root, data.smallCell, 1)
      break
    case 'transferrin':
      surface(root, data.surface, 0)
      break
    default:
      Object.values(data).forEach((chain, i) => protein(root, chain, shade(i)))
  }
  return root
}

export function render(key, data) {
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  try {
    renderer.setSize(1200, 600)
    renderer.setClearColor(0x101d2c)
    const scene = new T.Scene()
    const root = subject(key, data)
    const pivot = group(scene)
    pivot.add(root)
    scene.add(new T.HemisphereLight(0xf0f8ff, 0x8094b4, 1.3))
    for (const [intensity, position] of [
      [2.1, [4, 6, 5]],
      [1.4, [-5, 3, -3]],
    ]) {
      const lamp = new T.DirectionalLight(0xfff4e6, intensity)
      lamp.position.set(...position)
      scene.add(lamp)
    }
    root.updateMatrixWorld()
    const box = new T.Box3()
    root.traverseVisible((o) => {
      if (o.isSprite) o.visible = false
      else if (o.isMesh) {
        if (o.isInstancedMesh) o.computeBoundingBox()
        else o.geometry.computeBoundingBox()
        box.union(
          (o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox)
            .clone()
            .applyMatrix4(o.matrixWorld),
        )
      }
    })
    if (box.isEmpty()) throw Error('Empty model: ' + key)
    root.position.sub(box.getCenter(V()))
    const extent = box.getSize(V())
    pivot.scale.setScalar(1.65 / Math.max(...extent.toArray()))
    renderer.autoClear = false
    renderer.clear()
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 15)
    camera.position.z = 5
    for (let i = 0; i < 2; i++) {
      pivot.rotation.set(i ? 0.36 : 0.12, i ? 0.85 : -0.15, 0)
      if (i && key === 'abdomen') {
        // Reveal the gland without changing its position in the shared frame.
        for (const name of ['stomach', 'liver', 'aorta', 'spleen', 'gallbladder', 'portal_vein'])
          root.getObjectByName(name).visible = false
        pivot.rotation.set(0.18, 0.24, -0.52)
        // Local centering and independent enlargement for the orientation detail.
        const localBox = root.getObjectByName('pancreas').geometry.boundingBox
        root.position.copy(localBox.getCenter(V())).applyQuaternion(root.quaternion).negate()
        pivot.scale.setScalar(1.42 / Math.max(...localBox.getSize(V()).toArray()))
      }
      renderer.setViewport(600 * i, 0, 600, 600)
      if (i) {
        // Instanced base markers still multiply the override material by
        // their own tint. Drop it on this disposable inspection scene.
        root.traverse((mesh) => {
          if (mesh.isInstancedMesh) mesh.instanceColor = null
        })
        scene.overrideMaterial = new T.MeshPhongMaterial({
          color: 0xcad3da,
          side: T.DoubleSide,
          shininess: 22,
        })
      }
      renderer.render(scene, camera)
    }
    return renderer.domElement.toDataURL('image/webp', 0.91).split(',')[1]
  } finally {
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
