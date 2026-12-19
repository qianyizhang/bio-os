import type { Source } from './story.ts'

export const sharedRefs = {
  marrow: {
    title: 'Red marrow in the femur',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12501630/',
    note: 'Marrow distribution in the proximal femur varies with age. This scene shows a representative site.',
  },
  hbb: {
    title: 'Hemoglobin subunit beta · gene 3043',
    url: 'https://www.ncbi.nlm.nih.gov/gene/3043',
    note: 'National Center for Biotechnology Information, human gene record. The official name is hemoglobin subunit beta. HBB is its symbol.',
  },
  divide: {
    title: 'How many divisions remain?',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3630836/',
    note: 'Hu and colleagues, figure 4D. The successive sorted human populations underwent four, three, two, one and zero divisions in culture. One division stands for multiple generations here.',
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
