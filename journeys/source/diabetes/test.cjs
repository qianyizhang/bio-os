const assert = require('node:assert/strict')
const { T, V } = require('../metabolism/art.js')
const { disc } = require('../metabolism/blood.js')
const check = require('../metabolism/check.cjs')
const { story } = require('./story.ts')

// The intact front must cover the protein sample before the section opens.
const ray = new T.Raycaster(V(0.54, 1, 0.114), V(0, -1, 0))
assert(ray.intersectObject(new T.Mesh(disc))[0]?.point.y > 0, 'Red cell faces inward')
check(story)
