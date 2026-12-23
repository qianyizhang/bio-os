import { ease, span, clamp } from '../../../journeys/source/metabolism/art.js'
import { zh, choose } from '../source/language.js'

const paper = '#fff9ed',
  gold = '#f3c883'
const serif = 'Georgia, "Songti SC", "Noto Serif CJK SC", serif'
const sans = '"PingFang SC", system-ui, sans-serif'
const numerals = ['I', 'II', 'III', 'IV']
const local = (pair) => pair[zh ? 1 : 0]

// Keep short phrases intact, preferring a sentence break or comma when
// two lines are needed. Narrow phones may need more than two lines.
function typeset(ctx, text, width) {
  const cache = new Map()
  const boundaries =
    zh && Intl.Segmenter
      ? new Set(
          Array.from(
            new Intl.Segmenter('zh', { granularity: 'word' }).segment(text),
            (s) => s.index,
          ),
        )
      : null
  function wrap(s) {
    if (cache.has(s)) return cache.get(s)
    if (ctx.measureText(s).width <= width) return { lines: [s], cost: 0 }
    let best = { lines: [], cost: Infinity }
    const whole = ctx.measureText(s).width
    const target = whole / Math.ceil(whole / width)
    for (let i = 1; i < s.length; i++) {
      if (!zh && s[i] !== ' ') continue
      if (
        /[，。？！、：；”）？—]/.test(s[i]) ||
        /[“（—]/.test(s[i - 1]) ||
        (/[a-zA-Z0-9]/.test(s[i - 1]) && /[a-zA-Z0-9]/.test(s[i]))
      )
        continue
      const left = s.slice(0, i).trim(),
        right = s.slice(i).trim()
      const w = ctx.measureText(left).width
      if (w > width) break
      if (!left || !right) continue
      const penalty = /[.。？！，,?]$/.test(left)
        ? 0
        : /\b(the|a|an|of|to|its|their)$/i.test(left)
          ? 0.6
          : zh
            ? 0.45
            : 0.25
      const split = boundaries && !boundaries.has(text.length - right.length) ? 0.45 : 0
      const tail = wrap(right)
      const cost = tail.cost + 1 + penalty + split + Math.abs(w - target) / width
      if (cost < best.cost) best = { cost, lines: [left, ...tail.lines] }
    }
    cache.set(s, best)
    return best
  }
  const result = wrap(text)
  return result.lines.length ? result.lines : [text]
}

export function lettering(canvas) {
  const ctx = canvas.getContext('2d')
  let w, h, size, portrait, dpr
  const layouts = new Map()
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3300000 / (w * h)))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.scale(dpr, dpr)
    portrait = w / h < 1.19
    size = portrait ? Math.min(w * 1.06, h * 0.83) : h
    ctx.textBaseline = 'middle'
    layouts.clear()
  }
  function text(words, x, y, font, color = paper, align = 'center', max = w * 0.9) {
    ctx.font = font
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(words, x, y, max)
  }
  function rule(x, y, width, color) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, width, Math.max(0.62, 1 / dpr))
  }
  function shadow(scale) {
    ctx.shadowColor = '#02090ff2'
    ctx.shadowBlur = scale
    ctx.shadowOffsetY = scale * 0.2
  }
  function title(t, alpha) {
    if (alpha <= 0) return
    ctx.save()
    ctx.globalAlpha = alpha
    const x = w * (portrait ? 0.5 : 0.081),
      y = h * (portrait ? 0.275 : 0.488)
    const align = portrait ? 'center' : 'left'
    const safe = w * (portrait ? 0.86 : 0.425)
    const fade = ctx.createLinearGradient(0, 0, portrait ? 0 : w, portrait ? h : 0)
    fade.addColorStop(0, '#03111edb')
    fade.addColorStop(0.34, '#04131a83')
    fade.addColorStop(0.69, '#030d1900')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, w, h)
    const s = Math.min(size * 0.098, safe / (zh ? 5.86 : 6.1))
    const brand = Math.max(12, 0.0215 * size)
    const line = size * 0.071
    const base = y - (portrait ? 0.076 * h : s * 1.3)
    ctx.letterSpacing = brand * 0.32 + 'px'
    text('BIO OS', portrait ? x : x + line * 1.32, base, '600 ' + brand + 'px ' + sans, gold, align)
    rule(portrait ? x - 3.93 * brand - line : x, base, line, gold)
    if (portrait) rule(x + 3.93 * brand, base, line, gold)
    ctx.letterSpacing = '0px'
    shadow(6)
    text(
      choose('What Is Life?', '生命是什么？'),
      x,
      y,
      (zh ? '600 ' : 'italic ') + s + 'px ' + serif,
      paper,
      align,
      safe,
    )
    const by = choose('After an essay by Wang Xiaodong', '根据王晓东的同名文章改编')
    text(
      by,
      x,
      y + s * 1.24,
      Math.max(15, 0.028 * size) + 'px ' + (zh ? sans : serif),
      '#c7e4da',
      align,
      safe,
    )
    ctx.restore()
  }
  function act(chapter, index, alpha) {
    if (alpha <= 0) return
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#030e19d9'
    ctx.fillRect(0, 0, w, h)
    const y = h * 0.465
    const cap = Math.max(16, size * 0.037)
    const f = Math.max(29, size * 0.069)
    rule(w / 2 - size * 0.166, y - f * 1.05, size * 0.1, '#e8ba72b0')
    rule(w / 2 + size * 0.066, y - f * 1.05, size * 0.1, '#e8ba72b0')
    text(numerals[index], w / 2, y - f * 1.045, cap + 'px ' + serif, gold)
    text(local(chapter.title), w / 2, y + 0.22 * f, (zh ? '600 ' : '') + f + 'px ' + serif, paper)
    ctx.restore()
  }
  function corner(t, segment, cardEnd) {
    if (t < 16 || t > 508) return
    const label = local(segment.label)
    const x = w * (portrait ? 0.06 : 0.042),
      y = Math.max(h < 510 ? 49 : 73, h * 0.131)
    const f = Math.max(13, Math.min(23, size * 0.024))
    ctx.save()
    const start = Math.max(segment.start, cardEnd)
    ctx.globalAlpha = span(t, start, start + 0.64, segment.end - 0.58, segment.end)
    shadow(6)
    const lw = f * 1.56
    rule(x, y, lw, gold)
    text(label, x + lw + f * 0.65, y, '550 ' + f + 'px ' + sans, '#e0f2ed', 'left', w * 0.73)
    ctx.restore()
  }
  function subtitle(t, cue) {
    if (!cue) return
    ctx.save()
    const alpha = span(t, cue.at, cue.at + 0.38, cue.out - 0.37, cue.out)
    ctx.globalAlpha = alpha
    const fontSize = portrait ? clamp(w * 0.05, 16, 31) : clamp(h * (zh ? 0.041 : 0.0445), 15, 50)
    const font = (zh ? '500 ' : '') + fontSize + 'px ' + (zh ? sans : serif)
    const width = Math.min(w * (portrait ? 0.87 : 0.843), fontSize * (zh ? 27 : 35))
    const words = local(cue.text)
    let lines = layouts.get(words)
    if (!lines) {
      ctx.font = font
      lines = typeset(ctx, words, width)
      layouts.set(words, lines)
    }
    const lineHeight = fontSize * (zh ? 1.49 : 1.28)
    const y = Math.min(
      h * (portrait ? 0.712 : 0.803),
      h - (w <= 700 && h > 520 ? 114 : h <= 520 ? 56 : 86) - 12 - lineHeight * lines.length * 0.5,
    )
    const grad = ctx.createLinearGradient(0, y - lineHeight * lines.length * 0.5 - h * 0.135, 0, h)
    grad.addColorStop(0, '#020b1400')
    grad.addColorStop(0.53, '#020912ad')
    grad.addColorStop(1, '#02091187')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    shadow(fontSize * 0.29)
    lines.forEach((line, i) =>
      text(line, w * 0.5, y + lineHeight * (i - (lines.length - 1) / 2), font, paper),
    )
    ctx.restore()
  }
  // A quiet frontispiece. The date fades, leaving the old question in
  // the type area used by the title at the beginning and the end.
  function leaf(t) {
    const f = span(t, 507, 511, 527, 531.6)
    if (f <= 0) return
    ctx.save()
    ctx.globalAlpha = f
    const x = portrait ? w / 2 : w * 0.271,
      y = h * (portrait ? 0.211 : 0.417)
    const k = size * (portrait ? 0.56 : 0.81)
    ctx.translate(x, y)
    ctx.rotate(-0.028 + 0.029 * ease(t, 508, 531))
    const g = ctx.createLinearGradient(-0.245 * k, 0, 0.23 * k, 0)
    g.addColorStop(0, '#927960')
    g.addColorStop(0.025, '#e4cda6')
    g.addColorStop(0.14, '#fbedd3')
    g.addColorStop(1, '#f2dfb9')
    ctx.shadowColor = '#000812ba'
    ctx.shadowBlur = 0.037 * k
    ctx.shadowOffsetY = 0.027 * k
    ctx.fillStyle = g
    ctx.fillRect(-0.245 * k, -0.309 * k, 0.49 * k, 0.618 * k)
    ctx.shadowBlur = ctx.shadowOffsetY = 0
    ctx.strokeStyle = '#875e386b'
    ctx.strokeRect(-0.211 * k, -0.275 * k, 0.422 * k, 0.55 * k)
    rule(-k * 0.08, 0.172 * k, 0.16 * k, '#805831')
    ctx.globalAlpha = f * (1 - ease(t, 516, 519))
    text('1943', 0, -0.041 * k, 0.114 * k + 'px ' + serif, '#423324')
    text(choose('Dublin', '都柏林'), 0, 0.082 * k, 0.043 * k + 'px ' + serif, '#67472b')
    ctx.globalAlpha = f * ease(t, 517, 520)
    text('?', 0, -0.009 * k, 'italic ' + 0.312 * k + 'px ' + serif, '#423324')
    ctx.restore()
  }
  function draw(t, chapter, index, segment, cue) {
    ctx.clearRect(0, 0, w, h)
    const [a, b] = chapter.card
    const card = span(t, a, a + 1.06, b - 1.12, b)
    if (t < 10.9 || t > 528) title(t, 1 - ease(t, 8.46, 10.9) + ease(t, 529, 532))
    if (t > 506 && t < 532) leaf(t)
    if (card === 0 && t < 508) corner(t, segment, b)
    act(chapter, index, card)
    subtitle(t, cue)
  }
  return { resize, draw }
}
