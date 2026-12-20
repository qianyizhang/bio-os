import { catalogue } from './releases.mjs'
import { createHash } from 'node:crypto'

// In and out are times within the named chapter. Keep the trailer clock
// and the jump back to the actual film on the same cut list.
const edit = [
  ['prologue', 'dublin', 2, 17, 4, 'Dublin, 1943', '一间讲堂，一个问题。'],
  ['j01', 'letters', 4, 15, 5, 'How can matter carry a memory?', '物质怎样留住记忆？'],
  ['j02', 'photon', 1.5, 16, 4, 'Sunlight reaches a planet.', '阳光抵达一颗行星。'],
  ['j03', 'turn', 14, 24, 4, 'A flow of protons turns a motor.', '质子流过，分子马达开始旋转。'],
  [
    'j04',
    'genome',
    0.4,
    9.9,
    5,
    'A living cell replaces its parts.',
    '活着的细胞，不断更换自身的成分。',
  ],
  ['j04', 'division', 38.5, 54.4, 4, 'What survives the split?', '一个变成两个，什么留了下来？'],
  ['j05', 'elephant', 1.2, 11, 5, 'What passes to a calf?', '一头小象，从母亲那里得到了什么？'],
  ['j06', 'oocyte', 5, 36, 5, 'How does age begin again?', '亲代渐老，子代为何年轻？'],
  [
    'j07',
    'release',
    43,
    58.5,
    4,
    'Why do cells carry the means to die?',
    '细胞为什么自带一套死亡的机制？',
  ],
  ['j08', 'tube', 2, 22, 5, 'Can proteins keep time together?', '几个蛋白质能一起计时吗？'],
  [
    'j09',
    'chase',
    12,
    21.5,
    5,
    'Each shapes the other’s world.',
    '追逐的双方，都在改变对方的世界。',
  ],
  ['j10', 'labor', 4, 14, 5, 'When do many become one?', '许多生命，何时成为一个整体？'],
  [
    'j11',
    'earth',
    1,
    21,
    5,
    'Life changes the world it inherits.',
    '生命接过一个世界，又改变了它。',
  ],
  ['j12', 'lifetime', 1, 15, 4, 'And learns to ask about itself.', '也开始追问，自己从何而来。'],
  ['epilogue', 'next', 31, 47.85, 8, 'What Is Life?', '生命是什么？'],
]
let end = 0
export const clips = edit.map(([stem, chapter, from, to, length, en, zh]) => {
  const film = catalogue.find((f) => f.stem === stem)
  if (!film?.chapters.some((c) => c.key === chapter) || !(from >= 0 && to > from && length > 0))
    throw Error('Invalid preview cut ' + stem + ' / ' + chapter)
  const start = end
  end += length
  return { stem, chapter, from, to, start, end, en, zh, id: film.id, title: film.title }
})
export const previewLength = end
export const signature =
  'What Is Life? · ' + createHash('sha256').update(JSON.stringify(edit)).digest('hex').slice(0, 20)
