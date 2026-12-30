import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { buildSync } from 'esbuild'
import { verifyModels } from './models.mjs'
console.log('Verified', verifyModels(), 'shared models')
const temp = mkdtempSync(join(tmpdir(), 'film-inputs-'))
try {
  const dir = join(temp, 'journeys/source/assets')
  mkdirSync(join(dir, 'prepared'), { recursive: true })
  const file = 'journeys/source/assets/prepared/example.json'
  const input = {
    ref: { asset: 'anatomy:example:test', revision: 'r01', export: 'example' },
    sha256: createHash('sha256').update('[]').digest('hex'),
    bytes: 2,
    stage: 'display',
    target: file,
  }
  function lock(...inputs) {
    writeFileSync(join(dir, 'med-assets.lock.json'), JSON.stringify({ schemaVersion: 1, inputs }))
  }
  lock(input)
  writeFileSync(join(temp, file), '[]')
  assert.equal(verifyModels(temp), 1)
  const unpacked = { bytes: 2, sha256: input.sha256 }
  lock({ ...input, bytes: 18, sha256: '1'.repeat(64), unpacked })
  assert.equal(verifyModels(temp), 1)
  lock({ ...input, unpacked: { ...unpacked, bytes: 0 } })
  assert.throws(() => verifyModels(temp), /Invalid shared model binding/)
  lock({ ...input, unpacked: { ...unpacked, sha256: '0'.repeat(64) } })
  assert.throws(() => verifyModels(temp), /Changed shared model/)
  lock(input)
  writeFileSync(join(temp, file), '{}')
  assert.throws(() => verifyModels(temp), /Changed shared model/)
  writeFileSync(join(temp, file), '[]')
  lock(input, input)
  assert.throws(() => verifyModels(temp), /duplicate/)
  lock({ ...input, target: 'journeys/source/../example.json' })
  assert.throws(() => verifyModels(temp), /Invalid or duplicate/)
  lock({ ...input, stage: 'recipe' })
  assert.throws(() => verifyModels(temp), /Invalid preparation/)
  mkdirSync(join(temp, 'scripts'))
  lock(input, { ...input, stage: 'recipe', target: 'scripts/missing.py' })
  assert.throws(() => verifyModels(temp), /missing.py/)
  lock(input)
  writeFileSync(join(dir, 'prepared/omitted.json'), '[]')
  assert.throws(() => verifyModels(temp), /Unpinned prepared file/)
  assert.throws(
    () =>
      execFileSync(process.execPath, ['studio/inspect.mjs', join(temp, 'images'), 'absent-model'], {
        stdio: 'pipe',
      }),
    /Unknown inspection key: absent-model/,
  )
} finally {
  rmSync(temp, { recursive: true })
}

const scene = buildSync({
  entryPoints: ['studio/geometry.test.js'],
  platform: 'node',
  bundle: true,
  write: false,
  loader: { '.glsl': 'text', '.txt': 'text' },
})
execFileSync(process.execPath, [], {
  input: scene.outputFiles[0].contents,
  stdio: ['pipe', 'inherit', 'inherit'],
})
