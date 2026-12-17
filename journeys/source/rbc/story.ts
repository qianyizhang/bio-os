import type { Source, Term, BloodChapter } from '../shared/story.ts'
import { offset } from '../shared/timeline.ts'
import { terms as dna } from '../dna/story.ts'
export const refs = {
  carrier: {
    title: 'Transferrin · two iron-binding lobes',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4479283/',
    note: 'Transferrin-mediated cellular iron delivery. Exported ferrous iron is oxidized before ferric iron binds to one site in each lobe. The second occupied site is shown for context.',
  },
  tf: {
    title: 'Human transferrin · 3V83',
    url: 'https://www.rcsb.org/structure/3V83',
    note: 'Protein Data Bank, chain A. The teaching surface is a smoothed density envelope of a crystallized human transferrin variant. The two iron coordinates come from the deposited structure. Loading and delivery are schematic.',
  },
  gap: {
    title: 'Geometry of splenic slits',
    url: 'https://doi.org/10.1073/pnas.1606751113',
    note: 'Pivkin and colleagues, slit geometry and simulation conditions. The slit between endothelial cells can be much narrower than the red cell. The drawing shows retention in a section. It does not calculate a mechanical cutoff.',
  },
  cardiac: {
    title: 'Cardiac Atlas · moving section',
    url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
    note: 'The Cardiac Atlas Animated model from med-assets supplies the valve leaflets and the timing of its 0.8-second cycle. Chamber walls, vessel junctions and supporting cords are newly drawn in 3D. Contraction and timing are adapted for this lesson. The enlarged cell follows an illustrative three-dimensional path. The near wall opens before the cell arrives. Valve leaflets become translucent as it passes. These are viewing aids. The vessels joining the organs are schematic. No continuous lumen, clinical flow or measured transit is inferred.',
  },
  turnover: {
    title: 'Red Blood Cell Population Dynamics',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4717490/',
    note: 'Higgins, introduction and key points. About two million cells enter circulation per second in a typical healthy adult. Clearance roughly balances production. The background population illustrates concurrent work.',
  },
  epo: {
    title: 'How the kidney senses oxygen',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4497972/',
    note: 'Renal oxygen sensing and erythropoietin production. The hormone supports survival of responsive erythroid precursors. The section on erythropoietin-dependent survival includes proerythroblasts. The gold dots are illustrative copies of the circulating signal. They do not track an individual molecule or show binding kinetics.',
  },
  lineage: {
    title: 'Human red cell development',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9029096/',
    note: 'Molecular and cellular mechanisms that regulate human erythropoiesis. Stem cells, progenitor survival and the macrophage at the center of a marrow island. Intermediate progenitors are compressed.',
  },
  divide: {
    title: 'How many divisions remain?',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3630836/',
    note: 'Hu and colleagues, figure 4D. The successive sorted human populations underwent four, three, two, one and zero divisions in culture. One division stands for multiple generations here.',
  },
  size: {
    title: 'Developing cell sizes',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8864112/',
    note: 'Human erythroblast microscopy, discussion of reference diameters. A basophilic cell is approximately 12–17 micrometers across. The model uses 15 micrometers for this stage.',
  },
  marrow: {
    title: 'Adult marrow distribution',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12501630/',
    note: 'Marrow distribution, figure 3. Blood-forming marrow can persist in the upper thighbone near the hip. Distribution varies with age. This example selects a site below the femoral head.',
  },
  globin: {
    title: 'Hemoglobin subunit beta',
    url: 'https://www.ncbi.nlm.nih.gov/gene/3043',
    note: 'Official human gene name and symbol. HBB encodes the beta chain. The companion film follows this gene through transcription and translation.',
  },
  protein: {
    title: 'From a message to a protein',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK26829/',
    note: 'Alberts and colleagues, chapter 6. Ribosomes translate messenger ribonucleic acid. The cutaway reuses the cell in the companion film.',
  },
  output: {
    title: 'Hemoglobin content of a mature red cell',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12617565/pdf/#page=4',
    note: 'Adult red cell reference of roughly 30 picograms, about 270 million hemoglobin molecules. The visible copies are a sample.',
  },
  eject: {
    title: 'Erythroblast enucleation at a glance',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11529606/',
    note: 'Nuclear condensation, polarization and extrusion with a thin membrane covering. A macrophage can engulf the resulting pyrenocyte. The force and membrane dynamics are illustrative.',
  },
  mature: {
    title: 'Reticulocyte maturation',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5742207/',
    note: 'Organelle clearance in mammals. Maturation continues in the circulation over roughly one to two days. Removal processes overlap and include membrane remodeling.',
  },
  shape: {
    title: 'Human red cell mechanics',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5395917/',
    note: 'Figure 1 and discussion of healthy cells. About 8 micrometers across and 2 micrometers thick, with a lipid bilayer and a supporting protein network. The model uses an authored biconcave profile.',
  },
  pass: {
    title: 'Deformation in confined flow',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9253111/',
    note: 'Human cells in narrow microfluidic channels, including 2.7 × 3 micrometers. The film uses an illustrative 5 micrometer throat. It does not solve fluid flow, membrane mechanics or transit time.',
  },
  air: {
    title: 'Oxygen enters blood',
    url: 'https://www.nhlbi.nih.gov/health/lungs/breathing-benefits',
    note: 'Gas exchange between air sacs and small blood vessels. The air–blood barrier and the paths of individual oxygen molecules are enlarged.',
  },
  heart: {
    title: 'Pulmonary and systemic circuits',
    url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
    note: 'Blood passes from the right heart to the lungs and from the left heart to the rest of the body. The section shows four valves. The connecting vessels show representative branches.',
  },
  transit: {
    title: 'Lung capillary transit',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3043789/',
    note: 'Discussion of commonly cited resting pulmonary capillary transit times of 0.75–1 second. Timing varies with flow. The film expands this interval.',
  },
  transport: {
    title: 'Cooperative oxygen binding',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK54103/',
    note: 'Oxygen Transport, hemoglobin saturation and the oxygen dissociation curve. Four hemes, cooperative binding, standard conditions and tissue delivery. The individual binding events are a teaching sequence. The cutaway enlarges the oxygen and iron markers.',
  },
  curve: {
    title: 'Standard human oxygen curve',
    url: 'https://pubmed.ncbi.nlm.nih.gov/35496/',
    note: 'Severinghaus (1979), equation 1. Fractional saturation at standard conditions, sampled at 1 millimeter of mercury intervals from 0 to 120. Acidity, temperature, carbon dioxide and red cell chemistry can shift this curve. This is an equilibrium reference, not a prediction for an individual.',
  },
  oxy: {
    title: 'Oxygenated human hemoglobin · 2DN1',
    url: 'https://www.rcsb.org/structure/2DN1',
    note: 'Protein Data Bank, biological assembly 1. Four actual heme and oxygen sites. The first residue in each chain is unresolved. Only the 570 shared backbone positions are aligned between structures.',
  },
  deoxy: {
    title: 'Deoxygenated human hemoglobin · 2HHB',
    url: 'https://www.rcsb.org/structure/2HHB',
    note: 'The companion film’s four globin chains and hemes. Interpolation between this structure and 2DN1 illustrates a conformational difference. The O₂ trajectories and order of binding are authored.',
  },
  age: {
    title: 'The aging red cell',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8006275/',
    note: 'How Do Red Blood Cells Die? Normal human cells circulate for about 120 days on average. Multiple removal signals have been proposed. No exact timer or single trigger is assumed.',
  },
  spleen: {
    title: 'Splenic filtration',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6156670/',
    note: 'Red cell mechanics in the human spleen. Cells must deform to pass through narrow gaps. The scene follows one possible route to clearance.',
  },
  iron: {
    title: 'Macrophages and systemic iron',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6741611/',
    note: 'Red cell ingestion and heme breakdown in macrophages, including those in the spleen and liver. Ferroportin exports iron and transferrin transports it in plasma.',
  },
  flux: {
    title: 'A whole-body recycling rate',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6318427/',
    note: 'Liver iron sensing and body iron homeostasis. Approximately 20–25 milligrams of iron per day enter adult plasma from macrophage recycling. This is a population of cells, not one cell’s iron content.',
  },
  sickle: {
    title: 'Why sickle hemoglobin can form fibers',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK620341/',
    note: 'Genetic basis and pathophysiology. Valine replaces glutamate at position six of the mature beta chain. Deoxygenated sickle hemoglobin can polymerize. Deformation depends on concentration, oxygenation and time. The example is schematic.',
  },
  anatomy: {
    title: 'BodyParts3D · body, skeleton and upper femur',
    url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html',
    note: 'BodyParts3D © The Database Center for Life Science, 4.0. Teaching editions from med-assets. FJ3259 is the left femur. The shell, marrow backing and struts in the cutaway are authored teaching geometry.',
  },
  organs: {
    title: 'Anatomy Workshop · thorax and abdomen',
    url: 'https://zenodo.org/records/10047263',
    note: 'Jakob Wasserthal and the TotalSegmentator contributors, University Hospital Basel, v2.0.1, case s1233. Five lung lobes, heart, trachea, aorta, liver, kidneys and spleen retain their shared frame. A shared display fit places the group inside a separate skeleton. Lung lobes, heart and liver have a small surface inset for visual separation. The aorta meets the heart shell.',
  },
} satisfies Record<string, Source>
export const duration = 540 + offset
// Each caption has an onset, a focus label and a single thought. Times are film seconds.
const shots = [
  {
    start: 0,
    short: 'Signal',
    place: 'Kidneys',
    title: 'Who calls for more red cells?',
    life: 'Before the cell forms',
    fact: 'Oxygen sensing',
    detail: 'Kidney → marrow',
    sources: 'epo lineage marrow anatomy organs heart',
    cues: [
      {
        at: 0,
        focus: 'Kidneys',
        text: 'Follow one human <r>red blood cell (RBC)</r> from its beginnings in bone marrow to its last journey.',
      },
      {
        at: 10,
        focus: 'Kidneys',
        text: 'When kidney tissue gets less oxygen, specialized cells release more of a hormone, <a>erythropoietin (EPO)</a>.',
      },
      {
        at: 16,
        focus: 'Signal',
        text: 'The gold dots represent hormone molecules entering the blood. Blood leaves the kidney through a renal vein.',
      },
      {
        at: 22,
        focus: 'Signal',
        text: 'The blood carries the signal through the heart and lungs, then out to many tissues.',
      },
      {
        at: 29,
        focus: 'Femur',
        text: 'One branch supplies the upper <a>femur</a>, the thighbone just below the hip.',
      },
      {
        at: 35,
        focus: 'Femur',
        text: 'Here the outer bone opens to reveal one place where red cells can form in adults.',
      },
      {
        at: 41,
        focus: 'Marrow',
        text: 'The pale supports are <a>trabeculae</a>. Look between them for a cluster of cells in the red marrow.',
      },
      {
        at: 49,
        focus: 'Marrow',
        text: 'The cells are enlarged here. Follow the coral cell already inside the gap.',
      },
      {
        at: 53,
        focus: 'Signal',
        text: 'The gold dot marks erythropoietin reaching the <r>red cell precursor</r>.',
      },
      {
        at: 58,
        focus: 'Precursor',
        text: 'The signal helps this precursor survive. Now follow the cell as it develops.',
      },
    ],
  },
  {
    start: 50,
    short: 'Divide',
    place: 'Bone marrow',
    title: 'Follow one daughter',
    life: 'Marrow · early stages',
    fact: '4 divisions in culture',
    detail: 'From a human proerythroblast',
    sources: 'lineage divide marrow',
    cues: [
      {
        at: 0,
        focus: 'Precursor',
        text: 'This <r>proerythroblast</r> is an early red cell precursor. Several generations separate it from a blood-forming stem cell.',
      },
      {
        at: 9,
        focus: 'Macrophage',
        text: 'Developing cells often gather around a <v>macrophage</v>. This support cell helps them mature.',
      },
      {
        at: 18,
        focus: 'Precursor',
        text: 'After copying its genetic material, the precursor divides. Watch the narrowing waist.',
      },
      {
        at: 28,
        focus: 'Daughter',
        text: 'Two daughters emerge. We follow the one with the bright rim.',
      },
      {
        at: 37,
        focus: 'Daughter',
        text: 'The lineage divides again. Each generation becomes smaller as the cells specialize.',
      },
    ],
  },
  {
    start: 96,
    short: 'Globin',
    place: 'Bone marrow',
    title: 'Pack in hemoglobin',
    life: 'Marrow · synthesis',
    fact: '~270 million molecules',
    detail: 'Typical mature cell total',
    sources: 'globin protein size output deoxy',
    cues: [
      {
        at: 0,
        focus: 'Nucleus',
        text: 'The developing cell’s nucleus holds <b>deoxyribonucleic acid (DNA)</b>.',
      },
      {
        at: 8,
        focus: 'Nucleus',
        text: 'The <b>hemoglobin subunit beta (HBB)</b> gene provides instructions for one protein chain.',
      },
      {
        at: 16,
        focus: 'Ribosomes',
        text: 'Ribosomes read <a>messenger ribonucleic acid (mRNA)</a> to build chains in the cytoplasm.',
      },
      {
        at: 24,
        focus: 'Hemoglobin',
        text: 'Two <c>alpha chains</c> and two <r>beta chains</r> form adult hemoglobin. Each chain carries a heme.',
      },
      {
        at: 33,
        focus: 'Hemoglobin',
        text: 'More copies accumulate. The cell will rely on them long after it loses its nucleus.',
      },
    ],
  },
  {
    start: 136,
    short: 'Exit',
    place: 'Bone marrow',
    title: 'Let the nucleus go',
    life: 'Marrow · late stage',
    fact: 'One nucleus expelled',
    detail: 'Enucleation',
    sources: 'eject lineage mature',
    cues: [
      {
        at: 0,
        focus: 'Nucleus',
        text: 'The nucleus compacts. This late precursor has finished dividing.',
      },
      {
        at: 9,
        focus: 'Nucleus',
        text: 'The nucleus shifts to one side. The bright collar marks where the cell will pinch off.',
      },
      {
        at: 18,
        focus: 'Nucleus',
        text: 'A thin coat of membrane surrounds the departing nucleus. This is <v>enucleation</v>.',
      },
      {
        at: 27,
        focus: 'Reticulocyte',
        text: 'Only one side becomes a red cell. The young cell without a nucleus is a <r>reticulocyte</r>.',
      },
      {
        at: 36,
        focus: 'Macrophage',
        text: 'A nearby macrophage engulfs the wrapped nucleus, called a pyrenocyte.',
      },
    ],
  },
  {
    start: 181,
    short: 'Mature',
    place: 'Marrow → blood',
    title: 'Travel lighter',
    life: 'First 1–2 days in blood',
    fact: '1–2 days',
    detail: 'Final maturation in blood',
    sources: 'mature lineage heart',
    cues: [
      {
        at: 0,
        focus: 'Reticulocyte',
        text: 'The young cell enters the bloodstream. It still carries a few ribosomes and other internal structures.',
      },
      {
        at: 10,
        focus: 'Remnants',
        text: 'Pre-existing messages can still be read briefly. No nucleus remains to make new copies.',
      },
      {
        at: 20,
        focus: 'Remnants',
        text: 'The cell clears its remaining machinery, including mitochondria, and sheds membrane.',
      },
      {
        at: 32,
        focus: 'Red cell',
        text: 'Its shape settles into a flexible disc. Follow this disc toward the heart.',
      },
    ],
  },
  {
    start: 224,
    short: 'Shape',
    place: 'Bloodstream',
    title: 'Look at the edge',
    life: 'Circulation · repeated trips',
    fact: 'Two concave faces',
    detail: 'Continuous membrane',
    sources: 'shape pass heart',
    cues: [
      {
        at: 0,
        focus: 'Rim',
        text: 'A mature red cell is about <r>8 micrometers</r> across. Rotate it to see the thick rim.',
      },
      {
        at: 8,
        focus: 'Center',
        text: 'Each face curves inward. Light through the thin middle makes the center look pale.',
      },
      {
        at: 16,
        focus: 'Center',
        text: 'There is no hole. A continuous membrane encloses the hemoglobin.',
      },
      {
        at: 25,
        focus: 'Rim',
        text: 'This shape leaves extra membrane for bending. Ahead is the lung’s network of tiny vessels.',
      },
    ],
  },
  {
    start: 258,
    short: 'Load',
    place: 'Lungs',
    title: 'Pick up oxygen',
    life: 'Each lung passage',
    fact: '~0.75–1 second',
    detail: 'Resting lung capillary transit',
    sources: 'air heart transit transport curve oxy deoxy organs',
    cues: [
      {
        at: 0,
        focus: 'Air sac',
        text: 'A tiny air sac called an <c>alveolus</c> sits beside a capillary, a blood vessel with a thin wall.',
      },
      {
        at: 9,
        focus: 'Oxygen',
        text: 'Oxygen molecules (O₂) diffuse from air to blood, down a difference in oxygen partial pressure.',
      },
      {
        at: 19,
        focus: 'Red cell',
        text: 'Follow oxygen through the red cell membrane. Inside are millions of copies of <r>hemoglobin</r>.',
      },
      {
        at: 29,
        focus: 'Heme',
        text: 'Each heme contains one <a>iron</a> atom. Here are four iron sites on a single protein.',
      },
      {
        at: 39,
        focus: 'Oxygen',
        text: 'One oxygen molecule can bind reversibly at each site. Watch the four sites fill in this cutaway.',
      },
      {
        at: 49,
        focus: 'Hemoglobin',
        text: 'Binding changes the protein’s shape. Occupied sites make further binding more favorable. This is <c>cooperativity</c>.',
      },
      {
        at: 61,
        focus: 'Oxygen',
        text: 'Higher oxygen pressure favors loading. The curve describes a population of sites across many molecules.',
      },
      {
        at: 70,
        focus: 'Hemoglobin',
        text: 'At high pressure the curve flattens. Most sites are already occupied.',
      },
      {
        at: 79,
        focus: 'Red cell',
        text: 'Oxygen now rides in the cell. Pulmonary veins lead back to the left heart.',
      },
    ],
  },
  {
    start: 346,
    short: 'Squeeze',
    place: 'Small vessels',
    title: 'Fit through a gap',
    life: 'One capillary passage',
    fact: '5 µm opening',
    detail: 'Illustrative constriction',
    sources: 'pass shape',
    cues: [
      {
        at: 0,
        focus: 'Red cell',
        text: 'A resting disc is wider than this passage. Its membrane has room to change shape.',
      },
      {
        at: 9,
        focus: 'Throat',
        text: 'Watch the disc stretch and narrow as it enters. The surrounding wall stays put.',
      },
      {
        at: 18,
        focus: 'Red cell',
        text: 'The membrane and its supporting network bend together. The cell passes in single file.',
      },
      {
        at: 29,
        focus: 'Throat',
        text: 'The trailing edge clears the narrowest point and the cell recovers its shape.',
      },
      { at: 37, focus: 'Red cell', text: 'Beyond the narrow passage, the disc opens out again.' },
    ],
  },
  {
    start: 389,
    short: 'Deliver',
    place: 'Body tissues',
    title: 'Release the cargo',
    life: 'Each tissue passage',
    fact: 'Lower oxygen pressure',
    detail: 'Net release into tissues',
    sources: 'transport curve air heart oxy deoxy',
    cues: [
      {
        at: 0,
        focus: 'Tissue',
        text: 'Working tissue consumes oxygen. Oxygen pressure falls outside the vessel.',
      },
      {
        at: 10,
        focus: 'Oxygen',
        text: 'Inside our cell, lower oxygen pressure favors release from <r>hemoglobin</r>.',
      },
      {
        at: 21,
        focus: 'Heme',
        text: 'One oxygen molecule leaves its iron site. Three remain bound in this example.',
      },
      {
        at: 31,
        focus: 'Oxygen',
        text: 'Across many molecules, some sites remain filled. Oxygen diffuses toward the tissue.',
      },
      {
        at: 41,
        focus: 'Tissue',
        text: 'Blood returns through veins to the right heart. The cell can repeat the lung–tissue circuit many times.',
      },
    ],
  },
  {
    start: 442,
    short: 'Clear',
    place: 'Spleen',
    title: 'The last passage',
    life: 'About 120 days on average',
    fact: '~120 days',
    detail: 'Average red cell lifespan',
    sources: 'age spleen gap iron organs',
    cues: [
      {
        at: 0,
        focus: 'Spleen',
        text: 'Time passes. Our cell ages over many trips. There is no exact countdown to its removal.',
      },
      {
        at: 10,
        focus: 'Slit',
        text: 'The spleen tests flexibility. The gaps between lining cells are much tighter than the capillary we crossed.',
      },
      {
        at: 19,
        focus: 'Red cell',
        text: 'Here we follow an older cell that is retained. Reduced flexibility can contribute.',
      },
      {
        at: 29,
        focus: 'Macrophage',
        text: 'A <v>macrophage</v> wraps around the retained cell. Several signals may influence this decision.',
      },
      {
        at: 40,
        focus: 'Macrophage',
        text: 'Inside the macrophage, hemoglobin breaks down. Look for the iron that once held oxygen.',
      },
    ],
  },
  {
    start: 492,
    short: 'Recycle',
    place: 'Spleen → marrow',
    title: 'Follow the iron',
    life: 'Next generation',
    fact: '20–25 milligrams a day',
    detail: 'Whole-body recycling in adults',
    sources: 'iron flux carrier tf organs lineage turnover',
    cues: [
      {
        at: 0,
        focus: 'Iron',
        text: 'The red cell’s journey has ended. Its <a>iron</a> can travel again.',
      },
      {
        at: 9,
        focus: 'Iron',
        text: 'Macrophages in the spleen and liver recover iron from heme. Some is stored, and some leaves through ferroportin.',
      },
      {
        at: 17,
        focus: 'Transferrin',
        text: 'After oxidation, the iron binds to <c>transferrin</c>. Each of its two lobes can carry one iron ion.',
      },
      {
        at: 27,
        focus: 'Marrow',
        text: 'The carrier delivers iron to developing cells in bone marrow.',
      },
      {
        at: 36,
        focus: 'Precursor',
        text: 'A new cell can use the recovered iron to make heme. The iron outlives the cell.',
      },
      {
        at: 42,
        focus: 'Marrow',
        text: 'In a healthy adult, about <r>two million red cells</r> enter the blood every second. About as many leave it.',
      },
    ],
  },
] satisfies BloodChapter[]
export const terms = {
  atrium: {
    name: 'Atrium',
    color: 'v',
    description:
      'A receiving chamber. The right atrium receives venous blood from the body and the left atrium receives blood from the lungs.',
    labels: [],
    ref: 'heart',
  },
  ventricle: {
    name: 'Ventricle',
    color: 'r',
    description:
      'A pumping chamber. The right ventricle sends blood to the lungs and the left sends it to the body.',
    labels: [],
    ref: 'heart',
  },
  valves: {
    name: 'Heart valves',
    color: 'a',
    description:
      'Moving flaps guide flow. Tricuspid and pulmonary valves serve the right side. Mitral and aortic valves serve the left.',
    labels: [],
    ref: 'heart',
  },
  vena: {
    name: 'Inferior vena cava',
    color: 'c',
    description: 'A large vein carrying blood from the lower body to the right atrium.',
    labels: [],
    ref: 'heart',
  },
  pulmonary: {
    name: 'Pulmonary circulation',
    color: 'c',
    description:
      'Blood travels from the right ventricle to the lungs through pulmonary arteries, then returns through pulmonary veins to the left atrium.',
    labels: [],
    ref: 'heart',
  },
  aorta: {
    name: 'Aorta',
    color: 'r',
    description: 'The main artery leaving the left ventricle. Its branches supply the body.',
    labels: [],
    ref: 'heart',
  },
  vein: {
    name: 'Vein',
    color: 'c',
    description:
      'A vessel that returns blood toward the heart. Blood from the kidney drains into a renal vein.',
    labels: ['Signal'],
    ref: 'heart',
  },
  femur: {
    name: 'Femur',
    color: 'a',
    description:
      'The thighbone. The rounded head fits into the hip socket. The cutaway opens just below it.',
    labels: ['Femur'],
    ref: 'anatomy',
  },
  struts: {
    name: 'Trabeculae',
    color: 'a',
    description:
      'Thin supports that form a network inside spongy bone. The spaces can contain blood-forming marrow.',
    labels: ['Marrow'],
    ref: 'marrow',
  },

  red: {
    name: 'Red blood cell (RBC)',
    color: 'r',
    description:
      'An erythrocyte. A mature human red cell has a flexible membrane, hemoglobin and no nucleus.',
    labels: ['Red cell'],
    ref: 'shape',
  },
  kidney: {
    name: 'Kidney',
    color: 'c',
    description:
      'Specialized cells in this organ respond to reduced tissue oxygen by making more erythropoietin.',
    labels: ['Kidneys'],
    ref: 'epo',
  },
  epo: {
    name: 'Erythropoietin (EPO)',
    color: 'a',
    description:
      'A circulating hormone that supports the survival of responsive red cell precursors.',
    labels: ['Signal'],
    ref: 'epo',
  },
  marrow: {
    name: 'Red bone marrow',
    color: 'c',
    description:
      'Blood-forming tissue within bones. The upper thighbone is one possible site in adults.',
    labels: ['Marrow'],
    ref: 'marrow',
  },
  stem: {
    name: 'Blood-forming stem cell',
    color: 'r',
    description:
      'An ancestor of red cells and other blood cell types. Several stages lead to a committed precursor.',
    labels: ['Precursor'],
    ref: 'lineage',
  },
  precursor: {
    name: 'Proerythroblast',
    color: 'r',
    description: 'An early, dividing red cell precursor that still contains a nucleus.',
    labels: ['Precursor'],
    ref: 'divide',
  },
  island: {
    name: 'Erythroblastic island',
    color: 'v',
    description: 'A group of red cell precursors supported by a central macrophage.',
    labels: ['Macrophage'],
    ref: 'lineage',
  },
  macro: {
    name: 'Macrophage',
    color: 'v',
    description:
      'A cell that engulfs material. Marrow macrophages help developing cells. Splenic macrophages can ingest old cells.',
    labels: ['Macrophage'],
    ref: 'iron',
  },
  daughter: {
    name: 'Daughter cell',
    color: 'r',
    description:
      'One of the two cells formed when a parent cell divides. The rim marks the lineage we follow.',
    labels: ['Daughter'],
    ref: 'divide',
  },
  nucleus: {
    name: dna.nucleus.name,
    color: 'b',
    description: dna.nucleus.description,
    labels: ['Nucleus'],
    ref: 'eject',
  },
  gene: {
    name: dna.gene.name,
    color: 'b',
    description: dna.gene.description,
    labels: ['Nucleus'],
    ref: 'globin',
  },
  dna: {
    name: dna.dna.name,
    color: 'b',
    description: dna.dna.description,
    labels: ['Nucleus'],
    ref: 'protein',
  },
  mrna: {
    name: dna.mrna.name,
    color: 'a',
    description: dna.mrna.description,
    labels: ['Ribosomes'],
    ref: 'protein',
  },
  ribosome: {
    name: dna.ribosome.name,
    color: 'v',
    description: dna.ribosome.description,
    labels: ['Ribosomes'],
    ref: 'protein',
  },
  hb: {
    name: dna.hemoglobin.name,
    color: 'r',
    description: dna.hemoglobin.description,
    labels: ['Hemoglobin'],
    ref: 'deoxy',
  },
  heme: {
    name: dna.heme.name,
    color: 'a',
    description: dna.heme.description,
    labels: ['Heme'],
    ref: 'oxy',
  },
  expel: {
    name: 'Enucleation',
    color: 'v',
    description:
      'The late erythroblast expels its compact nucleus. Only the larger part continues toward a mature red cell.',
    labels: ['Nucleus'],
    ref: 'eject',
  },
  pyreno: {
    name: 'Pyrenocyte',
    color: 'v',
    description:
      'The expelled nucleus with a thin layer of cytoplasm and its own membrane covering.',
    labels: ['Nucleus'],
    ref: 'eject',
  },
  retic: {
    name: 'Reticulocyte',
    color: 'r',
    description:
      'A young red cell after enucleation. It temporarily retains some protein-making machinery.',
    labels: ['Reticulocyte'],
    ref: 'mature',
  },
  organelle: {
    name: 'Organelle',
    color: 'v',
    description:
      'A specialized structure inside a cell. Reticulocytes remove remaining mitochondria as they mature.',
    labels: ['Remnants'],
    ref: 'mature',
  },
  disc: {
    name: 'Biconcave disc',
    color: 'r',
    description:
      'A disc with a depression in both faces. The two sides stay connected around the rim.',
    labels: ['Center', 'Rim'],
    ref: 'shape',
  },
  membrane: {
    name: 'Membrane',
    color: 'r',
    description:
      'A thin lipid layer with a supporting protein network. It encloses the cell even when the disc bends.',
    labels: ['Rim', 'Red cell'],
    ref: 'shape',
  },
  alveolus: {
    name: 'Alveolus',
    color: 'c',
    description:
      'A microscopic air sac. A thin barrier separates its air from blood in a nearby capillary.',
    labels: ['Air sac'],
    ref: 'air',
  },
  capillary: {
    name: 'Capillary',
    color: 'c',
    description:
      'A narrow vessel where substances can exchange between blood and the surroundings.',
    labels: ['Throat', 'Air sac'],
    ref: 'pass',
  },
  oxygen: {
    name: 'Molecular oxygen (O₂)',
    color: 'c',
    description: 'Two oxygen atoms travel together. A single molecule can bind to one heme iron.',
    labels: ['Oxygen'],
    ref: 'transport',
  },
  pressure: {
    name: 'Oxygen partial pressure',
    color: 'c',
    description:
      'The pressure associated with dissolved oxygen. A difference in this pressure drives net diffusion.',
    labels: ['Oxygen'],
    ref: 'transport',
  },
  coop: {
    name: 'Cooperativity',
    color: 'c',
    description:
      'As oxygen binds to hemoglobin, further oxygen binding generally becomes more favorable.',
    labels: ['Hemoglobin'],
    ref: 'transport',
  },
  saturation: {
    name: 'Oxygen saturation',
    color: 'c',
    description:
      'The percentage of heme binding sites that carry oxygen, averaged over many hemoglobin molecules.',
    labels: ['Hemoglobin'],
    ref: 'curve',
  },
  tissue: {
    name: 'Tissue',
    color: 'c',
    description: 'Cells that consume oxygen, here illustrated as muscle fibers beside a capillary.',
    labels: ['Tissue'],
    ref: 'transport',
  },
  sickle: {
    name: 'Sickle hemoglobin (HbS)',
    color: 'r',
    description:
      'A beta-chain substitution can cause deoxygenated hemoglobin to assemble into fibers that stiffen a cell. Open Compare during Squeeze.',
    labels: ['Throat'],
    ref: 'sickle',
  },
  spleen: {
    name: 'Spleen',
    color: 'v',
    description: 'An organ that filters blood and helps remove aging or damaged cells.',
    labels: ['Spleen'],
    ref: 'spleen',
  },
  slit: {
    name: 'Splenic slit',
    color: 'c',
    description:
      'A narrow opening between cells lining a blood channel in the spleen. A red cell must bend sharply to pass.',
    labels: ['Slit'],
    ref: 'gap',
  },
  iron: {
    name: 'Iron',
    color: 'a',
    description: 'The element at the center of heme. Releasing oxygen leaves this atom in place.',
    labels: ['Iron', 'Heme'],
    ref: 'iron',
  },
  ferro: {
    name: 'Ferroportin',
    color: 'a',
    description:
      'A membrane transporter that exports iron from cells, including recycling macrophages.',
    labels: ['Iron'],
    ref: 'iron',
  },
  transferrin: {
    name: 'Transferrin',
    color: 'c',
    description:
      'A blood protein with two lobes. Each can hold one ferric iron ion in a cleft. Ferrous iron is oxidized before loading.',
    labels: ['Transferrin'],
    ref: 'carrier',
  },
  units: {
    name: 'Length and pressure units',
    color: 'c',
    description:
      'One millimeter (mm) equals 1,000 micrometers (µm) or one million nanometers (nm). Oxygen pressure here is expressed in millimeters of mercury (mmHg).',
    labels: ['Red cell'],
    ref: 'transport',
  },
} satisfies Record<string, Term<keyof typeof refs>>
const vocabulary = [
  'red kidney epo vein femur struts marrow stem precursor units',
  'precursor island macro daughter marrow',
  'nucleus dna gene mrna ribosome hb heme units',
  'expel pyreno nucleus retic macro',
  'retic organelle red',
  'disc membrane red units vein vena atrium ventricle valves pulmonary',
  'alveolus capillary oxygen heme iron hb pressure coop saturation units pulmonary atrium ventricle valves aorta',
  'capillary membrane red sickle',
  'tissue oxygen pressure saturation heme hb vein vena pulmonary',
  'spleen slit macro red',
  'iron ferro transferrin marrow precursor',
]
export const mechanism = [
  ['Kidney cells', 'Reduced local oxygen', 'More erythropoietin in blood'],
  ['Marrow precursors', 'Growth support', 'Two daughters at each division'],
  ['Ribosomes', 'Globin messages and amino acids', 'Chains that assemble with heme'],
  ['Late erythroblast', 'Condensed nucleus', 'Reticulocyte and pyrenocyte'],
  ['Reticulocyte', 'Residual machinery', 'Mature red cell'],
  [
    'Membrane and supporting network',
    'Excess area relative to a sphere of equal volume',
    'A flexible disc',
  ],
  ['Hemoglobin', 'Higher oxygen pressure', 'More occupied heme sites'],
  ['Red cell membrane', 'Confinement and flow', 'Reversible deformation'],
  ['Blood and tissue', 'Lower tissue oxygen pressure', 'Net transfer to tissue'],
  ['Splenic macrophage', 'Retained older red cell', 'Engulfment and breakdown'],
  ['Macrophage and transferrin', 'Recovered iron', 'Iron available to new cells'],
]
export const chapters = shots.map((shot, i) => ({
  ...shot,
  start: i ? shot.start + offset : 0,
  vocab: vocabulary[i],
}))
