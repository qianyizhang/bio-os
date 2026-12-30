// Exercise the scene adapters on actual prepared inputs, without WebGL.
import assert from 'node:assert/strict'
import { T, V, world } from '../metabolism/art.js'
import { island, organ } from '../metabolism/pancreas.js'
import { story } from '../beta/story.ts'
import { isletSite } from '../metabolism/abdomen.js'
import { mitochondrion } from '../shared/mitochondrion.js'
import { restingHeight, flowHeight } from '../assets/prepared/red-cell.mjs'
import { fusionProfile, patch } from '../assets/prepared/membrane.mjs'
import { envelope } from '../assets/prepared/packed-cell.mjs'
import { motor } from '../../../collections/what-is-life/turbine/machines.js'
import { pineCone, crossbill } from '../../../collections/what-is-life/chase/cone.js'

function triangles(g) {
  let total = 0
  g.traverseVisible((o) => {
    if (o.isMesh) total += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3
  })
  return total
}

function islet() {
  const root = new T.Group(),
    pose = organ(root)
  const gland = root.children.find((x) => x.geometry?.morphAttributes?.color)
  const inset = root.children.find((x) => x.isGroup && x.position.equals(isletSite))
  const vessel = inset.children.find((x) => x.userData.path)
  const path = vessel.userData.path
  const front = new T.Raycaster(V(), V(0, 0, -1))
  let clearance = Infinity
  for (const t of [...Array.from({ length: 101 }, (_, i) => 34 + i / 10), 50, 39, 44]) {
    pose(t, { settings: { anatomy: true, activity: true }, chapter: story.beats[0] })
    root.updateMatrixWorld()
    if (!inset.visible) continue
    // The inlet and outlet disappear behind the wall. Check along the
    // section normal using the current morph, including the growing inset.
    for (const u of [0, 1, 0.5]) {
      const p = vessel.localToWorld(path.getPointAt(u))
      front.ray.origin.set(p.x, p.y, 90)
      const cover = front.intersectObject(gland)[0].point.z - p.z
      if (u !== 0.5) {
        const radius = vessel.geometry.parameters.radius * inset.scale.x
        assert(cover > radius, 'Exposed capillary end at ' + t)
        clearance = Math.min(clearance, cover - radius)
      } else if (t >= 39) assert(cover < 0, 'Capillary hidden at the islet cue')
    }
  }
  const settings = { anatomy: true, activity: true }
  const chapter = story.beats[0]
  const next = new T.Group()
  const handoff = island(next)(0, { settings })
  const onward = next.children.find((x) => x.userData.path).userData.path
  for (let i = 0; i <= 32; i++)
    assert(
      path.getPointAt(i / 32).distanceTo(onward.getPointAt(i / 32)) < 1e-6,
      'Capillary shifted across scales',
    )
  for (const t of [chapter.seconds - chapter.dissolve, 51.4, chapter.seconds]) {
    const view = pose(t, { settings, chapter })
    assert(
      view.target.clone().sub(isletSite).divideScalar(inset.scale.x).distanceTo(handoff.target) <
        1e-6,
    )
    assert(Math.abs(view.span / inset.scale.x - handoff.span) < 1e-6)
    assert.equal(view.yaw, handoff.yaw)
  }
  console.log('Pancreas triangles', triangles(gland), 'minimum end clearance', clearance)
}

function sections() {
  const root = new T.Group()
  const detail = mitochondrion(root),
    small = mitochondrion(root, { background: true })
  const sibling = mitochondrion(root)
  assert.equal(detail.folds.geometry, sibling.folds.geometry)
  sibling.folds.visible = false
  assert(detail.folds.visible)
  for (const m of [detail, small]) {
    const band = m.edges.geometry.attributes.position
    // A cut edge must meet the actual sampled shell at both poles and
    // along both sides. Match coordinates, independent of vertex order.
    const seam = new Set()
    const key = (p, i) => [p.getX(i), p.getY(i), p.getZ(i)].map((x) => Math.round(x * 1e5)).join()
    for (let i = 0; i < band.count; i++) seam.add(key(band, i))
    for (const surface of [m.inner, m.outer]) {
      const { position, uv } = surface.geometry.attributes
      for (let i = 0; i < position.count; i++) {
        if ([0, 1].includes(uv.getX(i))) assert(seam.has(key(position, i)), 'Gap in cut band')
      }
    }
  }
  assert(triangles(small.g) < triangles(detail.g))
  console.log(
    'Mitochondrion, detail and background triangles',
    triangles(detail.g),
    triangles(small.g),
  )
}

function synthases() {
  for (const leaf of [false, true]) {
    const m = motor(new T.Group(), leaf)
    const support = world(m.fixed),
      start = world(m.vane)
    const inhibitor = m.g.getObjectByName('inhibitor')
    // Use points on the deposited backbones, independent of any decorative
    // marker. The head, peripheral stalk and inhibitor are separate groups.
    const ring = m.rotor.children.filter((o) => o.isMesh && o.userData.entity === 8)
    assert.equal(ring.length, leaf ? 14 : 8)
    const shaft = m.rotor.children.filter((o) => o.isMesh && o.userData.entity !== 8)
    assert.deepEqual(
      [...new Set(shaft.map((o) => o.userData.entity))].sort(),
      leaf ? [3, 9] : [4, 5, 6],
    )
    assert.equal(
      inhibitor.children.some((o) => o.userData.entity === 7),
      !leaf,
    )
    const point = (o) => o.localToWorld(V().fromBufferAttribute(o.geometry.attributes.position, 0))
    const fixed = m.g.getObjectByName('stator').children.find((o) => o.isMesh)
    const stationary = point(fixed)
    const moving = [ring[0], ...shaft].map((mesh) => ({ mesh, origin: point(mesh) }))
    let travel = 0
    for (let i = 0; i <= 120; i++) {
      const angle = (i * Math.PI) / 60
      m.pose(angle, true)
      assert.equal(inhibitor.visible, !leaf)
      for (const { mesh, origin } of moving) assert(point(mesh).distanceTo(origin) < 1e-8)
      assert(!m.vane.visible && world(m.vane).distanceTo(start) < 1e-8)
      m.pose(angle)
      assert(!inhibitor.visible && m.vane.visible)
      assert(world(m.fixed).distanceTo(support) < 1e-8)
      assert(point(fixed).distanceTo(stationary) < 1e-8)
      if (i === 60) {
        for (const { mesh, origin } of moving) {
          // All shaft traces must turn through the same angle as the ring.
          assert(Math.hypot(origin.x, origin.z) > 1e-4)
          assert(point(mesh).distanceTo(V(-origin.x, origin.y, -origin.z)) < 1e-6)
        }
      }
      travel = Math.max(travel, world(m.vane).distanceTo(start))
    }
    assert(travel > 1 && world(m.vane).distanceTo(start) < 1e-8)
    console.log(leaf ? '6FKF' : '6ZPO', 'moving illustration triangles', triangles(m.g))
  }
}

function cellularForms() {
  for (const height of [restingHeight, flowHeight]) {
    const rim = height(0.75) * Math.sqrt(1 - 0.75 ** 2)
    assert(rim > height(0), 'Lost the red cell dimple')
  }
  const cell = { p: V(0, 0, 0), r: 1 }
  const vessel = (x) => [{ points: [V(x, 0, 0)], radius: 0.2 }]
  assert.throws(() => envelope(cell, [], vessel(0), 1), /centred on a vessel/)
  assert(envelope(cell, [], vessel(0.9), 1).radiusAt(V(1, 0, 0)) <= 0.7)

  // Both leaflets stay ordered around the membrane slot. Follow the
  // vesicle profile from docking to a flat patch.
  const sheet = patch([-2, 0], [0, 0.25], 2, 0.1, true, () => 0)
  for (let i = 0; i <= 128; i++) {
    const t = i / 128
    assert(sheet(t, 0.5, 1)[1] > sheet(t, 0.5, -1)[1])
    const pose = fusionProfile(1, 1, t)
    assert(pose.points.flat().every(Number.isFinite))
    if (pose.visible) {
      const [x, y] = pose.points.at(-1)
      assert(Math.abs(x - pose.join) < 1e-9 && Math.abs(y) < 1e-9, 'Broken fusion seam')
    }
  }
  assert(!fusionProfile(1, 0, 0).visible)
  assert(fusionProfile(1, 1, 1).points.every((p) => p[1] === 0))
}

function contact() {
  const root = new T.Group(),
    cone = pineCone(root),
    bird = crossbill(root)
  const scale = cone.focus.geometry.attributes.position
  // Measure the centre of the final ring on the actual swept bill. Skip
  // the duplicated seam vertex, then follow one fixed scale vertex.
  const { position, uv } = bird.lower.children[0].geometry.attributes
  const tip = V()
  let count = 0
  for (let i = 0; i < position.count; i++)
    if (uv.getY(i) === 1 && uv.getX(i) < 1) {
      tip.add(V().fromBufferAttribute(position, i))
      count++
    }
  assert(count > 2)
  tip.divideScalar(count)
  let anchor
  for (let i = 0; i <= 240; i++) {
    const lift = 0.5 - 0.5 * Math.cos((i * Math.PI) / 120)
    root.rotation.set(0.165 * Math.sin(i / 50), i / 160, 0)
    cone.pose(lift)
    bird.pose(1, lift, i / 30, cone.hinge)
    const local = cone.focus.worldToLocal(bird.lower.localToWorld(tip.clone()))
    if (!anchor) {
      anchor = Array.from({ length: scale.count }, (_, k) =>
        V().fromBufferAttribute(scale, k),
      ).reduce((a, b) => (local.distanceTo(a) < local.distanceTo(b) ? a : b))
    }
    assert(local.distanceTo(anchor) < 1e-6, 'Bill slipped on the scale at sample ' + i)
  }
}

islet()
sections()
synthases()
cellularForms()
contact()
console.log('Verified islet reveal, cut edges, rotary cues, cellular forms and bill contact.')
