// Keep the original paragraph anchors (#p21, etc.) when reading article.md.
// Each passage starts at one of these IDs. The Chinese prompts label film links.
export const paragraphIds = [
  21, 24, 30, 33, 36, 39, 42, 45, 59, 62, 65, 68, 71, 74, 77, 80,
  83, 86, 89, 95, 109, 114, 119, 124, 129, 134, 139, 144, 149, 154, 159, 164,
  169, 174, 179, 184, 189, 194, 199, 204, 209, 214, 219, 224, 238, 243, 248, 253,
  258, 263, 268, 273, 278, 283, 288, 293, 298, 303, 308, 313, 318, 323, 328, 342,
  347, 352, 357, 362, 367, 372, 377, 382, 387, 392, 397, 402, 407, 412, 417, 422,
  424, 438, 443, 448, 453, 458, 463, 468, 473, 478, 483, 488, 493, 498, 503, 508,
  522, 527, 532, 537, 542, 547, 552, 557, 562, 567, 572, 577, 582, 587, 592, 597,
  602, 607, 612, 617, 622, 627, 632, 646, 651, 656, 661, 666, 671, 676, 681, 686,
  691, 696, 701, 706, 711, 716, 721, 726, 731, 736, 741, 755, 760, 765, 770, 775,
  780, 785, 790, 795, 800, 805, 810, 815, 820, 825, 830, 835, 840, 854, 859, 864,
  869, 874, 879, 884, 889, 894, 899, 904, 909, 923, 928, 933, 938, 943, 948, 953,
  958, 963, 968, 973, 978, 983, 988, 993, 998, 1003, 1008, 1013, 1018,
]

export const sections = [
  [
    '引子',
    [
      ['ai', 21, '当机器可以成批提出猜想，科学家还需要做什么？', 'AI and biological conjectures'],
      [
        'question',
        33,
        '一个可以验证的猜想，和一个几代人都想继续追问的问题，相差多远？',
        'A question worth a lifetime',
      ],
    ],
  ],
  [
    '薛定谔的问题',
    [
      [
        'dublin',
        59,
        '把生物学交给一位研究物质的物理学家，他先看见了哪两个难题？',
        'The Dublin lectures',
      ],
      [
        'statistics',
        71,
        '大量分子的无规则运动，为什么能产生稳定的宏观规律？',
        'Order from disorder',
      ],
      [
        'gene',
        77,
        '一份遗传信息的载体那么小，热运动为什么没有轻易把它打乱？',
        'The smallness of a gene',
      ],
      ['crystal', 80, '要是晶体每一格都一样，它还能写下一段故事吗？', 'An aperiodic crystal'],
      ['dna', 86, '同一条分子链怎样既能记录差异，又能为下一份拷贝提供模板？', 'The double helix'],
    ],
  ],
  [
    '阳光与生命的秩序',
    [
      [
        'order',
        109,
        '画一条边界把细胞圈起来。为了维持内部的秩序，什么必须穿过这条线？',
        'Keeping a cell in order',
      ],
      [
        'radiation',
        139,
        '地球接收阳光，又把能量辐射回太空。进与出，究竟差在哪里？',
        'Earth’s radiation budget',
      ],
      ['leaf', 159, '在一片叶子里，水、光和空气中的碳分别去了哪里？', 'Inside a leaf'],
      [
        'respiration',
        164,
        '沿着食物和氧气走进线粒体，物质和能量还走同一条路吗？',
        'Food and respiration',
      ],
      [
        'mitchell',
        174,
        '为什么隔开两边溶液的那层膜，会成为利用能量的关键？',
        'Mitchell’s gradient',
      ],
      [
        'rotor',
        199,
        '在叶绿体和线粒体中，哪一部分在转动？哪一部分保持相对静止？',
        'A revolving enzyme',
      ],
      [
        'exceptions',
        219,
        '如果一个生态系统没有阳光，这段解释的哪一部分仍然成立？',
        'Where sunlight never reaches',
      ],
    ],
  ],
  [
    '一个细胞怎么知道自己是谁？',
    [
      [
        'cells',
        238,
        '如果只给你一份基因组序列，你能分辨肝细胞和神经细胞吗？',
        'What makes a cell different?',
      ],
      ['expression', 253, '相近的基因组，如何被读出不同的结果？', 'Reading the same genome'],
      [
        'division',
        258,
        '肝细胞分裂时，除了 DNA，还有什么会进入两个子细胞？',
        'What a daughter receives',
      ],
      [
        'regulation',
        278,
        '哪些分子保留了分裂前的痕迹？哪些关系需要重新建立？',
        'Regulating a program',
      ],
      [
        'turnover',
        288,
        '一个长期存在的细胞，能否靠不断更换的分子维持身份？',
        'Replacing molecules',
      ],
      [
        'river',
        303,
        '如果连河床都要靠流动的水来维护，河流的形态是怎样保持下来的？',
        'A river and its riverbed',
      ],
      [
        'maintenance',
        313,
        '把一个细胞的基因组和能量消耗都告诉你，够不够解释它的身份？',
        'The cost of staying the same',
      ],
    ],
  ],
  [
    '生命的连续性',
    [
      ['lineage', 342, '沿着一条细胞谱系逆流而上，我们能走多远？', 'A lineage through time'],
      ['germline', 367, '身体里哪些细胞把生命传到下一代？', 'The germ line'],
      ['reset', 377, '新一代的发育要从哪些改变中重新开始？', 'Resetting an identity'],
      ['elephant', 387, '造出一头新的大象，需要把大象的哪些东西传下去？', 'Rebuilding an elephant'],
      [
        'reprogram',
        407,
        '山中伸弥团队对小鼠成纤维细胞的研究，怎样改变了我们对细胞身份的理解？',
        'Reprogramming',
      ],
    ],
  ],
  [
    '衰老的父母为什么能生出年轻的孩子？',
    [
      ['damage', 438, '随着时间积累的损伤，会怎样影响下一代的起点？', 'Wear and damage'],
      [
        'oocyte',
        453,
        '一个陪伴母亲多年的卵母细胞，怎样参与一个新生命的开始？',
        'The age of an egg',
      ],
      [
        'clock',
        463,
        '在小鼠胚胎早期发育的研究中，甲基化这把尺子量到了什么？',
        'An embryonic clock',
      ],
      ['reset', 473, '哪些年龄的痕迹可以改变？哪些影响可能留给下一代？', 'Which marks are reset?'],
      [
        'renewal',
        488,
        '从头搭建一座城市，和一边生活一边改建它，分别需要保留什么？',
        'Rebuilding a city',
      ],
      [
        'brain',
        498,
        '假设大脑可以回到胚胎期的状态，那些共同生活的记忆会去哪里？',
        'The price of forgetting',
      ],
    ],
  ],
  [
    '生命为什么要发明死亡？',
    [
      [
        'failure',
        522,
        '失去能量供应，与动用已有的死亡机制，如何区分？',
        'Failure and active death',
      ],
      [
        'carrier',
        537,
        '回到线粒体，找到在呼吸链中传递电子的细胞色素 c。',
        'A carrier of electrons',
      ],
      [
        'release',
        542,
        '同一个蛋白质，换到了线粒体外膜的另一侧，会遇见哪些新伙伴？',
        'Cytochrome c in a new place',
      ],
      ['necroptosis', 552, '在程序性坏死的研究中，细胞膜发生了什么变化？', 'Necroptosis'],
      ['axon', 562, '一段轴突的解体，与整个神经细胞的死亡有何区别？', 'Losing an axon'],
      ['individual', 567, '一个细胞的消失，何时有利于整个个体？', 'What the individual gains'],
      [
        'aging',
        582,
        '在小鼠中改变一条通路和在人类组织中观察到它的活动，分别能说明什么？',
        'Evidence in aging tissues',
      ],
      [
        'tradeoff',
        597,
        '有些损害来自累积的损伤，有些可能来自对损伤的响应。怎样把两者分开？',
        'The cost of a response',
      ],
    ],
  ],
  [
    '生命是生命的环境',
    [
      ['selection', 646, '自然选择中的环境，哪些部分也在演化？', 'A changing environment'],
      ['day', 666, '当周期性的外界提示消失，生物的节律还会继续吗？', 'Keeping a day'],
      [
        'tube',
        671,
        '只看试管里蛋白质的变化，如何知道它走过了一个周期？',
        'A rhythm outside a cell',
      ],
      ['pace', 681, '地球的自转，怎样在分子组成的计时系统里留下痕迹？', 'The pace of a clock'],
      [
        'chase',
        701,
        '猎豹的改变会影响羚羊。羚羊的改变又怎样反过来影响猎豹？',
        'The cheetah and the gazelle',
      ],
      ['queen', 726, '在持续变化的环境中，保持原来的相对位置需要付出什么？', 'The Red Queen'],
    ],
  ],
  [
    '从合作到一个新的生命个体',
    [
      ['partners', 755, '今天的线粒体中，还能找到曾经独立生活的线索吗？', 'Once independent'],
      ['chloroplast', 775, '曾经分开的生命结合之后，新的整体能做什么？', 'A second partnership'],
      [
        'multicellular',
        780,
        '当许多细胞成为一个个体，它们怎样分担生存和繁殖的任务？',
        'Division of labor',
      ],
      [
        'conflict',
        790,
        '对一支细胞谱系有利的变化，如何危及它所依赖的身体？',
        'Conflicting interests',
      ],
      [
        'individual',
        805,
        '随着合作与分工的出现，我们所说的个体发生了什么变化？',
        'What counts as one?',
      ],
      [
        'oxygen',
        825,
        '谁改变了地球大气中氧气的含量？这个变化对不同的生命意味着什么？',
        'An atmosphere with oxygen',
      ],
      [
        'inheritance',
        835,
        '从未成为我们祖先的生物，给今天的我们留下了什么？',
        'The world as inheritance',
      ],
    ],
  ],
  [
    '生命与时间',
    [
      [
        'histories',
        854,
        '一天、一个人的一生、一个物种的历史，各自留下了怎样的痕迹？',
        'Different kinds of time',
      ],
      [
        'history',
        884,
        '我们和遥远的生物之间，哪些相似之处见证了共同的历史？',
        'An evolutionary record',
      ],
      [
        'choices',
        889,
        '对过去的痕迹，什么时候需要保留、修改或者清除？',
        'Remembering and forgetting',
      ],
    ],
  ],
  [
    '再问生命是什么',
    [
      [
        'questions',
        923,
        '带着今天的实验和观察，回到薛定谔当年的问题。我们还想问什么？',
        'Returning to the questions',
      ],
      [
        'continuity',
        963,
        '组成生命的材料不断更替，生命的连续性究竟来自哪里？',
        'Continuity through change',
      ],
      ['flows', 973, '试着沿空间追踪能量，沿时间追踪信息。两条路径在哪里相遇？', 'Two flows'],
      [
        'again',
        983,
        '把短暂的部分与漫长的历史放在一起，会产生什么新的疑问？',
        'What is life, again?',
      ],
      [
        'ai',
        993,
        '与人工智能一起讨论生命时，谁又能提出一个值得几代人追问的问题？',
        'Can AI ask a great question?',
      ],
    ],
  ],
].map(([title, group], i) => {
  const id = i ? String(i).padStart(2, '0') : 'intro'
  return {
    title,
    id,
    passages: group.map(([name, line, prompt, topic]) => ({
      id: id + '.' + name,
      line,
      prompt,
      topic,
    })),
  }
})
export const passages = sections.flatMap((s) => s.passages)
