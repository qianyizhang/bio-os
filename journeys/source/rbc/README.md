# Life of a red blood cell

Open [the offline film](../../RBC-lifecycle.html) and follow the gold signal to the left thighbone. At 0:32, pause and orbit the cutaway. The pale supports are trabeculae. The camera moves into a space between them and follows one precursor. The full opening lasts 50 seconds.

Choose **Squeeze** to revisit the cell in circulation. The ruler spans 5,000 nanometers at the center of the narrow passage. Drag to see the back wall. Choose **Compare sickling** to explore one way the red cell can lose flexibility. **Back to film** returns to the paused frame.

![A human red cell passing a constriction. The highlighted section of the body map shows an example peripheral vessel.](passage.webp)

## Watch and explore

- **Globin** revisits the same developing cell as [the gene-to-protein film](../../DNA-to-protein.html). The companion control opens that film paused. **Return** restores the playhead, camera offset, speed and layers. Keep both files together for these jumps. Each film plays independently.
- **Load** and **Deliver** use the same heme pockets. The dots count bound oxygen molecules on one illustrated protein. **Oxygen curve** describes average occupancy in a population under standard conditions. The slider changes the reference reading independently of the movie.
- **Space** plays or pauses. **G** opens the glossary. **D** opens layers. **M** switches the camera motion setting. **C** cycles through a captioned recording view and a clean view. **Escape** exits. The nine-minute movie is silent.
- The locator follows a representative route. The life stage, biological timing and playhead are separate. [Scene sources](story.js) are available in the player through **Sources**. The links to original publications need a connection.

## Build and verify

Run these commands from [journeys/source](../) with Node.js, npm and Google Chrome installed.

```sh
npm ci
npm run build
npm test
```

[The build](../build.mjs) bundles Three.js, its license, the shared player, film code and prepared data into each HTML file. The tests launch Chrome with an isolated offline context. [Motion checks](motion.test.js) sample the generated cell against the channel profile every tenth of a film second. [Player checks](test.cjs) exercise both films, return links, source and glossary controls, the pressure curve, comparison, reduced motion and phone layout.

| File | Responsibility |
| --- | --- |
| [story.js](story.js) | Timed captions, scene vocabulary, scope and evidence |
| [stage.js](stage.js) | Camera, object routes, transitions and selectable landmarks |
| [torso.js](torso.js) | Torso, bone section, landmarks and transition into marrow |
| [prepare-torso.mjs](prepare-torso.mjs) | Reduce the source surfaces, fit the organ group and pack [torso.json](torso.json) |
| [geometry.js](geometry.js) | Membrane shapes, proteins, binding sites and vessels |
| [movie.js](movie.js) | Playback, local ruler, clock and optional comparisons |
| [prepare.py](prepare.py) | Build [atlas.json](atlas.json) from source coordinates and tabulate the oxygen curve |
| [Shared components](../shared/) | Erythroblast, ribbons, primitives, glossary, view controls and return links |

## Data and limits

Ordinary builds use the checked-in data. To refresh the anatomy, run `node rbc/prepare-torso.mjs` from `journeys/source` with the original `med-assets` repository beside `bio-os`. The script checks [pinned input digests](torso-inputs.json). Run `python rbc/check_torso.py` with NumPy and SciPy to check the packed organ surfaces against the frame and each other. The test detects transverse edge and triangle crossings. It allows the aorta to meet the heart shell and excludes coplanar faces, tangencies and complete containment. It does not establish anatomical registration.

Run `python rbc/prepare.py` for the oxygen reference and binding sites. Regeneration was tested with Python 3.12 and NumPy 2.5.5. Regenerating the deoxygenated input follows the [companion extraction instructions](../dna/README.md).

**Anatomy and credits**

- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) © The Database Center for Life Science, version 4.0. The body envelope, skeleton and upper left femur use the med-assets teaching editions. The cutaway is based on the same FJ3259 femur that appears in the skeleton. Its cortical inset, bone struts and marrow are teaching illustrations. Blood-forming marrow can persist [near the upper end of the femur](https://pmc.ncbi.nlm.nih.gov/articles/PMC12501630/). Distribution varies with age.
- [TotalSegmentator v2.0.1](https://zenodo.org/records/10047263), Jakob Wasserthal and the TotalSegmentator contributors, University Hospital Basel. The Anatomy Workshop surfaces for the lungs, trachea, heart, aorta, kidneys, liver and spleen come from case s1233. A common display transformation fits them to a separate skeleton, with small surface insets on the lung lobes, heart and liver. They illustrate relative positions. The body and organs represent different sources.
- Both anatomy sources use [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptations include cropping, mesh simplification, coordinate conversion, fitting, quantization, recomputed normals and new materials. Retain the credits and modification notes when sharing footage. The [original workshop notices](organ-notices.txt) are embedded under **Sources → Geometry & credits**.
- The model ruler uses the depth of the femur landmark. It switches to a schematic label for the move from bone into cells. The gold path denotes a circulating signal. Its curve and speed are illustrative.

**Red cell.** The disc adapts the authored generating profile from `med-assets/models/blood_cell_study`. The [diameter reference](https://pmc.ncbi.nlm.nih.gov/articles/PMC5395917/) is independent. The 5 micrometer passage is an illustrative choice informed by [confined flow experiments](https://pmc.ncbi.nlm.nih.gov/articles/PMC9253111/). The visual deformations, including the sickle comparison, do not compute stress, flow or a patient-specific outcome. The cell division sequence compresses several generations. A retained cell in the spleen illustrates one route to clearance.

**Protein.** The [Protein Data Bank](https://www.rcsb.org/pages/usage-policy) supplies [2HHB](https://www.rcsb.org/structure/2HHB) and [2DN1](https://www.rcsb.org/structure/2DN1). The latter uses the second symmetry operation in REMARK 350 to complete biological assembly 1. Its two deposited chains lack the first valine. Alignment uses 570 shared alpha-carbon positions, with root mean square displacement about 2.43 angstroms. The ribbon interpolates between endpoints. The cutaway, enlarged markers, occupancy sequence, oxygen paths and timing are authored. Transferrin is a schematic two-lobed carrier.

**Oxygen curve.** [Severinghaus, 1979, equation 1](https://pubmed.ncbi.nlm.nih.gov/35496/) supplies the standard adult reference for 37 degrees Celsius and pH 7.4. Python samples oxygen partial pressure from 0 through 120 millimeters of mercury at unit intervals. The browser reads the prepared percentages. The example omits shifts caused by changing acidity, temperature and blood chemistry. This is an educational visualization.
