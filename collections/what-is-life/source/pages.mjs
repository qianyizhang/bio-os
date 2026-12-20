import { plan } from './plan.mjs'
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

function filmLink(id, key, entry = '') {
  return 'j' + id + '.html#chapter=' + key + entry
}
function byPassage(p, films) {
  const links = []
  for (const j of plan)
    for (const ch of j.chapters) {
      if (!ch.refs.includes(p.id) || !films.has(j.id)) continue
      const target = filmLink(j.id, ch.key, '&amp;read=' + p.id)
      links.push(
        `<a class="jump" href="${target}" lang="en">${play}<span>${j.id} · ${escape(ch.title)}</span></a>`,
      )
    }
  return links.length ? `<aside aria-label="相关影片">${links.join('')}</aside>` : ''
}

export function reader(films, style, script, local) {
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
          return `<div class="passage" id="${p.id}"><div class="text">${paragraphs}</div>${byPassage(p, films)}</div>`
        })
        .join('')}
    </section>`,
    )
    .join('\n')
  return shell(
    `
    <main id="reader">
    <nav aria-label="文章目录" id="outline"><a id="return" hidden></a><details open><summary>目录</summary>${nav}</details></nav>
    <article>
      <div class="intro"><span class="kicker">${local ? '本地阅读版 · 文章正文' : 'Bio OS · 中文导读'}</span>
      <h1>生命是什么？</h1>
      <p class="subtitle">在人工智能时代重读薛定谔</p>
      <div class="byline">王晓东　《知识分子》　2026 年 12 月 20 日</div>
      <a href="https://mp.weixin.qq.com/s/oV3MRA6YNXeu7VwQQWe_ew" target="_blank" rel="noopener noreferrer">前往微信阅读原文 ${arrow}</a>
      <p class="scope">${local ? '根据用户提供的正文排版，保留原文段落与小标题。未收录图片、讨论或平台内容。引子标题和影片链接由 Bio OS 添加。仅供本地阅读。' : '以下问题由 Bio OS 按原文顺序编写。点击相应的影片可进入具体章节。'}</p></div>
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
    .map((ch, i) => {
      const link = film ? filmLink(j.id, ch.key) : 'essay.html#' + ch.refs[0]
      return `<li><a href="${link}"><small>${film ? clock(film.beats[i].start) : '§ ' + ch.refs[0].split('.')[0]}</small>${escape(ch.title)}<span aria-hidden="true">${film ? '▶' : '↗'}</span></a></li>`
    })
    .join('')
  return `<details class="chapters"><summary>${j.chapters.length} ${film ? 'chapters' : 'reading links'}</summary><ol>${chapters}</ol></details>`
}

export function explore(films, style) {
  const hero = plan.find((j) => j.id === '04')
  const premiere = films.get(hero.id)
  const list = [...new Set(plan.map((j) => j.series).filter(Boolean))]
    .map((series, index) => {
      const rows = plan
        .filter((j) => j.series === series)
        .map((j) => {
          const film = films.get(j.id)
          const href = film ? 'j' + j.id + '.html' : 'essay.html#' + j.chapters[0].refs[0]
          return `<article id="j${j.id}" class="journey${film ? ' available' : ''}">
       <span class="num">${j.id}</span>
       ${film ? `<a class="still" href="${href}" aria-label="Play ${escape(j.title)}"><img src="j${j.id}.webp" alt="" width="960" height="600">${play}</a>` : ''}
       <div class="story"><h3><a href="${href}">${escape(j.title)}</a></h3><p>${escape(j.question)}</p>
       ${description(j, film)}</div>
       <a class="watch" href="${href}">${film ? play + ' Play · ' + clock(film.duration) : 'Read ' + arrow}</a></article>`
        })
        .join('')
      return `<section class="series" id="series-${index + 1}"><h2><span>${['I', 'II', 'III'][index]}</span>${escape(series)}</h2>${rows}</section>`
    })
    .join('')
  return shell(
    `
  <main>
    <section class="cover">
      ${premiere ? '<img src="cover.webp" alt="A section through the cytoplasm and nucleus of a liver cell">' : ''}
      <div class="lead"><p lang="zh-Hans">生命是什么？</p>
        <h1>What Is Life?</h1>
        <p>How does life keep going when almost everything it’s made of keeps changing?</p>
        <div class="buttons">${premiere ? `<a class="primary" href="j04.html">${play} The river that remembers</a>` : ''}
        <a href="essay.html">Read the essay ${arrow}</a></div></div>
    </section>
    <div class="shelf">
      <div class="opening"><p>After <a href="essay.html" lang="zh-Hans">王晓东《生命是什么？》</a></p>
      <a href="essay.html#intro.question">Prologue · The art of asking ${arrow}</a></div>
      ${list}
      <footer><a href="essay.html#10.ai">Epilogue · Life asks itself ${arrow}</a><a href="#">Back to top ↑</a></footer>
    </div>
  </main>`,
    style,
  )
}
