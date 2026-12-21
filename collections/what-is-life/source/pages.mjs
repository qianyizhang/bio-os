import { catalogue } from './releases.mjs'
import { clips, previewLength } from './preview.mjs'
import { sections, passages } from './passages.mjs'

const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const arrow = '<span aria-hidden="true">↗</span>'
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const glyph =
  '<svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="20" cy="20" r="16"/><ellipse cx="20" cy="20" rx="19" ry="9" transform="rotate(-46 20 20)"/><circle cx="20" cy="20" r="3" fill="currentColor"/></svg>'
const play =
  '<svg width="15" height="16" viewBox="0 0 15 16" aria-hidden="true"><path fill="currentColor" d="M2 1.6v12.8L13 8z"/></svg>'
function shell(body, style, read = false, script = '') {
  return `<!doctype html>
<html lang="${read ? 'zh-Hans' : 'en'}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${read ? '王晓东 · 生命是什么？' : 'What Is Life?'} · Bio OS</title>
<style>${style}</style>
<body class="${read ? 'reading' : 'exploring'}">
<header><a class="word" href="index.html">${glyph} Bio OS <span lang="en">What Is Life?</span></a>
<nav aria-label="Collection" lang="en"><a href="essay.html" ${read ? 'aria-current="page"' : ''}>Read</a><a href="index.html" ${read ? '' : 'aria-current="page"'}>Explore</a></nav></header>
${body}
${script ? '<script>' + script + '</script>' : ''}
</body></html>\n`
}

function filmLink(stem, key, entry = '') {
  return stem + '.html#chapter=' + key + entry
}
function byPassage(p) {
  const links = []
  for (const j of catalogue)
    for (const ch of j.chapters) {
      if (!ch.refs.includes(p.id)) continue
      const target = filmLink(j.stem, ch.key, '&amp;read=' + p.id)
      links.push(
        `<a class="jump" href="${target}" lang="en">${play}<span>${j.id} · ${escape(ch.title)}${ch.extra ? '<em lang="zh-Hans">延伸</em>' : ''}</span></a>`,
      )
    }
  return links.length ? `<aside aria-label="相关影片">${links.join('')}</aside>` : ''
}

export function reader(style, script, local) {
  const lines = Object.entries(local ?? {})
  const nav = sections
    .map((s) => `<a href="#s-${s.id}"><b>${s.id === 'intro' ? '序' : s.id}</b>${s.title}</a>`)
    .join('')
  const content = sections
    .map(
      (s) => `
    <section id="s-${s.id}">
      <h2>${s.id === 'intro' ? '' : '<b>' + s.id + '</b>'}${s.title}</h2>
      ${s.passages
        .map((p) => {
          const until = passages[passages.indexOf(p) + 1]?.line ?? Infinity
          const paragraphs = local
            ? lines
                .filter(([i]) => i >= p.line && i < until)
                .map(([i, value]) => '<p id="p' + i + '">' + escape(value) + '</p>')
                .join('\n')
            : '<p>' + escape(p.prompt) + '</p>'
          if (!paragraphs) throw Error('No text for ' + p.id)
          return `<div class="passage" id="${p.id}"><div class="text">${paragraphs}</div>${byPassage(p)}</div>`
        })
        .join('')}
    </section>`,
    )
    .join('\n')
  return shell(
    `
    <main id="reader"${local ? '' : ' class="guide"'}>
    <nav aria-label="文章目录" id="outline"><a id="return" hidden></a><details open><summary>目录</summary>${nav}</details></nav>
    <article>
      <div class="intro"><span class="kicker">${local ? '本地阅读版 · 文章正文' : 'Bio OS · 中文导读'}</span>
      <h1>生命是什么？</h1>
      <p class="subtitle">在人工智能时代重读薛定谔</p>
      <div class="byline">${local ? '' : '原文作者　'}王晓东　《知识分子》　2026 年 12 月 20 日</div>
      <a href="https://mp.weixin.qq.com/s/oV3MRA6YNXeu7VwQQWe_ew" target="_blank" rel="noopener noreferrer">前往微信阅读原文 ${arrow}</a>
      <p class="scope">${local ? '据提供的文字排版。引子标题和影片链接由 Bio OS 添加。仅供本地阅读。' : '以下问题由 Bio OS 按原文顺序编写。点击相应的影片可进入具体章节。'} 标有“延伸”的章节由 Bio OS 从原文的问题出发，另作探索。</p>
      ${local ? '<details class="scope colophon"><summary>原文署名与配图说明</summary><p>撰文｜王晓东（北京生命科学研究所所长、资深研究员）</p><p>所提供的文字不含图片。引子配图来源为 Anthropic 官网，第一节配图来源为剑桥大学出版社。未收录讨论和平台控件。</p></details>' : ''}</div>
      ${content}
      <footer><a href="#reader">回到开头 ↑</a><a href="index.html">探索影片 ${arrow}</a></footer>
    </article>
    </main>`,
    style,
    true,
    script,
  )
}

function description(j, film) {
  const chapters = j.chapters
    .map(
      (ch, i) =>
        `<li><a href="${filmLink(j.stem, ch.key)}"><small>${clock(film.beats[i].start)}</small><span>${escape(ch.title)}${ch.extra ? '<em>Extension</em>' : ''}</span><span aria-hidden="true">▶</span></a></li>`,
    )
    .join('')
  return `<details class="chapters"><summary>${j.chapters.length} chapters</summary><ol>${chapters}</ol></details>`
}

function row(j, film) {
  const href = j.stem + '.html'
  const heading = j.series ? 'h3' : 'h2'
  return `<article id="${j.stem}" class="journey${j.series ? '' : ' frame'}">
      ${j.series ? '<span class="num">' + j.id + '</span>' : ''}
      <a class="still" href="${href}" aria-label="Play ${escape(j.title)}"><img src="${j.stem}.webp" alt="" width="960" height="600">${play}</a>
      <div class="story">${j.series ? '' : '<small>' + j.id + '</small>'}
      <${heading}><a href="${href}">${escape(j.title)}</a></${heading}><p>${escape(j.question)}</p>
      ${description(j, film)}</div>
      <a class="watch" href="${href}">${play} Play · ${clock(film.duration)}</a></article>`
}
function preview() {
  const transcript = clips
    .map(
      (c) =>
        `<li><button type="button" data-link="${filmLink(c.stem, c.chapter)}" data-film="${escape(c.id + ' · ' + c.title)}" data-from="${c.from}" data-to="${c.to}" data-start="${c.start}" data-end="${c.end}"><time>${clock(c.start)}</time><span>${escape(c.en)}<span lang="zh-Hans">${escape(c.zh)}</span></span></button></li>`,
    )
    .join('')
  return `<dialog id="preview" aria-labelledby="preview-title">
    <div class="slate"><h2 id="preview-title">Collection preview</h2>
    <button class="close" type="button" aria-label="Close preview" autofocus>×</button></div>
    <div id="screen">
      <video playsinline preload="none" src="preview.mp4" poster="cover.webp" aria-label="What Is Life? A silent preview with Chinese and English captions"></video>
      <div id="transport">
        <button id="pause" aria-label="Play preview">${play}</button>
        <input type="range" min="0" max="${previewLength}" step="0.01" value="0" aria-label="Preview position in seconds">
        <span><time id="elapsed">0:00</time> / ${clock(previewLength)}</span>
        <button id="expand" aria-label="Full screen"><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6"/></svg></button>
      </div>
    </div>
    <p id="media-error" hidden>Unable to play the local preview. Use the transcript below or open a film directly.</p>
    <div class="now"><span id="current-film"></span><a id="enter">Explore this moment ${arrow}</a></div>
    <details><summary>Transcript · 中英字幕</summary>
      <p>Selected scenes are accelerated. Choose a line to replay it.</p>
      <ol>${transcript}</ol>
    </details>
  </dialog>`
}

export function explore(films, style, local, script) {
  const journeys = catalogue.filter((j) => j.series)
  const series = [...new Set(journeys.map((j) => j.series))]
  const list = series
    .map((name, index) => {
      const rows = journeys
        .filter((j) => j.series === name)
        .map((j) => row(j, films.get(j.id)))
        .join('')
      return `<section class="series" id="series-${index + 1}"><h2><span>${['I', 'II', 'III'][index]}</span>${escape(name)}</h2>${rows}</section>`
    })
    .join('')
  const minutes = Math.round([...films.values()].reduce((time, f) => time + f.duration, 0) / 60)
  return shell(
    `
  <main>
    <section class="cover">
      <img src="cover.webp" alt="A section through the cytoplasm and nucleus of a liver cell">
      <a href="preview.mp4" id="watch" aria-haspopup="dialog">${play} Preview · ${clock(previewLength)}</a>
      <div class="lead"><p lang="zh-Hans">生命是什么？</p>
        <h1>What Is Life?</h1>
        <p>How does life keep going when almost everything it’s made of keeps changing?</p>
        <div class="buttons"><a class="primary" href="prologue.html">${play} Play prologue</a>
        <a href="essay.html">${local ? 'Read the essay' : 'Reading guide'} ${arrow}</a></div></div>
    </section>
    <div class="shelf">
      <div class="opening"><p>After <a href="essay.html" lang="zh-Hans">王晓东《生命是什么？》</a></p>
      <p>${series.length} series　·　${journeys.length} journeys　·　${Math.floor(minutes / 60)}h ${minutes % 60}m in all</p></div>
      ${row(catalogue[0], films.get('Prologue'))}
      ${list}
      ${row(catalogue.at(-1), films.get('Epilogue'))}
      <footer><a href="essay.html#10.ai">${local ? 'Return to the essay' : 'Return to the guide'} ${arrow}</a><a href="#">Back to top ↑</a></footer>
    </div>
  </main>
  ${preview()}`,
    style,
    false,
    script,
  )
}
