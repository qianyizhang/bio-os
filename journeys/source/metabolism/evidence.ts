import type { Source } from '../shared/story.ts'

export const cite = (title: string, url: string, note: string): Source => ({ title, url, note })
export const book = (id: string, title: string, note: string) =>
  cite(title, 'https://www.ncbi.nlm.nih.gov/books/NBK' + id + '/', note)
export const paper = (id: string, title: string, note: string) =>
  cite(title, 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/', note)
export const pmc = (id: string, title: string, note: string) =>
  cite(title, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC' + id + '/', note)
export const pdb = (id: string, title: string, note: string) =>
  cite('Structure ' + id + ' · ' + title, 'https://www.rcsb.org/structure/' + id, note)
export const nih = (slug: string, title: string, note: string) =>
  cite('NIDDK · ' + title, 'https://www.niddk.nih.gov/health-information/' + slug, note)
export const digestive = {
  digest: nih(
    'digestive-diseases/digestive-system-how-it-works',
    'Your digestive system',
    'How does food move through my GI tract? The mouth, esophagus, stomach and small intestine sections describe chewing, muscular waves, mixing and the gradual release of chyme. The pancreas contributes digestive juice.',
  ),
  bowel: book(
    '459366',
    'Anatomy of the small intestine',
    'Small intestinal cell types and blood supply. The enterocytes on the villi carry a much finer brush of microvilli. Endocrine cells are interspersed through the epithelium.',
  ),
  uptake: book(
    '597379',
    'Nutrient absorption',
    'Carbohydrate absorption and the small intestinal villi illustration. A selected route for glucose crosses two sides of an enterocyte. Most long-chain dietary fat follows a different route into lymph.',
  ),
  portal: book(
    '554589',
    'The hepatic portal system',
    'Anatomy and blood supply. Venous drainage from the intestine reaches the liver and then the central veins via sinusoids. The blue graphic represents venous blood.',
  ),
}
export const tissues = {
  liver: pmc(
    '5293555',
    'Liver glucose metabolism in humans',
    'Glucose entry, phosphorylation by glucokinase and hepatic glucose production. GLUT2 is a principal model for facilitated transport in the liver. The review discusses uncertainty about the routes of glucose release.',
  ),
  store: pmc(
    '4802397',
    'Glycogen metabolism in humans',
    'Glycogen structure, synthesis and breakdown. Chains use α-1,4 links with α-1,6 branches. Muscle uses its own glycogen locally. Liver can supply blood glucose during fasting.',
  ),
  action: pmc(
    '6170977',
    'Petersen & Shulman · Insulin action and resistance',
    'Tissue-specific sections on skeletal muscle, white adipose tissue and liver. Insulin promotes muscle glucose transport and storage, restrains lipolysis and helps suppress liver glucose production through direct and indirect routes.',
  ),
  muscle: paper(
    '7733259',
    'Insulin and GLUT4 in human muscle',
    'Human skeletal muscle membrane fractions, abstract and results. Insulin recruits glucose transporter 4 (GLUT4) to surface membranes. The vesicle motion is an illustration of the change in location.',
  ),
  transporter: pdb(
    '7WSN',
    'Human GLUT4',
    'Chain A. An inhibitor-bound transporter in detergent provides the fold. The moving gate is a separate schematic.',
  ),
  receptor: pdb(
    '6PXV',
    'Insulin receptor with insulin',
    'Human receptor chains A and C and insulin chains D–G. The deposit focuses on the extracellular portion with four insulins. It does not prescribe occupancy in a living cell.',
  ),
  insulin: pdb(
    '1TRZ',
    'Human insulin',
    'Chains A and B, one pair selected from a zinc-containing hexamer crystal. Cleavage, storage, movement and assembly are illustrated independently.',
  ),
  kinase: pdb(
    '1V4S',
    'Glucokinase',
    'Human enzyme, chain A. The crystal contains glucose and an activator. The illustration omits the activator and uses a schematic transfer of phosphate.',
  ),
}

export const endocrine = {
  pancreas: pmc(
    '7124086',
    'The pancreas · anatomy and histology',
    'The exocrine pancreas sends digestive secretions from acini into ducts. Endocrine cells collect in separate islets. The microscopic fields are independent examples.',
  ),
  islet: pmc(
    '1413730',
    'Cabrera et al. · Architecture of human islets',
    'Results and confocal sections of human pancreas. Alpha, beta and delta cells are interspersed and closely associated with vessels. The colors, cell counts and the capillary path in our reconstruction are illustrative.',
  ),
  control: book(
    '279127',
    'Endotext · Glucagon physiology',
    'Secretion and actions of glucagon. Glucose and other inputs regulate alpha cells. Glucagon supports hepatic glucose production. The state of the liver and the composition of a meal matter.',
  ),
  trigger: cite(
    'Rorsman & Ashcroft · Beta-cell electrical activity',
    'https://journals.physiology.org/doi/10.1152/physrev.00008.2017',
    'Electrical activity in human beta cells and the sections on ATP-sensitive potassium and voltage-gated calcium channels. Human cells have several contributing channels. The film follows a selected triggering path.',
  ),
  cargo: pmc(
    '9174382',
    'Secretory granules and cAMP',
    'Granule composition and exocytosis. Mature granules store insulin and C-peptide. Condensed insulin with zinc forms a dense core. Release is regulated at multiple steps.',
  ),
  making: paper(
    '32894308',
    'The making of insulin in health and disease',
    'Figure 1 and the account of biosynthesis. The initial chain loses its signal peptide. Proinsulin passes through the Golgi and processing in secretory granules produces mature insulin and C-peptide.',
  ),
  exocytosis: pmc(
    '7966131',
    'Insulin granule biogenesis and exocytosis',
    'Granule transport, docking, priming and fusion. Different modes of release exist. The drawing follows one full-fusion event without assigning duration.',
  ),
  clearance: pmc(
    '7440908',
    'The measurement of insulin clearance',
    'Introduction and hepatic extraction. Insulin enters the portal circulation first. Secretion and the amount surviving passage through the liver are different quantities.',
  ),
}
