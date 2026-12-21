/** Only markup assembled here and in the scene renderers is trusted. Escape all record text. */
export const e = (s: string | number) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const glyphs = {
  back: "M20 12H4m7-7-7 7 7 7",
  forward: "M4 12h16m-7-7 7 7-7 7",
  arrow: "M6 18 18 6M6 6h12v12",
  close: "M6 6l12 12M6 18 18 6",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  motion: "M8 5v14M16 5v14",
  play: "M7 4v16l13-8Z",
  study: "M3 5h18v14H3zM4 9h16M4 15h16M8 5v4m8-4v4M8 15v4m8-4v4",
  evidence: "M4 4q4-2 8 1 4-3 8-1v15q-4-2-8 1-4-3-8-1ZM12 5v15",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  shrink: "M9 3v6H3m12-6v6h6m0 6h-6v6M9 21v-6H3",
  search: "M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5",
  pencil: "M15 5l4 4M4 16l12-12q2-2 4 0t0 4L8 20l-5 1z",
  notes: "M6 3h14v18H6ZM3 7h5M3 12h5M3 17h5M12 8h4m-4 4h4",
  save: "M6 3h12v18l-6-4-6 4Z",
  check: "m4 12 5 5L20 6",
  body: "M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 21l1-6-3-4q5-2 8-2t8 2l-3 4 1 6",
  blood: "M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8 14q0 3 3 4",
  desk: "M3 4h12v16H3zM6 8h6m-6 4h6m-6 4h3m10-9v10l1 3 1-3V7Z",
  mark: "M12 5V2m0 20v-3M5 12H2m20 0h-3M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  route: "M4 6h5q3 0 3 3v6q0 3 3 3h5M9 6h11m-4-4 4 4-4 4m0 4 4 4-4 4",
  layers: "m2 8 10-5 10 5-10 5Zm0 5 10 5 10-5M2 18l10 5 10-5",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
  question: "M8 8a4 4 0 1 1 6 3.5c-1.8 1-2 1.5-2 3.5M12 19h.01",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6M12 7h.01",
  chevron: "m9 5 7 7-7 7",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  link: "M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-3 3M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l3-3",
  rotate: "M5 7a9 9 0 1 1-1 8M5 2v6h6",
  left: "M2 12h19M8 6l-6 6 6 6",
  next: "M3 12h18m-6-6 6 6-6 6",
};

export type Icon = keyof typeof glyphs;
export function icon(name: Icon, size = 18) {
  return `<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;
}
export const btn = (action: string, content: string, cls = "", on?: boolean, label = "") =>
  `<button type="button" data-go="${e(action)}" class="${cls}"${on === undefined ? "" : ` aria-pressed="${on}"`}${label ? ` aria-label="${e(label)}" title="${e(label)}"` : ""}>${content}</button>`;
export const tool = (action: string, symbol: Icon, label: string, on?: boolean) =>
  btn(action, icon(symbol), "icon-button", on, label);

export function sourceLink(url: string, label: string) {
  try {
    const address = new URL(url);
    if (address.protocol === "https:" || address.protocol === "http:") {
      return `<a href="${e(address.href)}" target="_blank" rel="noopener noreferrer">${e(label)} ${icon("arrow", 14)}</a>`;
    }
  } catch {
    /* Render the title without a link. */
  }
  return e(label);
}

export const pillGroup = (title: string, name: string, options: [string | number, string][], value: string | number) =>
  `<div class="choice"><span>${e(title)}</span><div role="group" aria-label="${e(title)}">${options
    .map(([id, label]) => btn(name + ":" + id, e(label), "", id === value))
    .join("")}</div></div>`;

export function download(name: string, data: string) {
  const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
