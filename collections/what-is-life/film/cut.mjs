// One clock in film seconds. Captions may leave the frame empty. Neither
// their edges nor the related journey's clock drive the camera or actors.
export const duration = 540
export const chapters = [
  { start: 0, key: 'river', title: ['A living river', '一条活的河'], card: [11, 16] },
  { start: 124, key: 'engine', title: ['Borrowed energy', '借来的力量'], card: [124, 130] },
  { start: 238, key: 'crossing', title: ['Across one membrane', '一膜之隔'], card: [238, 244] },
  {
    start: 355,
    key: 'partner',
    title: ['An ancient life within', '身体里的远古生命'],
    card: [355, 361],
  },
]

// A new focus can change the corner label and the detour while a single
// uninterrupted take continues. Each line has its own in and out points.
export const focus = [
  [
    0,
    'cell',
    [
      [16, 22, 'Here is one living cell in your liver.', '这是你肝脏里的一个活细胞。'],
      [
        23,
        29,
        'Take a good look. I’ll ask you to recognize it again.',
        '记住它的样子。过一会儿，再来认它。',
      ],
      [
        30,
        36,
        'See the curved shape just below the nucleus, on the right?',
        '细胞核右下方，有一道弯弯的轮廓。看见了吗？',
      ],
    ],
  ],
  [
    37,
    'inside',
    [
      [
        38,
        44,
        'It’s a mitochondrion. Notice the folds inside it.',
        '这是一个线粒体。留意它里面的褶皱。',
      ],
    ],
  ],
  [
    45,
    'turnover',
    [
      [46, 53, 'Let’s mark some of the proteins here in gold.', '我们把这里的一些蛋白质标成金色。'],
      [55, 60, 'Let’s speed up time.', '现在，把时间拨快。'],
      [
        64,
        71,
        'Old proteins disappear. New ones arrive, marked in blue.',
        '旧的蛋白质陆续消失。蓝色的是新来的。',
      ],
      [73, 79, 'Some stay longer than others.', '有些走得早，有些留得久。'],
      [80, 85, 'Do you still recognize the folds?', '还认得这些褶皱吗？'],
    ],
  ],
  [
    86,
    'river',
    [
      [87, 94, 'You can come back to the same bend in a river.', '你可以一次次回到同一道河湾。'],
      [
        95,
        101,
        'The water you saw last time is already far downstream.',
        '上回见到的水，早已流到了远方。',
      ],
      [
        101.7,
        110.5,
        'Biologist Wang Xiaodong imagines a river where the water itself repairs the bed.',
        '生物学家王晓东写过一条奇妙的河。流水本身，就在修补河床。',
      ],
    ],
  ],
  [
    111,
    'upkeep',
    [
      [
        111,
        117,
        'Even the molecules that do the repairs need replacing.',
        '连负责修补的分子，自己也需要更换。',
      ],
      [118, 123, 'What powers all that work?', '这么多工作，靠什么来维持？'],
    ],
  ],

  [
    124,
    'fold',
    [
      [
        131,
        138,
        'These folds are part of the inner membrane. Follow one down.',
        '线粒体的内膜向里折，形成了这些褶皱。',
      ],
      [139, 146, 'A thin sheet separates two watery spaces.', '一层薄薄的膜，隔开了两边的水溶液。'],
    ],
  ],
  [
    147,
    'relay',
    [
      [
        148,
        155,
        'Electrons from food pass along a chain of proteins in this membrane.',
        '分解食物得到的电子，沿着膜上的蛋白质传递。',
      ],
      [156, 162, 'At the far end, oxygen accepts them.', '走到尽头，氧气接过了电子。'],
    ],
  ],
  [
    163,
    'pumping',
    [
      [
        164,
        171,
        'Some of the energy released along the way pumps protons across the membrane.',
        '途中释放的能量，推动质子跨过这层膜。',
      ],
      [
        172,
        179,
        'Protons carry a positive charge. See the gold plus signs gathering below?',
        '质子带正电。看，金色的小加号在下方聚了起来。',
      ],
      [
        180,
        187,
        'There’s now a difference in proton concentration and an electrical pull.',
        '两边的质子浓度不同了，也有了电势差。',
      ],
    ],
  ],
  [
    188,
    'motor',
    [
      [
        188,
        195,
        'That difference drives protons back. Here is one way through.',
        '两种差异都推动质子回流。回去的路在哪里？',
      ],
    ],
  ],
  [
    196,
    'shaft',
    [
      [
        198,
        204,
        'Watch the gold shaft turn beside the fixed support.',
        '看金色的转轴。旁边的支架始终没动。',
      ],
      [
        206,
        214,
        'The turning machine is ATP synthase. It makes ATP, which powers work in the cell.',
        '这是 ATP 合酶。它转动时合成 ATP，供细胞做功。',
      ],
    ],
  ],
  [
    215,
    'work',
    [
      [
        216,
        224,
        'A mill borrows the fall of water. A cell borrows the rush toward equilibrium.',
        '水车借的是水的落差。细胞借的是两边趋于平衡的力量。',
      ],
      [
        225,
        232,
        'Some of that work keeps the machinery itself in repair.',
        '这些能量，有一部分又用来维护机器本身。',
      ],
      [233, 237.5, 'Have you noticed the little red traveler?', '注意到那个红色的小身影了吗？'],
    ],
  ],

  [
    238,
    'carrier',
    [
      [
        245,
        252,
        'There it goes again, between two of the proteins we saw earlier.',
        '它又出发了，在两台熟悉的机器之间往返。',
      ],
      [253, 259, 'Here it picks up an electron.', '在这一头，它接过一个电子。'],
      [261, 267, 'At the other end it hands the electron on.', '到了另一头，再把电子交出去。'],
      [
        268,
        275,
        'It’s called cytochrome c. With each trip, it helps keep the cell alive.',
        '它叫细胞色素 c。这样来回奔走，帮细胞维持生命。',
      ],
    ],
  ],
  [
    276,
    'release',
    [
      [
        276,
        284,
        'What if its journey changed? Beneath it lies another boundary, the outer membrane.',
        '可要是它走了另一条路呢？下方是线粒体的外膜。',
      ],
      [
        286,
        293,
        'If this membrane lets proteins through, where can our traveler go?',
        '如果这层膜允许蛋白质通过，它会去哪里？',
      ],
      [
        295,
        302,
        'It can reach the cytoplasm outside the mitochondrion.',
        '它来到了线粒体外的细胞质里。',
      ],
    ],
  ],
  [
    303,
    'assembly',
    [
      [
        303,
        311,
        'In 1996, Wang and his team found that this very protein can help a cell die.',
        '1996 年，王晓东和同事发现，它还能帮细胞走向死亡。',
      ],
      [
        312,
        321,
        'Here it helps build a wheel of proteins that can start dismantling the cell.',
        '在这里，它帮忙搭起一个轮状平台，能让细胞开始拆解自己。',
      ],
      [322, 327, 'Why would a body ever need to lose cells?', '身体为什么有时需要失去一些细胞？'],
    ],
  ],
  [
    328,
    'hand',
    [
      [
        329,
        336,
        'Consider another example. Look between the fingers of a developing hand.',
        '再看一只发育中的手。指头之间还连着什么？',
      ],
      [
        338,
        345,
        'As the tissue recedes, cell death helps open the spaces.',
        '指间的一些细胞死去，缝隙渐渐张开。',
      ],
      [
        347,
        354,
        'Some of what gives a hand its shape is what’s gone.',
        '一只手的模样，也由消失的部分塑成。',
      ],
    ],
  ],

  [
    355,
    'return',
    [
      [
        362,
        369,
        'Back to the intact mitochondrion. What tells it how to replace its parts?',
        '回到正常的线粒体。新蛋白质照着什么造？',
      ],
    ],
  ],
  [
    369,
    'instructions',
    [
      [
        369.5,
        377,
        'Most instructions are in the nucleus, in DNA. But look at this tiny loop.',
        '指令大多写在细胞核的 DNA 里。可你看这个小环。',
      ],
    ],
  ],
  [
    377,
    'genome',
    [
      [
        378,
        385,
        'It’s DNA too. It carries instructions for a few of the engine’s parts.',
        '这也是 DNA，写着几种蛋白质的制造指令。',
      ],
      [
        386,
        393,
        'Why does a mitochondrion have DNA of its own?',
        '线粒体里面，怎么也有一份自己的 DNA？',
      ],
    ],
  ],
  [
    394,
    'kinship',
    [
      [
        395,
        403,
        'Genes are copied down the generations. Compare them and you can spot relatives.',
        '基因一代代复制。彼此对照，能认出远亲。',
      ],
      [
        404,
        411,
        'The ancestors of mitochondria were bacteria living lives of their own.',
        '线粒体的祖先，曾经是独立生活的细菌。',
      ],
      [
        412,
        420,
        'One came to live inside another cell. Over generations they became inseparable.',
        '后来，它住进另一种细胞。一代代过去，彼此再也分不开了。',
      ],
    ],
  ],
  [
    421,
    'oxygen',
    [
      [
        421,
        428,
        'Remember the oxygen at the end of the electron chain? Take a breath.',
        '还记得接过电子的氧气吗？请吸一口气。',
      ],
    ],
  ],
  [
    429,
    'sunlight',
    [
      [
        430,
        439,
        'Long before us, photosynthetic microbes were releasing oxygen into the water.',
        '远在人类出现以前，水中的微生物就借着阳光释放氧气。',
      ],
    ],
  ],
  [
    440,
    'sky',
    [
      [
        440,
        448,
        'Over immense stretches of time, oxygen accumulated in the air.',
        '经过漫长的岁月，氧气渐渐在大气中积累。',
      ],
    ],
  ],
  [
    449,
    'air',
    [
      [
        449,
        458,
        'We inherit more than DNA. Even the air we breathe was shaped by lives beyond our family tree.',
        '我们继承的还有空气。留下它的，远不止我们的祖先。',
      ],
    ],
  ],
  [
    459,
    'again',
    [
      [460, 466, 'Do you recognize this cell?', '还认得这个细胞吗？'],
      [
        468,
        475,
        'Many of the proteins we marked in gold have gone. The work continues.',
        '许多金色的蛋白质已经不在了。工作还在继续。',
      ],
    ],
  ],
  [
    476,
    'flows',
    [
      [
        477,
        484,
        'Energy flows through space. It powers this cell’s renewal.',
        '能量流过空间。借着它，细胞不断更新自己。',
      ],
      [
        486,
        494,
        'Information travels through time. Each new cell inherits instructions to rebuild.',
        '信息穿过时间。下一代细胞仍能照着它制造零件。',
      ],
    ],
  ],
  [
    495,
    'history',
    [
      [
        497,
        508,
        'If so much of a cell is fleeting, how has life on Earth lasted billions of years?',
        '组成生命的许多物质转瞬即逝，生命如何在地球上绵延了几十亿年？',
      ],
    ],
  ],
  [
    509,
    'page',
    [
      [
        510,
        517,
        'In 1943 a physicist, Erwin Schrödinger, posed a question.',
        '1943 年，物理学家薛定谔提出了一个问题。',
      ],
    ],
  ],
  [
    518,
    'question',
    [
      [
        519,
        529,
        'Today, perhaps for the first time, we can ask it together with an AI.',
        '今天，我们或许第一次可以和人工智能一起追问——',
      ],
    ],
  ],
  [530, 'closing', []],
]
