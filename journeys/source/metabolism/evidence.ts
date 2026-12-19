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
