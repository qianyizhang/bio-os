import titles from './catalogue.zh.json' with { type: 'json' }
export const seriesZh = {
  'Matter, Energy & Order': '物质、能量与秩序',
  'Identity & Continuity': '身份与延续',
  'Time & Evolution': '时间与演化',
  Prologue: '序章',
  Epilogue: '尾声',
}
export const takeScales = { Leaf: '叶片' }
export const displayId = (id) => seriesZh[id] ?? id
export { titles }
