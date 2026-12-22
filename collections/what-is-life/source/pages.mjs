import { catalogue } from './releases.mjs'
import { clips, previewLength } from './preview.mjs'
import { sections, passages } from './passages.mjs'

import { titles, displayId, seriesZh } from './titles.mjs'
import guide from './guide.en.json' with { type: 'json' }

const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const word = (en, zh) => `<span data-zh="${escape(zh)}">${escape(en)}</span>`
const headingText = (s) => `<span data-en="${escape(guide[s.id])}">${s.title}</span>`
const chapterTitle = (j, ch) => word(ch.title, titles[j.stem].chapters[ch.key])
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
<header><a class="word" href="index.html">${glyph} Bio OS ${word("What Is Life?", "生命是什么？")}</a>
<nav aria-label="Collection" data-label-zh="影片集"><a href="essay.html" ${read ? 'aria-current="page"' : ''}>${word("Read", "阅读")}</a><a href="index.html" ${read ? '' : 'aria-current="page"'}>${word("Explore", "探索")}</a><button type="button" id="language">中文</button></nav></header>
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
        `<a class="jump" href="${target}">${play}<span>${word(j.id + ' · ' + ch.title, displayId(j.id) + ' · ' + titles[j.stem].chapters[ch.key])}${ch.extra ? '<em data-en="Extension">延伸</em>' : ''}</span></a>`,
      )
    }
  return links.length ? `<aside aria-label="Related films" data-label-zh="相关影片">${links.join('')}</aside>` : ''
}

export function reader(style, script, local) {
  const lines = Object.entries(local ?? {})
  const nav = sections
    .map((s) => {
      const prefix = s.id === 'intro' ? '<b data-en="">序</b>' : '<b>' + s.id + '</b>'
      return `<a href="#s-${s.id}">${prefix}${headingText(s)}</a>`
    })
    .join('')
  const content = sections
    .map(
      (s) => `
    <section id="s-${s.id}">
      <h2>${s.id === 'intro' ? '' : '<b>' + s.id + '</b>'}${headingText(s)}</h2>
      ${s.passages
        .map((p) => {
          const until = passages[passages.indexOf(p) + 1]?.line ?? Infinity
          const paragraphs = local
            ? lines
                .filter(([i]) => i >= p.line && i < until)
                .map(([i, value]) => '<p lang="zh-Hans" id="p' + i + '">' + escape(value) + '</p>')
                .join('\n')
            : '<p data-en="' + escape(guide[p.id]) + '">' + escape(p.prompt) + '</p>'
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
    <nav aria-label="Contents" data-label-zh="文章目录" id="outline"><a id="return" hidden></a><details open><summary data-en="Contents">目录</summary>${nav}</details></nav>
    <article>
      <div class="intro"><span class="kicker" data-en="${local ? 'Private edition · Original Chinese essay' : 'Bio OS · Reading guide'}">${local ? '本地阅读版 · 文章正文' : 'Bio OS · 中文导读'}</span>
      <h1 data-en="What Is Life?">生命是什么？</h1>
      <p class="subtitle" data-en="Rereading Schrödinger in the age of artificial intelligence">在人工智能时代重读薛定谔</p>
      <div class="byline" data-en="Original essay by Wang Xiaodong · The Intellectual · 20 December 2026">${local ? '' : '原文作者　'}王晓东　《知识分子》　2026 年 12 月 20 日</div>
      <a href="https://mp.weixin.qq.com/s/oV3MRA6YNXeu7VwQQWe_ew" target="_blank" rel="noopener noreferrer">${word("Read the original on WeChat", "前往微信阅读原文")} ${arrow}</a>
      <p class="scope" data-en="${local ? 'This private copy preserves the supplied Chinese essay. Bio OS added the introduction heading and film links.' : 'Bio OS wrote these questions in the order of the essay. Select a film to open the related chapter.'} Chapters marked Extension explore further questions raised by the essay.">${local ? '据提供的文字排版。引子标题和影片链接由 Bio OS 添加。仅供本地阅读。' : '以下问题由 Bio OS 按原文顺序编写。点击相应的影片可进入具体章节。'} 标有“延伸”的章节由 Bio OS 从原文的问题出发，另作探索。</p>
      ${local ? '<details class="scope colophon" lang="zh-Hans"><summary data-en="Original credits and illustration notes">原文署名与配图说明</summary><p>撰文｜王晓东（北京生命科学研究所所长、资深研究员）</p><p>所提供的文字不含图片。引子配图来源为 Anthropic 官网，第一节配图来源为剑桥大学出版社。未收录讨论和平台控件。</p></details>' : ''}</div>
      ${content}
      <footer><a href="#reader" data-en="Back to top ↑">回到开头 ↑</a><a href="index.html">${word("Explore films", "探索影片")} ${arrow}</a></footer>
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
        `<li><a href="${filmLink(j.stem, ch.key)}"><small>${clock(film.beats[i].start)}</small><span>${chapterTitle(j, ch)}${ch.extra ? '<em data-zh="延伸">Extension</em>' : ''}</span><span aria-hidden="true">▶</span></a></li>`,
    )
    .join('')
  return `<details class="chapters"><summary data-zh="${j.chapters.length} 章">${j.chapters.length} chapters</summary><ol>${chapters}</ol></details>`
}

function row(j, film) {
  const href = j.stem + '.html'
  const heading = j.series ? 'h3' : 'h2'
  return `<article id="${j.stem}" class="journey${j.series ? '' : ' frame'}">
      ${j.series ? '<span class="num">' + j.id + '</span>' : ''}
      <a class="still" href="${href}" aria-label="Play ${escape(j.title)}" data-label-zh="播放《${titles[j.stem].title}》"><img src="${j.stem}.webp" alt="" width="960" height="600">${play}</a>
      <div class="story">${j.series ? '' : '<small>' + word(j.id, displayId(j.id)) + '</small>'}
      <${heading}><a href="${href}" data-zh="${titles[j.stem].title}">${escape(j.title)}</a></${heading}><p data-zh="${titles[j.stem].question}">${escape(j.question)}</p>
      ${description(j, film)}</div>
      <a class="watch" href="${href}">${play} ${word("Play", "播放")} · ${clock(film.duration)}</a></article>`
}
function preview() {
  const transcript = clips
    .map(
      (c) =>
        `<li><button type="button" data-link="${filmLink(c.stem, c.chapter)}" data-film-zh="${displayId(c.id)} · ${titles[c.stem].title}" data-film="${escape(c.id + ' · ' + c.title)}" data-from="${c.from}" data-to="${c.to}" data-start="${c.start}" data-end="${c.end}"><time>${clock(c.start)}</time><span>${escape(c.en)}<span lang="zh-Hans">${escape(c.zh)}</span></span></button></li>`,
    )
    .join('')
  return `<dialog id="preview" aria-labelledby="preview-title">
    <div class="slate"><h2 id="preview-title" data-zh="影片集预告">Collection preview</h2>
    <button class="close" type="button" aria-label="Close preview" data-label-zh="关闭预告" autofocus>×</button></div>
    <div id="screen">
      <video playsinline preload="none" src="preview.mp4" poster="cover.webp" aria-label="What Is Life? A silent preview with Chinese and English captions" data-label-zh="《生命是什么？》中英双语字幕无声预告"></video>
      <div id="transport">
        <button id="pause" aria-label="Play preview" data-label-zh="播放预告">${play}</button>
        <input type="range" min="0" max="${previewLength}" step="0.01" value="0" aria-label="Preview position in seconds" data-label-zh="预告片进度（秒）">
        <span><time id="elapsed">0:00</time> / ${clock(previewLength)}</span>
        <button id="expand" aria-label="Full screen" data-label-zh="全屏"><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6"/></svg></button>
      </div>
    </div>
    <p id="media-error" data-zh="本地预告无法播放。请阅读下方字幕或直接打开影片。" hidden>Unable to play the local preview. Use the transcript below or open a film directly.</p>
    <div class="now"><span id="current-film"></span><a id="enter">${word("Explore this moment", "进入这一幕")} ${arrow}</a></div>
    <details><summary data-zh="中英字幕">Transcript · 中英字幕</summary>
      <p data-zh="预告中的片段经过加速。选择一行字幕即可重播。">Selected scenes are accelerated. Choose a line to replay it.</p>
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
      return `<section class="series" id="series-${index + 1}"><h2><span>${['I', 'II', 'III'][index]}</span>${word(name, seriesZh[name])}</h2>${rows}</section>`
    })
    .join('')
  const minutes = Math.round([...films.values()].reduce((time, f) => time + f.duration, 0) / 60)
  return shell(
    `
  <main>
    <section class="cover">
      <img data-zh-alt="肝细胞剖面，可见细胞质和细胞核" src="cover.webp" alt="A section through the cytoplasm and nucleus of a liver cell">
      <a href="preview.mp4" id="watch" aria-haspopup="dialog">${play} ${word("Preview", "预告片")} · ${clock(previewLength)}</a>
      <div class="lead"><p lang="zh-Hans" id="alternate-title" data-zh="What Is Life?">生命是什么？</p>
        <h1 data-zh="生命是什么？">What Is Life?</h1>
        <p data-zh="组成生命的物质几乎都在不断更替，生命如何延续？">How does life keep going when almost everything it’s made of keeps changing?</p>
        <div class="buttons"><a class="primary" href="prologue.html">${play} ${word("Play prologue", "播放序章")}</a>
        <a href="essay.html">${local ? word('Read the essay','阅读原文') : word('Reading guide','阅读导读')} ${arrow}</a></div></div>
    </section>
    <div class="shelf">
      <div class="opening"><p>${word("After", "从这篇文章出发")} <a href="essay.html" lang="zh-Hans">王晓东《生命是什么？》</a></p>
      <p data-zh="${series.length} 个系列　·　${journeys.length} 段旅程　·　共 ${Math.floor(minutes / 60)} 小时 ${minutes % 60} 分">${series.length} series　·　${journeys.length} journeys　·　${Math.floor(minutes / 60)}h ${minutes % 60}m in all</p></div>
      ${row(catalogue[0], films.get('Prologue'))}
      ${list}
      ${row(catalogue.at(-1), films.get('Epilogue'))}
      <footer><a href="essay.html#10.ai">${local ? word('Return to the essay','返回原文') : word('Return to the guide','返回导读')} ${arrow}</a><a href="#" data-zh="回到开头 ↑">Back to top ↑</a></footer>
    </div>
  </main>
  ${preview()}`,
    style,
    false,
    script,
  )
}
