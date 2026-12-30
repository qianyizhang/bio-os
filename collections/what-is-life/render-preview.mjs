// Optional production tool. Ordinary builds copy the checked-in movie.
import { createRequire } from 'node:module'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync, spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { clips, signature, previewLength } from './source/preview.mjs'
import { catalogue } from './source/releases.mjs'

import { verifyModels } from '../../journeys/source/studio/models.mjs'

verifyModels()
const base = dirname(fileURLToPath(import.meta.url))
const require = createRequire(resolve(base, '../../journeys/source/package.json'))
const { build } = require('esbuild')
const { chromium } = require('playwright')
const out = resolve(base, '../../.artifacts/life/preview')
mkdirSync(out, { recursive: true })
const stills = process.argv.includes('--stills')
const frameRate = 24
const viewport = stills ? { width: 1280, height: 720 } : { width: 1920, height: 1080 }
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const scratch = stills ? null : mkdtempSync(resolve(out, 'encode-'))
const movie = scratch && resolve(scratch, 'preview.mp4')
const encoder = stills
  ? null
  : spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-framerate',
        String(frameRate),
        '-i',
        'pipe:0',
        '-an',
        '-vcodec',
        'libx264',
        '-crf',
        '21',
        '-preset',
        'medium',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-metadata',
        'title=What Is Life? · 生命是什么？',
        '-metadata',
        'comment=' + signature,
        movie,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
const result = encoder && once(encoder, 'close')
try {
  for (const [i, clip] of clips.entries()) {
    const film = catalogue.find((f) => f.stem === clip.stem)
    const { story } = await import('./' + film.folder + '/story.ts')
    const beat = story.beats.find((b) => b.key === clip.chapter)
    assert(
      clip.to <= beat.seconds && !beat.takes?.some((t) => t.at > clip.from && t.at < clip.to),
      'Cut crosses a scene in ' + clip.stem,
    )
    const source = await build({
      stdin: {
        contents: `import {view} from './source/preview-frame.js'
          import {builders} from './${film.folder}/scenes.js'
          window.frame = view(builders,${JSON.stringify(beat)},${JSON.stringify(clip)})`,
        resolveDir: base,
      },
      nodePaths: [resolve(base, '../../journeys/source/node_modules')],
      loader: { '.glsl': 'text', '.txt': 'text' },
      bundle: true,
      write: false,
      minify: true,
    })
    const page = await browser.newPage({ offline: true, viewport })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 100))
    })
    await page.setContent(
      '<body style="margin:0"><canvas style="width:100vw;height:100vh"></canvas>',
    )
    await page.addScriptTag({ content: source.outputFiles[0].text })
    const n = (clip.end - clip.start) * frameRate
    const frames = stills
      ? [0.15, 0.48, 0.79].map((f) => Math.floor(f * n))
      : Array.from({ length: n }, (_, i) => i)
    for (const j of frames) {
      const frame = Buffer.from(
        await page.evaluate((t) => window.frame(t), j / frameRate),
        'base64',
      )
      if (stills)
        writeFileSync(
          resolve(out, String(i).padStart(2, '0') + '-' + frames.indexOf(j) + '.jpg'),
          frame,
        )
      else if (!encoder.stdin.write(frame)) await once(encoder.stdin, 'drain')
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log(clip.stem, clip.chapter, clip.start + '–' + clip.end)
  }
  if (encoder) {
    encoder.stdin.end()
    assert.equal((await result)[0], 0, 'Encoding failed')
    const metadata = JSON.parse(
      execFileSync('ffprobe', [
        '-loglevel',
        'error',
        '-show_format',
        '-show_streams',
        '-of',
        'json',
        movie,
      ]),
    )
    assert.equal(Number(metadata.format.duration), previewLength)
    assert.equal(metadata.format.tags.comment, signature)
    assert.equal(Number(metadata.streams[0].nb_frames), previewLength * frameRate)
    const smaller = resolve(scratch, 'web.mp4')
    execFileSync('ffmpeg', [
      '-hide_banner',
      '-v',
      'error',
      '-y',
      '-i',
      movie,
      '-vf',
      'scale=1280:720:flags=lanczos',
      '-an',
      '-vcodec',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '24',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      smaller,
    ])
    const preview = resolve(base, 'site/preview.mp4')
    assert(readFileSync(smaller).includes(signature), 'Missing preview signature')
    renameSync(smaller, preview)
    console.log('Built preview', preview)
  }
} finally {
  if (encoder && !encoder.stdin.writableEnded) encoder.stdin.end()
  if (scratch) rmSync(scratch, { recursive: true, force: true })
  await browser.close()
}
