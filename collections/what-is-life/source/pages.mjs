import { questions, invitation } from './questions.mjs'
import { duration as filmDuration } from '../film/cut.mjs'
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
const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='9' fill='%23071419'/%3E%3Cg fill='none' stroke='%23a2ead7' stroke-width='2'%3E%3Ccircle cx='20' cy='20' r='13'/%3E%3Cellipse cx='20' cy='20' rx='16' ry='7.5' transform='rotate(-46 20 20)'/%3E%3C/g%3E%3Ccircle cx='20' cy='20' r='3' fill='%23a2ead7'/%3E%3C/svg%3E"
const play =
  '<svg width="15" height="16" viewBox="0 0 15 16" aria-hidden="true"><path fill="currentColor" d="M2 1.6v12.8L13 8z"/></svg>'
function shell(body, style, read = false, script = '') {
  const metaDescription = read
    ? 'Read Wang Xiaodong’s What Is Life? alongside interactive 3D biology journeys in Bio OS.'
    : 'Explore biology through interactive 3D journeys and short films in Bio OS: What Is Life?.'
  const metaDescriptionZh = read
    ? '在 Bio OS 中阅读王晓东《生命是什么？》原文，结合交互式三维生物学旅程探索其中的科学问题。'
    : '在 Bio OS《生命是什么？》中，通过交互式三维旅程与短片探索生命的本质。'
  const title = read
    ? '<title data-en="Wang Xiaodong · What Is Life? · Bio OS">王晓东 · 生命是什么？ · Bio OS</title>'
    : '<title data-zh="生命是什么？ · Bio OS">What Is Life? · Bio OS</title>'
  return `<!doctype html>
<html lang="${read ? 'zh-Hans' : 'en'}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="description" content="${metaDescription}" data-zh-content="${metaDescriptionZh}">
<link rel="icon" type="image/svg+xml" href="${favicon}">
${title}
<style>${style}</style>
<body class="${read ? 'reading' : 'exploring'}">
<header><a class="word" href="index.html">${glyph} Bio OS ${word('What Is Life?', '生命是什么？')}</a>
<nav aria-label="Collection" data-label-zh="影片集"><a class="back-projects" href="https://qianyizhang.github.io/">${word('← Projects', '← 项目索引')}</a><a href="film.html">${word('Watch', '观看')}</a><a href="essay.html" ${read ? 'aria-current="page"' : ''}>${word('Read', '阅读')}</a><a href="index.html#questions" ${read ? '' : 'aria-current="page"'}>${word('Explore', '探索')}</a><button type="button" id="language">中文</button></nav></header>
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
  const q = invitation(p.id)
  const feature = q
    ? `<a class="invitation" href="${q.slug}.html#chapter=${q.chapters[0][0]}&amp;read=${p.id}">${play}${word(...q.question)}</a>`
    : p.id === '08.partners'
      ? `<a class="invitation" href="j10.html#chapter=traces&amp;offset=50&amp;read=08.partners">${play}${word('Inside the mitochondrial ribosome', '走进线粒体核糖体')}</a>`
      : ''
  return links.length
    ? `<aside aria-label="Related films" data-label-zh="相关影片">${feature}<div class="first-links">${links.join('')}</div></aside>`
    : ''
}

export function reader(style, script, lines) {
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
          const paragraphs = lines
            .filter(([i]) => i >= p.line && i < until)
            .map(([i, value]) => '<p lang="zh-Hans" id="p' + i + '">' + escape(value) + '</p>')
            .join('\n')
          if (!paragraphs) throw Error('No text for ' + p.id)
          return `<div class="passage" id="${p.id}"><div class="text">${paragraphs}</div>${byPassage(p)}</div>`
        })
        .join('')}
    </section>`,
    )
    .join('\n')
  return shell(
    `
    <main id="reader">
    <nav aria-label="Contents" data-label-zh="文章目录" id="outline"><a id="return" hidden></a><details open><summary data-en="Contents">目录</summary>${nav}</details><label class="legacy-option"><input type="checkbox" id="legacy-links">${word('First-edition links', '显示初版链接')}</label></nav>
    <article>
      <div class="intro">
      <h1 data-en="What Is Life?">生命是什么？</h1>
      <p class="subtitle" data-en="Rereading Schrödinger in the age of artificial intelligence">在人工智能时代重读薛定谔</p>
      <div class="byline" data-en="Wang Xiaodong · The Intellectual · 20 December 2026">王晓东　《知识分子》　2026 年 12 月 20 日</div>
      <a href="https://mp.weixin.qq.com/s/oV3MRA6YNXeu7VwQQWe_ew" target="_blank" rel="noopener noreferrer">${word('Read the original on WeChat', '前往微信阅读原文')} ${arrow}</a>
      <p class="scope copyright" data-en="Copyright in the Chinese essay belongs to the original rights holders. Bio OS will remove it at the request of the author or a rights holder. Bio OS added the introduction heading, film links and films.">原文版权归作者及相关权利人所有。如作者或权利人要求，Bio OS 将撤下原文。引子标题、影片链接及影片由 Bio OS 添加。</p>
      <details class="scope colophon" lang="zh-Hans"><summary data-en="Original credits and illustration notes">原文署名与配图说明</summary><p>撰文｜王晓东（北京生命科学研究所所长、资深研究员）</p><p>所提供的文字不含图片。引子配图来源为 Anthropic 官网，第一节配图来源为剑桥大学出版社。</p></details></div>
      ${content}
      <footer><a href="#reader" data-en="Back to top ↑">回到开头 ↑</a><span class="portfolio-links"><a href="https://qianyizhang.github.io/">${word('← Projects', '← 项目索引')}</a><a href="https://github.com/qianyizhang/bio-os" target="_blank" rel="noopener noreferrer">GitHub ${arrow}</a></span><a href="index.html">${word('Explore films', '探索影片')} ${arrow}</a></footer>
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
      <a class="still" href="${href}" aria-label="Play ${escape(j.title)}" data-label-zh="播放《${escape(titles[j.stem].title)}》"><img src="${j.stem}.webp" alt="" width="960" height="600">${play}</a>
      <div class="story">${j.series ? '' : '<small>' + word(j.id, displayId(j.id)) + '</small>'}
      <${heading}><a href="${href}" data-zh="${escape(titles[j.stem].title)}">${escape(j.title)}</a></${heading}><p data-zh="${escape(titles[j.stem].question)}">${escape(j.question)}</p>
      ${description(j, film)}</div>
      <a class="watch" href="${href}">${play} ${word('Play', '播放')} · ${clock(film.duration)}</a></article>`
}
function question(q) {
  let time = 0
  const chapters = q.chapters.map(([key, seconds, en, zh]) => {
    const start = time
    time += seconds
    return `<a href="${filmLink(q.slug, key)}"><time>${clock(start)}</time>${word(en, zh)}</a>`
  })
  return `<article class="question" id="${q.slug}">
    <a class="start" href="${q.slug}.html">
      <div class="art"><img width="960" height="600" src="${q.slug}.webp" alt=""><span>${play} ${clock(time)}</span></div>
      <h3>${word(...q.question)}</h3>
    </a>
    <details><summary>${word(...q.name)}</summary>${chapters.join('')}</details>
  </article>`
}

function preview() {
  const transcript = clips
    .map(
      (c) =>
        `<li><button type="button" data-link="${filmLink(c.stem, c.chapter)}" data-film-zh="${escape(displayId(c.id) + ' · ' + titles[c.stem].title)}" data-film="${escape(c.id + ' · ' + c.title)}" data-from="${c.from}" data-to="${c.to}" data-start="${c.start}" data-end="${c.end}"><time>${clock(c.start)}</time><span><span lang="en">${escape(c.en)}</span><span lang="zh-Hans">${escape(c.zh)}</span></span></button></li>`,
    )
    .join('')
  return `<dialog id="preview" aria-labelledby="preview-title">
    <div class="slate"><h2 id="preview-title" data-zh="初版预告">First-edition preview</h2>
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
    <div class="now"><span id="current-film"></span><a id="enter">${word('Explore this moment', '进入这一幕')} ${arrow}</a></div>
    <details><summary data-zh="中英字幕">Transcript · 中英字幕</summary>
      <p data-zh="预告中的片段经过加速。选择一行字幕即可重播。">Selected scenes are accelerated. Choose a line to replay it.</p>
      <ol>${transcript}</ol>
    </details>
  </dialog>`
}

export function explore(films, style, script) {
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

  return shell(
    `
  <main>
    <section class="cover">
      <img data-zh-alt="肝细胞剖面，可见细胞质和细胞核" src="cover.webp" alt="A section through the cytoplasm and nucleus of a liver cell">
      <div class="lead"><p lang="zh-Hans" id="alternate-title" data-zh="What Is Life?">生命是什么？</p>
        <h1 data-zh="生命是什么？">What Is Life?</h1>
        <p data-zh="组成生命的物质几乎都在不断更替，生命如何延续？">How does life keep going when almost everything it’s made of keeps changing?</p>
        <div class="buttons"><a class="primary" href="film.html">${play} ${word('Watch film', '观看主片')} · ${clock(filmDuration)}</a>
        <a href="essay.html">${word('Read the essay in Chinese', '阅读原文')} ${arrow}</a></div></div>
    </section>
    <div class="shelf">
      <section id="questions" aria-labelledby="choose"><div class="selection"><h2 id="choose">${word('What would you like to find out?', '你想弄明白什么？')}</h2><span>${word('10 journeys · About 3 minutes each', '10 段旅程 · 每段约 3 分钟')}</span></div><div class="questions">${questions.map(question).join('')}</div></section>
      <div class="original"><details id="archive"><summary>${word('First edition · 12 journeys and two shorts', '初版 · 12 段旅程与两部短片')}</summary>
      <div class="opening"><p>${word('After ', '缘起于')}<a href="essay.html" lang="zh-Hans">王晓东《生命是什么？》</a></p>
      </div>
      ${row(catalogue[0], films.get('Prologue'))}
      ${list}
      ${row(catalogue.at(-1), films.get('Epilogue'))}
      </details><a href="preview.mp4" id="watch" aria-haspopup="dialog">${play} ${word('First-edition preview', '初版预告')} · ${clock(previewLength)}</a></div>
      <footer><a href="essay.html#10.ai">${word('Return to the essay', '返回原文')} ${arrow}</a><span class="portfolio-links"><a href="https://qianyizhang.github.io/">${word('← Projects', '← 项目索引')}</a><a href="https://github.com/qianyizhang/bio-os" target="_blank" rel="noopener noreferrer">GitHub ${arrow}</a></span><a href="#" data-zh="回到开头 ↑">Back to top ↑</a></footer>
    </div>
  </main>
  ${preview()}`,
    style,
    false,
    script,
  )
}
