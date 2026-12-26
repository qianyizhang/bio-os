// Ranges are half-open seconds in the original chapter. Keep its linked
// camera, actions, terms, evidence and translations together when retiming.
// An override replaces both captions at the same source cue.
const take = (source, from, to, lines = {}) => ({ source, from, to, lines })
const insert = (scene) => ({ scene })
export const cuts = {
  'cell-death': {
    extract: insert('extract'),
    location: take('death.release', 0, 42, {
      0: [
        'Inside a mitochondrion',
        '在线粒体里',
        'In a living cell, cytochrome c normally carries electrons along the inner membrane. Look below it for a second membrane.',
        '在活细胞里，细胞色素 c 通常在线粒体内膜一侧传递电子。往下看，还有一层膜。',
      ],
      31: [
        'Cause or consequence?',
        '原因还是结果？',
        'During apoptosis, researchers found more cytochrome c in the fluid outside mitochondria. Could it simply have escaped as the cell came apart?',
        '研究人员在凋亡细胞的胞质中发现了更多细胞色素 c。会不会只是细胞解体时漏了出来？',
      ],
    }),
    remove: insert('remove'),
    restore: insert('restore'),
  },
  'biological-clock': {
    tube: take('clock.tube', 0, 28, {
      0: [
        'Can this tube keep time?',
        '试管能计时吗？',
        'Inside the glass are parts of a clock from cyanobacteria. No whole cells. No sunrise or sunset. What could mark a day?',
        '玻璃管里是蓝细菌生物钟的几个部件。没有完整细胞，也没有日出日落。靠什么标记一天？',
      ],
      18: [
        'What would count as a tick?',
        '看什么来计时？',
        'A clear liquid gives little away. Look for a change in the largest of these proteins, KaiC.',
        '从清澈的液体看不出什么。把目光移向其中最大的蛋白质 KaiC，看看它有什么变化。',
      ],
    }),
    hand: take('clock.tube', 28, 67, {
      28: [
        'Meet the clock hand',
        '找到指针',
        'This protein is KaiC. Look down its central opening. Each shade marks one copy of the protein.',
        '这个蛋白质叫 KaiC。沿着中心的孔看下去，每种颜色标出一个拷贝。',
      ],
      57: [
        'A mark we can count',
        '可计数的标记',
        'Either of these two sites can carry a phosphate group. Now pull back. How much of the KaiC in the tube carries phosphate?',
        '这两个位点都能带上磷酸基团。退回到整支试管，带有磷酸基团的 KaiC 占多少？',
      ],
    }),
    predict: insert('predict'),
    rhythm: insert('rhythm'),
  },
  individuality: {
    swimmer: take('partners.individual', 19, 58, {
      19: [
        'Who moves the sphere?',
        '谁在推动绿球？',
        'The large swimmer is Volvox carteri, a green alga. Its smaller relative is a single cell. We see them here at different scales.',
        '大球是绿藻中的一种团藻，旁边的小个子是它的单细胞近亲。两者的显示比例不同。',
      ],
    }),
    labor: take('partners.labor', 0, 32, {
      0: [
        'Choose a parent cell',
        '找找下一代从哪来',
        'About two thousand small cells propel this Volvox sphere. Which cell could build a new sphere in its usual asexual cycle?',
        '这个团藻球体靠约两千个小细胞游动。在通常的无性生殖中，哪个细胞能长成下一个球体？',
      ],
    }),
    inversion: take('partners.labor', 32, 68, {
      32: [
        'Inside out',
        '从里到外',
        'A young Volvox embryo has its future swimming surface on the inside. In this section, follow the gold face as four lips peel back.',
        '团藻幼胚将来用于游动的一面朝内。观察剖面中的金色一面，看开口处的四片组织怎样翻向外侧。',
      ],
    }),
    daughter: take('partners.unit', 0, 49, {
      0: [
        'Find a daughter colony',
        '找到子球',
        'Inside this parent Volvox are young spheres. Each began with one large reproductive cell called a gonidium.',
        '这个团藻母球内有许多子球。每一个都始于一个称为生殖胞的大细胞。',
      ],
      41: [
        'One swimmer, two jobs',
        '一个球体，两种分工',
        'The small surface cells move the parent. In this asexual cycle, the large cells inside build the next swimmers.',
        '小小的表层细胞推动母球游动。在这种无性生殖中，内部的大细胞孕育下一代。',
      ],
    }),
  },
  'dna-copying': {
    helix: take('crystal.letters', 0, 51, {
      0: [
        'Where will these strands go?',
        '旧链会去哪里？',
        'Look at the two twisting strands of this short DNA crystal model. If the DNA were copied twice, where would the original strands end up?',
        '看看这段 DNA 晶体模型中相互缠绕的两条链。复制两次以后，最初的两条链会在哪里？',
      ],
      40: [
        'A rule for pairing',
        '配对的规则',
        'A usually pairs with T, and G with C. Either strand can guide the assembly of its partner. Must the original pair stay together?',
        'A 通常与 T 配对，G 与 C 配对。每条链都能指导另一条链的合成。原来的两条链还会在一起吗？',
      ],
    }),
    predict: insert('pairs'),
    first: insert('first'),
    second: insert('second'),
  },
  'atp-synthase': {
    sides: take('turbine.sides', 0, 46, {
      0: [
        'What if the membrane leaks?',
        '膜漏了会怎样？',
        'This fold belongs to the inner membrane of a mitochondrion. It separates two spaces. A tiny motor here depends on the difference between them.',
        '这是线粒体内膜的一道褶皱。它隔开两个空间。这里有一台微小的马达，靠两侧的差异工作。',
      ],
      38: [
        'A difference across the fold',
        '膜两侧的差异',
        'Pumps move protons from the matrix above to the space below. Both charge and proton concentration favor a return.',
        '质子泵把质子从上方的基质送到下方的空间。电荷和质子浓度的差异都推动质子返回。',
      ],
    }),
    motor: take('turbine.return', 0, 57, {
      0: [
        'One route back',
        '一条回路',
        'Protons can return through the motor, ATP synthase. The green head makes ATP, a molecule cells use to power work.',
        '质子可以经由一台分子马达，也就是 ATP 合酶返回。绿色头部合成 ATP，为细胞做功提供能量。',
      ],
    }),
    bypass: take('turbine.leak', 0, 30, {
      0: [
        'Keep the starting difference',
        '从同样的差异出发',
        'Watch the two sides of this mitochondrial membrane. The gold particles represent protons. Can every route across drive the motor?',
        '观察线粒体内膜两侧。金色小点代表质子。每条过膜的路都能驱动马达吗？',
      ],
    }),
    routes: take('turbine.leak', 10, 50, {
      10: [
        'Which path turns the ring?',
        '哪条路能带动转环？',
        'Follow a proton through ATP synthase. Compare it with one that takes the pink shortcut beside the motor.',
        '跟随一个质子穿过 ATP 合酶，再与从马达旁粉色近路通过的质子比较。',
      ],
      40: [
        'A crossing without a turn',
        '过了膜，没带动马达',
        'Both routes let protons return. Only the route through the motor couples that return to making ATP. A leak spends part of the difference as heat.',
        '两条路都能让质子返回。只有穿过马达的那条路，才能把回流与合成 ATP 联系起来。泄漏使部分能量以热的形式散失。',
      ],
    }),
  },
  'cell-identity': {
    division: take('river.division', 0, 36, {
      0: [
        'Can a cell keep its place?',
        '能记住读到哪里吗？',
        'A liver cell is preparing to divide. As DNA packs into chromosomes, what happens to proteins that help the cell read its genes?',
        '一个肝细胞正准备分裂。当 DNA 压缩成染色体，帮助细胞读取基因的蛋白质去了哪里？',
      ],
    }),
    sites: insert('sites'),
    contact: insert('contact'),
    restart: take('river.daughters', 0, 55, {
      0: [
        'Reading again',
        '重新读取',
        'In cultured human liver tumor cells, researchers followed a regulatory protein called FoxA1. The rings mark DNA sites where it can bind.',
        '研究人员在培养的人肝癌细胞中追踪调控蛋白 FoxA1。圆环标出它能结合的 DNA 位点。',
      ],
      47: [
        'A bookmark has limits',
        '书签只能解释一部分',
        'Some contacts can survive division. They offer a clue to how certain genes restart. A whole cell’s identity takes more to explain.',
        '有些结合在分裂期间依然可以检测到。这为部分基因如何恢复表达提供了线索。整个细胞的身份还需要更多解释。',
      ],
    }),
  },
  rejuvenation: {
    egg: take('lineage.egg', 0, 20, {
      0: [
        'Does life start at zero?',
        '生命从零开始吗？',
        'This mouse egg was alive before fertilization. Imagine counting a new life from its first day. What would that count leave out?',
        '这枚小鼠卵细胞在受精前就已活着。如果从第一天起计算新生命的年龄，我们漏掉了什么？',
      ],
    }),
    stores: take('lineage.egg', 10, 58, {
      10: [
        'Look past the chromosomes',
        '染色体之外',
        'Find the chromosomes near the surface of this mouse egg. If we showed only DNA, how much of the starting cell would disappear from view?',
        '在小鼠卵细胞表面附近找到染色体。如果只画 DNA，这个起始细胞还有多少东西看不见？',
      ],
    }),
    stages: take('lineage.building', 0, 53, {
      0: [
        'Put development in order',
        '给发育排个序',
        'After fertilization in the mouse, two cells become four, then eight. The early divisions share out the contents of the egg.',
        '小鼠受精后，两个细胞变成四个，再变成八个。早期分裂将卵细胞的内容物分给子细胞。',
      ],
      31: [
        'Another way to tell time',
        '另一种计时方法',
        'Researchers can use chemical marks on DNA to estimate age. The pattern of these marks changes during development.',
        '研究人员可以用 DNA 上的化学标记估算年龄。这些标记的分布会随发育改变。',
      ],
      41: [
        'Make a prediction',
        '猜一猜',
        'Order the samples from early to late. As development moves forward, must a molecular estimate of age also rise?',
        '把样本从早到晚排好。随着发育向前推进，分子指标估算出的年龄也一定会上升吗？',
      ],
    }),
    age: take('newborn.clock', 0, 66, {
      59: [
        'A beginning with a past',
        '有来历的起点',
        'The egg brought supplies. Development moved forward while one age estimate fell. That dip cannot tell us whether all damage was erased.',
        '卵细胞带来了储备。发育向前推进，一项年龄估计却下降了。仅凭这次下降，无法断定所有损伤是否清零。',
      ],
    }),
  },
  sunlight: {
    leaf: take('sunlight.carbon', 0, 28, {
      0: [
        'A leaf for lunch',
        '午餐里的一片叶子',
        'Sunlight reaches this leaf. Carbon dioxide enters through the pore below. Which can return to another leaf after lunch, the carbon or the energy?',
        '阳光照在叶片上，二氧化碳从气孔进入。午饭之后，碳和能量，哪一个能绕一圈回到另一片叶子？',
      ],
    }),
    light: take('sunlight.light', 0, 49, {
      0: [
        'Inside a leaf',
        '叶片里面',
        'This green compartment is a chloroplast. Its stacks of flat sacs hold the pigments that capture light.',
        '这个绿色的结构是叶绿体。一叠叠扁囊的膜上有捕获光能的色素。',
      ],
      39: [
        'Where the two paths meet',
        '两条路在这里相遇',
        'These light-driven reactions supply energy and reducing power. The leaf uses them to build sugars with carbon from the air.',
        '光驱动的反应提供能量和还原力。叶片借此把空气中的碳合成糖。',
      ],
    }),
    meal: take('sunlight.food', 0, 52),
    paths: take('sunlight.heat', 0, 53, {
      43: [
        'Only one loop closes',
        '只有一个循环',
        'Another leaf can use that carbon again. Energy spreads as heat and Earth radiates energy away. The next leaf needs fresh light.',
        '另一片叶子能再次利用这个碳原子。能量以热的形式分散，地球也向外辐射能量。下一片叶子需要新的阳光。',
      ],
    }),
  },
  'oxygenated-earth': {
    source: take('inheritance.producers', 0, 56, {
      0: [
        'Oxygen here, but little in the air?',
        '水里有氧，空气里却很少？',
        'This modern cyanobacterium uses light to release oxygen from water. Can oxygen build up nearby while the air above still holds very little?',
        '这种现代蓝细菌借助光能从水中释放氧气。水里局部积累了氧气，上方的空气中还能几乎没有氧吗？',
      ],
    }),
    iron: take('inheritance.sinks', 0, 30, {
      0: [
        'An early ocean',
        '早期海洋',
        'Now imagine an ancient ocean. Amber flecks stand for dissolved iron that can react with the oxygen being made here.',
        '现在想象一片远古海洋。琥珀色小点代表溶解在水中、能和新生氧气反应的铁。',
      ],
    }),
    sinks: take('inheritance.sinks', 30, 62, {
      30: [
        'Hold production steady',
        '保持产氧不变',
        'A sink is a process that uses up oxygen. Here it keeps pace with production. What if the sink weakens?',
        '消耗氧气的过程叫作氧汇。这里，消耗刚好赶上产生。如果氧汇减弱呢？',
      ],
    }),
    rocks: take('inheritance.air', 0, 62, {
      52: [
        'Water before air',
        '从水域到大气',
        'Geological clues point to patches of oxygenated water before the great rise in the air. A local source alone cannot tell us what filled the sky.',
        '地质线索表明，大气含氧量大幅上升之前，已有局部水域含氧。仅凭局部产氧，推断不出整个大气的成分。',
      ],
    }),
  },
  coevolution: {
    seed: take('chase.limits', 0, 39, {
      0: [
        'Who shapes a pine cone?',
        '谁塑造了松果？',
        'Watch a crossbill reach for a seed in a lodgepole pine cone. Could this small bird influence the shape of cones in later generations?',
        '看交嘴雀怎样从扭叶松的松果里取种子。这只小鸟能影响后代松果的形状吗？',
      ],
    }),
    selection: insert('seeds'),
    squirrel: take('chase.worlds', 0, 32, {
      0: [
        'A third visitor',
        '第三位来客',
        'Crossbills can favor some cone traits by eating more seeds from other cones. What if a squirrel gets there first?',
        '交嘴雀从某些松果里吃掉更多种子，另一些松果的性状就可能占优势。如果松鼠捷足先登呢？',
      ],
    }),
    forests: take('chase.worlds', 21, 62, {
      21: [
        'Compare two forests',
        '比较两片森林',
        'In this forest red squirrels compete with crossbills for cones. Compare it with another forest where squirrels are absent.',
        '这片森林里，红松鼠和交嘴雀争夺松果。再看另一片没有红松鼠的森林。',
      ],
      32: [
        'Who gets the seeds?',
        '谁先得到种子？',
        'Watch for the squirrel as we change forests. Where squirrels are absent, crossbills may get more of the seeds.',
        '切换森林时留意松鼠。没有松鼠的地方，交嘴雀可能得到更多种子。',
      ],
      53: [
        'The answer depends on the forest',
        '答案因森林而异',
        'Both animals can shape selection on cones. Crossbills can have a stronger influence where squirrels are absent. The forests also differ in other ways.',
        '两种动物都能对松果施加选择压力。没有松鼠的地方，交嘴雀的影响可能更强。森林之间还存在其他差异。',
      ],
    }),
  },
}

export const credits = {
  'cell-death': [
    'Cytochrome c uses a backbone from horse protein, PDB 1HRC (CC0). The glassware, membrane opening and enlarged protein illustrate the comparison. No assay images are reproduced.',
    '细胞色素 c 的主链来自马蛋白结构 PDB 1HRC（CC0）。试管、膜开口和放大的蛋白质均为示意，未使用实验原图。',
  ],
  'biological-clock': [
    'KaiC uses PDB 1TF7 (Pattanayek et al., CC0). The backbone omits side chains and unresolved regions. The clock traces illustrate recurrence and hypothetical alternatives.',
    'KaiC 主链来自 PDB 1TF7（Pattanayek 等，CC0），省略侧链和未解析区域。曲线用于展示节律和备选预测。',
  ],
  individuality: [
    'Bio OS illustrations of Volvox carteri. The section uses fewer cells to show the inversion. The gold face and tracking light mark orientation.',
    'Bio OS 团藻示意模型。剖面减少了细胞数量，便于观察翻转。金色一面和亮点用于标记方向。',
  ],
  'dna-copying': [
    'The helix uses PDB 1BNA (Drew et al., CC0). Pairing diagrams and bands are schematic redrawings. The crystal and the bacterial DNA are separate examples.',
    '双螺旋取自 PDB 1BNA（Drew 等，CC0）。配对图与密度条带为示意。晶体结构与细菌 DNA 实验是不同的例子。',
  ],
  'atp-synthase': [
    'Bovine ATP synthase uses PDB 6ZPO (CC0). The moving model omits the inhibitor IF1. The return route and bypass are teaching illustrations.',
    '牛 ATP 合酶结构取自 PDB 6ZPO（CC0）。动态模型省略抑制蛋白 IF1。回流路径和旁路为教学示意。',
  ],
  'cell-identity': [
    'Bio OS diploid division model and schematic DNA contacts. The highlighted chromosome is a landmark. The drawings do not map individual gene positions.',
    '采用 Bio OS 二倍体分裂模型和 DNA 结合示意。高亮染色体仅用于定位，图中没有标定特定基因的位置。',
  ],
  rejuvenation: [
    'Bio OS mouse egg and embryo illustrations. Separate arrows summarize the directions reported by Kerepesi and colleagues. Lengths, slopes and positions do not encode measured ages.',
    'Bio OS 小鼠卵细胞与胚胎示意。分开的箭头概括 Kerepesi 等人报告的变化方向，长度、斜率和位置均不代表实测年龄。',
  ],
  sunlight: [
    'Bio OS leaf, chloroplast and cell cutaways. Markers follow selected atoms and omit most reaction intermediates. The two tracks carry different quantities.',
    '叶片、叶绿体和细胞剖面由 Bio OS 绘制。标记仅跟随选定的原子，省略大多数中间反应。两条路线代表不同物理量。',
  ],
  'oxygenated-earth': [
    'Present-day land mask from Natural Earth, public domain. Ancient shores, water, microbes and rock layers are schematic.',
    '现代陆地轮廓来自公有领域的 Natural Earth。远古海岸、水域、微生物和岩层均为示意。',
  ],
  coevolution: [
    'Bio OS crossbill, pine and squirrel models. Cone size and feeding motion are illustrative. The seed counts are invented for comparison.',
    '交嘴雀、松树和松鼠模型由 Bio OS 制作。松果大小和取食动作为示意，种子数为比较而设。',
  ],
}
