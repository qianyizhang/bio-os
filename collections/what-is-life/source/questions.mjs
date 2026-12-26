// Durable addresses, opening questions, chapter lengths in screen seconds and
// entry points. The first edition keeps its own catalogue and clocks.
export const questions = [
  {
    slug: 'cell-death',
    name: ['The missing protein', '消失的蛋白质'],
    question: [
      'Did the red protein help trigger cell death?',
      '这种红色蛋白质参与启动细胞死亡了吗？',
    ],
    chapters: [
      ['extract', 36, 'The extract', '提取液', '06.release'],
      ['location', 42, 'A clue', '位置', '06.carrier'],
      ['remove', 46, 'Take it out', '去除', '06.release'],
      ['restore', 51, 'Put it back', '加回', '06.release'],
    ],
    poster: ['location', 26],
    watch: 'release',
    related: 'biological-clock',
  },
  {
    slug: 'biological-clock',
    name: ['A day in glass', '试管里的一天'],
    question: ['Can molecules keep time without a cell?', '离开细胞，分子还能计时吗？'],
    chapters: [
      ['tube', 38, 'The mixture', '混合物', '07.tube'],
      ['hand', 45, 'The protein', '蛋白质', '07.tube'],
      ['predict', 50, 'Tomorrow', '明天', '07.day'],
      ['rhythm', 62, 'The rhythm', '节律', '07.tube'],
    ],
    poster: ['hand', 12],
    related: 'cell-death',
    extra: [
      'epilogue',
      'answer',
      33,
      'Can a flat average hide a rhythm?',
      '平坦的平均曲线下藏着节律吗？',
    ],
  },
  {
    slug: 'individuality',
    name: ['The swimmer', '游动的绿球'],
    question: [
      'Which cells swim, and which make the next generation?',
      '团藻中，哪些细胞负责游动，哪些繁育下一代？',
    ],
    chapters: [
      ['swimmer', 39, 'The swimmer', '游动', '08.multicellular'],
      ['labor', 46, 'Inside', '内部', '08.individual'],
      ['inversion', 54, 'Turn out', '翻转', '08.multicellular'],
      ['daughter', 51, 'Offspring', '子代', '08.individual'],
    ],
    poster: ['inversion', 23],
    related: 'rejuvenation',
  },
  {
    slug: 'dna-copying',
    name: ['The second generation', '第二代'],
    question: [
      'Where do the original DNA strands go after two rounds of copying?',
      'DNA 复制两次后，原来的两条链在哪里？',
    ],
    chapters: [
      ['helix', 44, 'Two strands', '双链', '01.dna'],
      ['predict', 52, 'The copies', '预测', '01.gene'],
      ['first', 57, 'First round', '第一代', '01.dna'],
      ['second', 57, 'Next round', '第二代', '01.dna'],
    ],
    poster: ['helix', 22],
    related: 'cell-identity',
    extra: ['j01', 'repair', 29, 'What if the copy contains an error?', '复制时出错了怎么办？'],
  },
  {
    slug: 'atp-synthase',
    name: ['The shortcut', '一条近路'],
    question: ['What if protons take a shortcut around the motor?', '质子绕过 ATP 合酶，会怎样？'],
    chapters: [
      ['sides', 35, 'Two sides', '两侧', '02.mitchell'],
      ['motor', 43, 'The motor', '马达', '02.rotor'],
      ['bypass', 41, 'A shortcut', '近路', '02.mitchell'],
      ['routes', 41, 'Two paths', '两条路', '02.mitchell'],
    ],
    poster: ['routes', 14],
    watch: 'shaft',
    related: 'sunlight',
  },
  {
    slug: 'cell-identity',
    name: ['The bookmark', '分裂中的书签'],
    question: [
      'Can a cell keep its place on DNA as it divides?',
      '细胞分裂时，蛋白质还能留在原来的 DNA 位点上吗？',
    ],
    chapters: [
      ['division', 39, 'Division', '分裂', '03.division'],
      ['sites', 45, 'Two sites', '位点', '03.regulation'],
      ['contact', 52, 'What stays?', '保留', '03.regulation'],
      ['restart', 49, 'Restart', '恢复', '03.expression'],
    ],
    poster: ['division', 30],
    watch: 'again',
    related: 'dna-copying',
  },
  {
    slug: 'rejuvenation',
    name: ['A beginning with a past', '有来历的起点'],
    question: ['Does a new life start at zero?', '新生命从零开始吗？'],
    chapters: [
      ['egg', 47, 'The egg', '卵细胞', '04.lineage'],
      ['stores', 47, 'Supplies', '储备', '04.lineage'],
      ['stages', 55, 'Development', '发育', '04.reset'],
      ['age', 71, 'Two clocks', '两种时间', '05.clock'],
    ],
    poster: ['stages', 20],
    related: 'individuality',
  },
  {
    slug: 'sunlight',
    name: ['A leaf and a lunch', '一片叶子，一顿午餐'],
    question: ['After lunch, what can cycle back to a leaf?', '吃下一片叶子后，什么能回到叶子里？'],
    chapters: [
      ['leaf', 40, 'Two arrivals', '两条来路', '02.leaf'],
      ['light', 48, 'Capture', '捕获', '02.leaf'],
      ['meal', 48, 'A meal', '进食', '02.respiration'],
      ['paths', 49, 'Two paths', '两条去路', '02.radiation'],
    ],
    poster: ['leaf', 15],
    related: 'oxygenated-earth',
  },
  {
    slug: 'oxygenated-earth',
    name: ['The missing oxygen', '消失的氧气'],
    question: [
      'Could water hold oxygen while the air had very little?',
      '水里有了氧气，空气里为什么还很少？',
    ],
    chapters: [
      ['source', 43, 'A source', '产氧', '08.oxygen'],
      ['iron', 48, 'Iron', '铁', '08.oxygen'],
      ['sinks', 53, 'The balance', '收支', '08.oxygen'],
      ['rocks', 51, 'The rocks', '岩石', '08.inheritance'],
    ],
    poster: ['source', 33],
    watch: 'sky',
    related: 'sunlight',
  },
  {
    slug: 'coevolution',
    name: ['Who got the cone?', '谁先拿到松果？'],
    question: ['Who shapes a pine cone, a bird or a squirrel?', '哪种动物更能影响松果的演化？'],
    chapters: [
      ['seed', 41, 'A seed', '种子', '07.queen'],
      ['selection', 43, 'What remains', '剩下什么', '07.selection'],
      ['squirrel', 46, 'A rival', '竞争', '07.chase'],
      ['forests', 45, 'Two forests', '两片森林', '07.queen'],
    ],
    poster: ['seed', 34],
    related: 'individuality',
  },
]

export const invitation = (passage) =>
  questions.find(
    (q) =>
      q.chapters.some((ch) => ch[4] === passage) &&
      [
        '01.dna',
        '02.leaf',
        '02.mitchell',
        '03.division',
        '05.clock',
        '06.release',
        '07.tube',
        '07.queen',
        '08.individual',
        '08.oxygen',
      ].includes(passage),
  )
