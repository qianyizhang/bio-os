// A change of subject can happen during a single tracking shot. The film owns
// these links and their scope. The evidence records live with the journeys.
const turnover = [
  'Gold and blue distinguish two groups of proteins. The experiment followed isotope labels in mouse liver and heart mitochondria. We illustrate a difference in lifetimes without assigning a rate or a fraction to this cell.',
  '金色和蓝色区分两批蛋白质。实验用同位素标记追踪小鼠肝脏和心脏线粒体中的蛋白质。画面示意寿命的差异，不能据此推算这个细胞内的更替速度或比例。',
]
const normal = [
  'A teaching cutaway of a liver cell. The membrane and organelle shapes are landmarks. The selected mitochondrion, its DNA and the machinery on its inner membrane are enlarged at different scales.',
  '肝细胞剖面示意。细胞膜和细胞器的轮廓帮助辨认位置。线粒体、其中的 DNA 和内膜上的分子机器分别放大。',
]
const release = [
  'An alternative outcome in one mammalian pathway. A single opening represents outer membrane permeabilization. Release alone does not establish that a cell will die. We return to the intact case after the hand.',
  '哺乳动物细胞的一种可能结局。用一处开口示意线粒体外膜通透性的改变。只看到释放，无法断定细胞一定会死。手的例子之后回到外膜完整的情形。',
]
const closing = [
  'An interpretation of the last paragraphs of Wang’s essay. The question about AI is open. No conversation with a live model takes place in this film.',
  '本片对王晓东文章结尾的演绎。关于人工智能的提问保持开放。片中没有接入实时对话。',
]

export const context = {
  cell: {
    label: ['Liver cell', '肝细胞'],
    journey: 'river.genome',
    passage: '03.cells',
    refs: 'liver',
    scope: normal,
  },
  inside: {
    label: ['Mitochondrion', '线粒体'],
    journey: 'turbine.sides',
    passage: '02.mitchell',
    scope: normal,
  },
  turnover: {
    label: ['Protein turnover', '蛋白质更替'],
    journey: 'river.turnover',
    passage: '03.turnover',
    scope: turnover,
  },
  river: {
    label: ['Wang’s river', '河流的比喻'],
    journey: 'river.river',
    passage: '03.river',
    refs: 'flux',
    scope: [
      'Wang’s analogy. Look for a bend that holds its shape and the water that leaves it. The light that mends the bank stands for the work of maintaining a cell.',
      '这是王晓东的比喻。留意形状依旧的河湾和已经远去的水。岸边重新连起来的亮线，象征细胞维持自身的工作。',
    ],
  },
  upkeep: {
    label: ['Renewal', '更新与维持'],
    journey: 'turbine.spend',
    passage: '03.maintenance',
    scope: [
      'Replacing proteins is one of many activities that cost a cell energy.',
      '更换蛋白质是细胞中许多需要消耗能量的活动之一。',
    ],
  },
  fold: {
    label: ['Inner membrane', '线粒体内膜'],
    journey: 'turbine.sides',
    passage: '02.mitchell',
    scope: [
      'The camera follows the inner membrane into an enlarged section. The matrix lies above it and the space between membranes below it.',
      '沿内膜进入放大的剖面。上方是线粒体基质，下方是膜间隙。',
    ],
  },
  relay: {
    label: ['Electron transport', '电子传递'],
    journey: 'turbine.electrons',
    passage: '02.respiration',
  },
  pumping: {
    label: ['Proton gradient', '质子梯度'],
    journey: 'turbine.gradient',
    passage: '02.mitchell',
  },
  motor: {
    label: ['Protons returning', '质子回流'],
    journey: 'turbine.return',
    passage: '02.mitchell',
    scope: [
      'A gold plus sign follows the direction of proton return near the ring. Its path compresses changes of occupancy and charge in the enzyme. No individual atom is tracked.',
      '金色加号示意质子经过转子环附近时的回流方向。路径简化了酶中结合位置和电荷的变化，未追踪单个原子。',
    ],
  },
  shaft: {
    label: ['ATP synthase', 'ATP 合酶'],
    journey: 'turbine.turn',
    passage: '02.rotor',
    scope: [
      'Based on bovine mitochondrial ATP synthase, PDB 6ZPO. Its inhibitor IF1 is omitted. The rotating shaft, highlighted binding site and departing ATP illustrate coupling. This is not a simulation of atomic motion.',
      '参考牛线粒体 ATP 合酶结构 6ZPO，省去抑制蛋白 IF1。用转轴、发亮的结合位点和离开的 ATP 示意能量耦合。未模拟原子运动。',
    ],
  },
  work: {
    label: ['Cellular work', '细胞做功'],
    journey: 'turbine.spend',
    passage: '03.maintenance',
    scope: [
      'Energy from respiration maintains the gradient as protons return. The water mill is an analogy for doing work as a difference diminishes.',
      '质子在回流，呼吸链也在利用能量维持梯度。水车的比喻是为了说明如何利用差异的消减做功。',
    ],
  },
  carrier: {
    label: ['Electron carrier', '电子载体'],
    journey: 'death.carrier',
    passage: '06.carrier',
  },
  release: {
    label: ['Outer membrane', '线粒体外膜'],
    journey: 'death.release',
    passage: '06.release',
    refs: 'death horse wang',
    scope: release,
  },
  assembly: {
    label: ['Apoptosome', '凋亡小体'],
    journey: 'death.release',
    offset: 42,
    destination: ['Assembling the apoptosome', '凋亡小体的组装'],
    passage: '06.release',
    refs: 'wang wheel cascade',
    scope: [
      'The 1996 cell-free experiments required other factors including dATP. The sevenfold structure shown here comes from later work. We enlarge cytochrome c and simplify the steps that activate caspases.',
      '1996 年的无细胞实验还需要 dATP 等条件。画面里的七重对称结构来自后来的研究。细胞色素 c 已放大，激活半胱天冬酶的过程经过简化。',
    ],
  },
  hand: {
    label: ['A developing hand', '发育中的手'],
    journey: 'death.whole',
    passage: '06.individual',
    refs: 'digits',
    scope: [
      'A separate example of tissue remodeling. Growth and several cell death pathways can contribute. The changing silhouette does not identify the molecular pathway used by an individual cell.',
      '另一个组织塑形的例子。生长和多种细胞死亡途径都可能参与。手的轮廓变化不能说明每个细胞采用的分子途径。',
    ],
  },
  return: {
    label: ['Intact mitochondrion', '完整的线粒体'],
    journey: 'death.carrier',
    passage: '06.carrier',
    scope: [
      'We return to the case in which the membrane stayed intact and electron transport continued. The release sequence explored a different possible outcome.',
      '镜头回到外膜完整、电子传递仍在进行的情形。前面演示的是另一种可能的结局，并不表示细胞死亡可以倒放。',
    ],
  },
  instructions: {
    label: ['Protein instructions', '制造蛋白质的指令'],
    journey: 'partners.dependence',
    passage: '08.partners',
    refs: 'genes transfer import',
    scope: [
      'Most mitochondrial proteins are encoded in nuclear DNA and imported. The small loop contains only a minority of the instructions needed for the machinery.',
      '大部分线粒体蛋白质由细胞核里的基因编码，合成后输入线粒体。小环只携带制造这套机器所需的一小部分指令。',
    ],
  },
  genome: {
    label: ['Mitochondrial DNA', '线粒体 DNA'],
    journey: 'partners.traces',
    passage: '08.partners',
    refs: 'genes',
    scope: [
      'A greatly enlarged circular DNA molecule in a human mitochondrion. The winding and markings do not give sequence, packing or copy number.',
      '示意人类线粒体中的一条环状 DNA，已大幅放大。缠绕和标记不表示实际序列、包装方式或拷贝数。',
    ],
  },
  kinship: {
    label: ['Ancient kinship', '远古的亲缘'],
    journey: 'partners.origin',
    passage: '08.partners',
  },
  oxygen: {
    label: ['Oxygen', '氧气'],
    journey: 'turbine.electrons',
    offset: 44,
    passage: '02.respiration',
    refs: 'transfer resp',
    scope: [
      'Molecular oxygen is the final electron acceptor in this respiratory chain. A pair of red spheres recalls the earlier handoff. The two views are separated by immense spans of time.',
      '氧分子是这条呼吸链的最终电子受体。一对红球呼应先前的交接。前后两个画面相隔着漫长的地质时间。',
    ],
  },
  sunlight: {
    label: ['Sunlit water', '阳光下的水域'],
    journey: 'inheritance.producers',
    passage: '08.oxygen',
    scope: [
      'An imagined ancient ocean with oxygen-producing microbes modeled on modern cyanobacteria. Dissolved oxygen is greatly enlarged.',
      '想象中的古海洋。产氧微生物以现代蓝细菌为参照。水中的氧分子已大幅放大。',
    ],
  },
  sky: {
    label: ['Earth’s atmosphere', '地球大气'],
    journey: 'inheritance.air',
    passage: '08.oxygen',
    scope: [
      'Oxygen accumulated in stages as production and consumption changed. The light on the horizon marks a change of scale. It gives no oxygen curve.',
      '随着产生与消耗的变化，大气氧分阶段积累。天际线上的光表示尺度变换，不能据此推算氧含量。',
    ],
  },
  air: {
    label: ['A shared inheritance', '共同继承的世界'],
    journey: 'inheritance.inheritance',
    passage: '08.inheritance',
    refs: 'air balance light',
    scope: [
      'A shared environment is a different kind of inheritance from a DNA sequence. Present-day oxygen continues to cycle.',
      '我们继承的环境和遗传的 DNA 序列属于两种不同意义的传承。今天的氧气仍在循环。',
    ],
  },
  again: {
    label: ['The same liver cell', '同一个肝细胞'],
    journey: 'river.turnover',
    passage: '03.turnover',
    scope: turnover,
  },
  flows: {
    label: ['Space and time', '空间与时间'],
    journey: 'memory.flows',
    passage: '10.flows',
    refs: 'work copy origin',
    scope: [
      'Gold represents energy transfers. Mint represents inherited information across generations of cells. This is a conceptual view. The liver cell is not a germ cell.',
      '金色表示能量传递，薄荷绿表示信息沿细胞世代传递。两者是概念示意。肝细胞不是生殖细胞。',
    ],
  },
  history: {
    label: ['Continuity', '生命的连续性'],
    journey: 'memory.lineage',
    passage: '10.continuity',
    refs: 'origin deep rock',
    scope: [
      'The question adapts Wang’s conclusion. Evidence for early life is incomplete. The picture cannot date its origin.',
      '问题改写自王晓东的结语。早期生命留下的证据并不完整，画面没有给出生命起源的年代。',
    ],
  },
  page: {
    label: ['Dublin · 1943', '都柏林 · 1943'],
    journey: 'prologue.dublin',
    passage: '01.dublin',
    refs: 'dublin date',
    scope: [
      'The title recalls Schrödinger’s 1943 Dublin lectures, published as a book the following year. The page is an illustration.',
      '片名呼应薛定谔 1943 年在都柏林的讲座。讲座内容在次年成书。纸页为本片创作。',
    ],
  },
  question: {
    label: ['An open question', '未完的提问'],
    journey: 'epilogue.conversation',
    passage: '10.ai',
    refs: '',
    scope: closing,
  },
  closing: {
    label: ['What Is Life?', '生命是什么？'],
    journey: 'epilogue.next',
    passage: '10.ai',
    refs: '',
    scope: closing,
  },
}

// Retain source URLs and study locators from the reference works while
// describing only the structures and actions actually visible in Watch.
export const notes = {
  'river.liver': [
    'The hepatocyte electron micrograph informs the nuclear, surface and cytoplasmic landmarks. The cutaway is an illustration.',
    '肝细胞透射电镜图提供细胞核、细胞表面和细胞质的形态参照。画面为剖面示意。',
  ],
  'turbine.structure': [
    'Spikes, Montgomery and Walker. The bovine monomer in state 1 was inhibited by IF1. We omit IF1 to illustrate rotation.',
    'Spikes、Montgomery 和 Walker 解析的牛线粒体单体处于状态 1，带有抑制蛋白 IF1。演示转动时省去了 IF1。',
  ],
  'turbine.work': [
    'ATP-driven pumps provide an example of how the cell couples ATP use to work. Here the camera stays with the machinery that produces ATP.',
    '文献以 ATP 驱动的泵为例说明细胞怎样利用 ATP 做功。本片镜头停留在制造 ATP 的机器上。',
  ],
  'death.wheel': [
    'Zhou et al. The structure contains seven human Apaf-1 molecules and seven horse cytochrome c molecules. Assembly order and movement are illustrative. We retain the enlarged carrier from the previous view at one site.',
    'Zhou 等人解析的结构含有七个来自人的 Apaf-1 和七个来自马的细胞色素 c。组装顺序和运动为示意。保留上一幕放大的载体，放在其中一个位置。',
  ],
  'partners.genes': [
    'Figure 14-58 and the summary describe the human mitochondrial genome. It encodes 13 polypeptides. Most mitochondrial proteins are encoded by nuclear genes.',
    '图 14-58 和本节小结介绍人类线粒体基因组。它编码 13 种多肽。多数线粒体蛋白质由细胞核内的基因编码。',
  ],
  'partners.transfer': [
    'A review of gene loss, transfer to the nucleus and the multiple origins of present mitochondrial proteins.',
    '综述线粒体基因的丢失、向细胞核的转移，以及今天线粒体蛋白质的多种来源。',
  ],
  'memory.work': [
    'Energy released in the breakdown of food can power cellular work through carriers such as ATP. The horizontal current combines many transfers.',
    '食物分解时释放的能量可以通过 ATP 等载体供细胞做功。横向的线把许多次能量传递放在一起。',
  ],
  'prologue.dublin': [
    'The section on Schrödinger locates the 1943 lectures in the Physics Lecture Theatre in the Fitzgerald Building.',
    '薛定谔一节记载了 1943 年讲座的地点，位于菲茨杰拉德楼的物理讲堂。',
  ],
  'prologue.date': [
    'The publication record dates the first edition of What Is Life? to 1944. The 1943 date on screen refers to the lectures.',
    '出版记录显示《生命是什么？》初版于 1944 年。片中的 1943 年是讲座的年份。',
  ],
}

export const credits = [
  [
    'Based on Wang Xiaodong’s essay in The Intellectual, 20 December 2026. Script, illustrations and motion by Bio OS. Rendered with Three.js.',
    '根据王晓东 2026 年 12 月 20 日发表于《知识分子》的文章改编。文稿、示意与动画由 Bio OS 制作。使用 Three.js 渲染。',
  ],
  [
    'Protein Data Bank, CC0. The film uses reduced traces of the pig respiratory chain (5GUP), horse cytochrome c (1HRC), bovine ATP synthase (6ZPO) and the human Apaf-1 complex with horse cytochrome c (3JBT). These separate specimens share an illustrative setting.',
    '蛋白质数据库 PDB，CC0。使用猪呼吸链复合体 5GUP、马细胞色素 c 1HRC、牛 ATP 合酶 6ZPO 和人 Apaf-1 与马细胞色素 c 组成的复合体 3JBT 的简化骨架。不同标本在同一示意场景中呈现。',
  ],
  [
    'Modern coastlines from Natural Earth, public domain. The river, hand, ancient cells and ocean are original illustrations. The page recalling Dublin is an interpretation of a historical event.',
    '现代海岸线来自公有领域的 Natural Earth 数据。河流、手、古代细胞和海洋均为原创示意。都柏林的纸页是对历史事件的演绎。',
  ],
]
