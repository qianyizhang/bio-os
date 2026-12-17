# Life of a red blood cell

Open [the offline film](../../RBC-lifecycle.html) and choose **Squeeze**. The ruler spans 5,000 nanometers at the center of the narrow passage. Drag to see the back wall. Choose **Compare sickling** to explore one way the red cell can lose flexibility. **Back to film** returns to the paused frame.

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
| [geometry.js](geometry.js) | Anatomy, membrane shapes, proteins and binding sites |
| [movie.js](movie.js) | Playback, local ruler, clock and optional comparisons |
| [prepare.py](prepare.py) | Build [atlas.json](atlas.json) from source coordinates and tabulate the oxygen curve |
| [Shared components](../shared/) | Erythroblast, ribbons, primitives, glossary, view controls and return links |

## Data and limits

Ordinary builds use the checked-in data. Regeneration was tested with Python 3.12 and NumPy 2.5.5. Run `python rbc/prepare.py` from the source directory with the original `med-assets` repository beside `bio-os`. The script checks the source file digests. Regenerating the deoxygenated input follows the [companion extraction instructions](../dna/README.md).

**Anatomy.** Kristen Browne and Heidi Schlehlein, Human Reference Atlas, [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The models are the [female lungs v1.3](https://doi.org/10.48539/HBM794.PKQV.978) (2023), [left](https://doi.org/10.48539/HBM449.JPXL.964) and [right](https://doi.org/10.48539/HBM968.HSNL.854) female kidneys v1.3 (2024), and [female liver and spleen v1.10](https://doi.org/10.48539/HBM637.DWBM.744) (2026). The film uses exterior meshes from med-assets teaching exports. It recenters, normalizes, quantizes, recolors and independently positions the surfaces, with recomputed normals. The body, heart, marrow, air sacs, vessels and splenic slits are schematic. Include attribution and the modification notice when distributing footage.

**Red cell.** The disc adapts the authored generating profile from `med-assets/models/blood_cell_study`. The [diameter reference](https://pmc.ncbi.nlm.nih.gov/articles/PMC5395917/) is independent. The 5 micrometer passage is an illustrative choice informed by [confined flow experiments](https://pmc.ncbi.nlm.nih.gov/articles/PMC9253111/). The visual deformations, including the sickle comparison, do not compute stress, flow or a patient-specific outcome. The cell division sequence compresses several generations. A retained cell in the spleen illustrates one route to clearance.

**Protein.** The [Protein Data Bank](https://www.rcsb.org/pages/usage-policy) supplies [2HHB](https://www.rcsb.org/structure/2HHB) and [2DN1](https://www.rcsb.org/structure/2DN1). The latter uses the second symmetry operation in REMARK 350 to complete biological assembly 1. Its two deposited chains lack the first valine. Alignment uses 570 shared alpha-carbon positions, with root mean square displacement about 2.43 angstroms. The ribbon interpolates between endpoints. The cutaway, enlarged markers, occupancy sequence, oxygen paths and timing are authored. Transferrin is a schematic two-lobed carrier.

**Oxygen curve.** [Severinghaus, 1979, equation 1](https://pubmed.ncbi.nlm.nih.gov/35496/) supplies the standard adult reference for 37 degrees Celsius and pH 7.4. Python samples oxygen partial pressure from 0 through 120 millimeters of mercury at unit intervals. The browser reads the prepared percentages. The example omits shifts caused by changing acidity, temperature and blood chemistry. This is an educational visualization.
