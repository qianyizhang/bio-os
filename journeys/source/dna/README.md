# DNA to protein · editable source

Open [the self-contained film](../../DNA-to-protein.html) in a current WebGL 2 browser. No server, installation or internet connection is needed for playback. Source links open external sites. See the [shared standard](../../design.md) for the teaching approach.

Space toggles play. G opens the glossary. D opens layers. M toggles camera motion. C cycles captions and clean video. Escape returns to the player. The silent film lasts 7 minutes 21 seconds. The first 20 seconds lead from the body into marrow. **Home** rewinds to that approach. **Cell** enters the developing cell directly. It introduces the hemoglobin subunit beta (HBB) gene and follows its message through the cell. Reduced motion starts paused. Select **Red marrow** in the glossary to see the cutaway at 0:08. **Back to film** returns to the original playhead. At 3:08, follow the message through the pore. The opening stays with the channel. At 6:14, inspect the iron site inside the folded chain. **Layers → See through obstructions** starts on at both sites. Switch it off and orbit to see what lies in front.

## Rebuild

Run these commands from [journeys/source](../) using Node.js 22.18 or a newer long-term support release and npm. The lockfile pins the bundler, Three.js and Playwright. The build writes the [collection](../../index.html) and seven standalone films. Keep the sibling HTML files together for navigation. Choose **Journeys** to visit [Cell division](../../Cell-division.html) or [Red cell life](../../RBC-lifecycle.html) and return to the same frame.

```sh
npm ci
npm run build
npm test
```

The test suite launches installed Google Chrome headlessly with an isolated, offline browser context. It exercises the chapters, first-use expansions and matching glossary definitions, a glossary detour and return, the ruler, layers, evidence access, playback, narrow layout and reduced motion. The [red cell checks](../rbc/test.cjs) cover jumps between the files.

| Owner | Responsibility |
| --- | --- |
| [story.ts](story.ts) | Chapter timing, short cues, term associations, subject and outcome summaries |
| [movie.js](movie.js) | Three.js actors, authored movement, evidence, directed camera and controls |
| [forms.js](../shared/forms.js) | Continuous strands, beveled base plates, folded ribbons, local separation and reduced background surfaces |
| [erythroblast.js](../shared/erythroblast.js) and [shapes.js](../shared/shapes.js) | Shared cutaway cell, chromatin, organelles, geometry and materials |
| [pore.js](pore.js) | Joined nuclear membranes, pore scaffold, basket and export coat |
| [message.js](message.js) and [surroundings.js](surroundings.js) | Shared RNA path, transfer sites, neighboring chromatin, ribosomes and globins |
| [scale.js](scale.js) | Compartment map, reference dimensions, projection of local rulers |
| [explore.js](../shared/explore.js) | Glossary, location navigation and layer state |
| [page.html](../shared/page.html) and [ui.css](../shared/ui.css) | Player markup, styles and reflow |
| [build.mjs](../build.mjs) | Bundle code, local models, CSS and Three.js license into the offline HTML |

Each chapter uses `start` for the cue track and `motion` for the movement track. The [timeline](../shared/timeline.ts) maps them to playback time. The mapping lets a camera move span several short cues. Neither is an experimental clock.

## Molecular inputs

DNA and RNA follow schematic paths. The sequence strips carry the code. At the ribosome, the film enlarges individual nucleosides from 1EHZ around the active triplet. It shows the start excerpt and the final stop separately, leaving the intervening sequence out. The folded globins use the alpha-carbon traces and the helix ranges in Protein Data Bank (PDB) entry 2HHB. The two-residue annotation on the alpha chain is drawn as a turn. The ribbon widens over helical regions. Heme appears in its deposited pocket. The intervening motion illustrates folding and does not reconstruct kinetics.

The ordinary build uses [machines](models.json), [shared globins](../assets/2hhb.json), their [surface envelopes](../assets/globin-shells.json) and the [reduced anatomy](../assets/overview.json), [precursor landmarks](../assets/precursor.json) and [nucleosome paths](../assets/nucleosome.json). See the [shared build guide](../README.md) for preparation order. To regenerate the machine and globin coordinates, verify [structures.sha256](structures.sha256), then run [models.py](models.py) from this directory. The verified extraction environment used Python 3.12, gemmi 0.7.5, NumPy 2.5.5, SciPy 1.18.1 and scikit-image 0.26.0.

| Local deposit | Derived asset |
| --- | --- |
| [8XRJ](https://www.rcsb.org/structure/8XRJ) | Human RNA polymerase II, author chains A–L, smoothed density surface |
| [6QZP](https://www.rcsb.org/structure/6QZP) | Human ribosome, large and small subunits separated by chain prefix, excluding the S6 transfer RNA (tRNA) chain |
| [1EHZ](https://www.rcsb.org/structure/1EHZ) | Yeast phenylalanine tRNA as a representative shape, residues 1–76. Separate ribose and base surfaces use the first unmodified A, C, G and U. |
| [7TBJ](https://www.rcsb.org/structure/7TBJ) | One smoothed sector of the symmetric human nuclear pore core. The eight assembly rotations repeat around its axis. This larger surface is packed in nanometers. The membrane, basket and path of export are illustrative. |
| [1DT9](https://www.rcsb.org/structure/1DT9) | Human release factor eRF1, chain A. The isolated protein is oriented for the open view at the stop codon. |
| [2CV5](https://www.rcsb.org/structure/2CV5) | Reduced histone paths and the winding of the neighboring DNA, shared with [Cell division](../cycle/README.md). |
| [2HHB](https://www.rcsb.org/structure/2HHB) | Human deoxyhemoglobin, α chains A/C and β chains B/D, backbone traces and heme coordinates |

The coordinate deposits are [wwPDB data under CC0](https://www.rcsb.org/pages/usage-policy). Three.js is MIT licensed and its notice travels inside the HTML. The published structures support shapes and local dimensions. The animated polymerase and ribosomal subunits sit behind the strands in an opened explanatory view. The folded ribbon uses local spacing corrections for intermediate shapes. These checks cover selected separations and do not establish collision-free molecular dynamics. The film stages interactions and compresses distances. Its folding path, cutaways, background counts and camera travel are illustrative. The sequence strip uses [V00499.1](https://www.ebi.ac.uk/ena/browser/view/V00499.1) and the mature chain follows [P68871](https://www.uniprot.org/uniprotkb/P68871/entry).
