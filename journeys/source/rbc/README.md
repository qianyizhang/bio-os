# Life of a red blood cell

Open [the offline film](../../RBC-lifecycle.html) and follow the gold signal to the left thighbone. At 0:43, pause and orbit the cutaway. The pale supports are trabeculae. At 0:51, the camera approaches one gap. The enlarged cell cluster and its featured precursor are anchored there. The opening lasts 63 seconds. The gold signal and the responding precursor have separate identities.

Choose **Squeeze** to revisit the cell in circulation. The ruler spans 5,000 nanometers at the center of the narrow passage. Drag to see the back wall. Choose **Compare sickling** to explore one way the red cell can lose flexibility. Drag the slider and orbit the crescent. **See through obstructions** opens a view into the [fiber bundles](https://pubmed.ncbi.nlm.nih.gov/3351930/). The membrane and the enlarged fibers share one deformation. Their number, shape and order of appearance are illustrative. Inspect a glossary term during the comparison. **Back** restores the selected deoxygenation level. **Back to film** then restores the original position and playback state.

![A human red cell passing a constriction. The highlighted section of the body map shows an example peripheral vessel.](passage.webp)

## Watch and explore

- **Globin** revisits the same developing cell as [the gene-to-protein film](../../DNA-to-protein.html). Choose **Journeys** to open that film paused. During **Divide**, select [Cell division](../../Cell-division.html) for the longer view of the same precursor. **Journeys → Return** restores the playhead, camera offset, speed and layers. Keep the seven films in the same directory for the complete [collection](../../index.html). Each film plays independently.
- **Journeys → Diabetes** returns to hemoglobin from the perspective of glucose exposure. [Inspect the first valine of the beta chain](../../When-regulation-breaks.html#journey=1&at=481). Its location is distinct from the iron in the heme pocket.
- **Load** and **Deliver** use the same heme pockets. The dots count bound oxygen molecules on one illustrated protein. **Oxygen curve** describes average occupancy in a population under standard conditions. The slider changes the reference reading independently of the movie.
- **Space** plays or pauses. **G** opens the glossary. **D** opens layers. **M** switches the camera motion setting. **C** cycles through a captioned recording view and a clean view. **Escape** exits. The silent film runs for 11 minutes 46 seconds.
- Select the small locator to see the current site on the whole body and jump to a chapter. The locator follows a representative route. The life stage, biological timing and playhead are separate. [Scene sources](story.ts) are available in the player through **Sources**. The links to original publications need a connection.

## Build and verify

Run these commands from [journeys/source](../) with Node.js 22.18 or a newer long-term support release, npm and Google Chrome installed.

```sh
npm ci
npm run build
npm test
```

[The build](../build.mjs) bundles Three.js, its license, the shared player, film code and prepared data into each HTML file. For the red cell film alone, use `node build.mjs rbc` and `node rbc/test.cjs`. The [shared guide](../README.md) covers the TypeScript core and asset preparation. The tests launch Chrome with an isolated offline context. [Motion checks](motion.test.js) sample the generated cell against the channel profile every tenth of a film second. [Player checks](test.cjs) exercise the companion films, return links, source and glossary controls, the pressure curve, comparison, reduced motion and phone layout.

| File | Responsibility |
| --- | --- |
| [story.ts](story.ts) | Timed captions, scene vocabulary, scope and evidence |
| [stage.js](stage.js) | Camera, object routes, transitions and selectable landmarks |
| [route.js](route.js) and [locator.js](locator.js) | Signal progress, branches, body and local inset coordinates, site labels and expanded map |
| [smooth.mjs](smooth.mjs) | Surface refinement at preparation time for the kidneys and spleen and at load time for the cutaway |
| [torso.js](torso.js) and [shared anatomy](../shared/anatomy.js) | Full body model, bone cutaway and fixed marrow sightline |
| [circuit.js](circuit.js) | Three-dimensional cell path, framing and route cues |
| [heart.js](heart.js) | Tissue shading, contraction, fitted leaflets and moving cords |
| [boot.js](boot.js), [section.js](section.js) and [section.glsl](section.glsl) | Decode the embedded volume, schedule chamber openings and render tissue at the cut face |
| [recycling.js](recycling.js) | Expelled nucleus, macrophage cup, splenic slit and transferrin close-up |
| [prepare-torso.mjs](prepare-torso.mjs) | Reduce the source surfaces, fit the organ group and pack [torso.json](torso.json) |
| [Shared division model](../shared/division.js) | Reduced detail for the chromosome, spindle, membrane and right daughter shared with the cell cycle film |
| [geometry.js](geometry.js) | Red cell, proteins, binding sites, capillary, air spaces and the shared [muscle bundle](../shared/fascicle.js) |
| [movie.js](movie.js) | Playback, local ruler, clock and optional comparisons |
| [prepare.py](prepare.py) | Tabulate the oxygen reference curve in [atlas.json](atlas.json). |
| [Shared components](../shared/) | Erythroblast, ribbons, primitives, glossary, view controls and return links |

## Data and limits

Ordinary builds use the checked-in data. To refresh the anatomy, run `node rbc/prepare-torso.mjs` from `journeys/source` with the original `med-assets` repository beside `bio-os`. The script checks [pinned input digests](torso-inputs.json). Run `python rbc/check_torso.py` with NumPy and SciPy to check the packed organ surfaces against the frame and each other. The test detects transverse edge and triangle crossings. It allows the aorta to meet the heart shell and excludes coplanar faces, tangencies and complete containment. It does not establish anatomical registration. The reduction preserves extra detail at junctions around the selected opening. Both body models keep that lattice. The separate motion test casts rays against the displayed struts during the guided approach. It checks the central sightline, leaving arbitrary orbit angles for visual review.

Run `python rbc/prepare.py` for the oxygen reference curve. The [aligned sites](../assets/prepared/2dn1.json) and [deoxygenated chains](../assets/prepared/2hhb.json) come from the [molecular reference package](https://github.com/qianyizhang/med-assets/tree/main/models/molecular).

**Anatomy and credits**

- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) © The Database Center for Life Science, version 4.0. The body envelope, skeleton and upper left femur use the med-assets teaching editions. The cutaway is based on the same FJ3259 femur that appears in the skeleton. Its cortical inset, bone struts and marrow are teaching illustrations. Blood-forming marrow can persist [near the upper end of the femur](https://pmc.ncbi.nlm.nih.gov/articles/PMC12501630/). Distribution varies with age.
- [TotalSegmentator v2.0.1](https://zenodo.org/records/10047263), Jakob Wasserthal and the TotalSegmentator contributors, University Hospital Basel. The Anatomy Workshop surfaces for the lungs, trachea, heart, aorta, kidneys, liver and spleen come from case s1233. A common display transformation fits them to a separate skeleton, with small surface insets on the lung lobes, heart and liver. They illustrate relative positions. The body and organs represent different sources.
- Both anatomy sources use [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptations include cropping, mesh simplification, coordinate conversion, fitting, selective smoothing and subdivision, quantization, recomputed normals and new materials. Retain the credits and modification notes when sharing footage. The [distribution credits and license](organ-notices.txt) are embedded under **Sources → Geometry & credits**.
- The model ruler uses the depth of the femur landmark. At 0:46 it pauses for an illustrative enlargement. The cells share a fixed transform at the selected opening, with exaggerated dimensions for visibility. The gold path denotes a circulating signal. Its curve and speed are illustrative.

**Heart.** Use the map to jump to **Right heart**, **Left heart** or **Return**. The numbered chapter buttons keep their original destinations during these passages. The [wall and its chambers](../assets/heart_section.py) share a frame with the four Cardiac Atlas valve assemblies. The film stretches the heartbeat for teaching. The cut face contracts with the wall and the enlarged cell travels independently through the opening. The route and surface relief are illustrative. Coronary anatomy and fluid mechanics remain outside this model.

**Layers.** At 4:50, switch **See through obstructions** off to see how the moving leaflet hides the cell. At 7:25, try the same control where the blue vessel crosses the aorta. **Interior detail** adds tissue shading and cords. **Open ahead** keeps the next chamber visible before the crossing. All three start on. The [motion comparison](../../prototypes/heart/README.md) isolates each effect.

**Red cell.** The disc adapts the authored generating profile from `med-assets/models/blood_cell_study`. The [diameter reference](https://pmc.ncbi.nlm.nih.gov/articles/PMC5395917/) is independent. The 5 micrometer passage is an illustrative choice informed by [confined flow experiments](https://pmc.ncbi.nlm.nih.gov/articles/PMC9253111/). The visual deformations, including the sickle comparison, do not compute stress, flow or a patient-specific outcome. The cell division sequence compresses several generations. A retained cell in the spleen illustrates one route to clearance. The two engulfment scenes use a continuous membrane folded around the cargo. A brief viewing window reveals the recovered iron. As in the air sac and muscle views, surrounding tissue and molecular markers are drawn for visibility at independent scales.

The precursor carries reduced, enlarged [7TBJ pore](https://www.rcsb.org/structure/7TBJ) and [6QZP ribosome](https://www.rcsb.org/structure/6QZP) surfaces from the [gene film](../dna/README.md#molecular-inputs). Their spacing is illustrative.

**Protein.** The [Protein Data Bank](https://www.rcsb.org/pages/usage-policy) supplies [2HHB](https://www.rcsb.org/structure/2HHB) and [2DN1](https://www.rcsb.org/structure/2DN1). The latter uses the second symmetry operation in REMARK 350 to complete biological assembly 1. Its two deposited chains lack the first valine. Alignment uses 570 shared alpha-carbon positions, with root mean square displacement about 2.43 angstroms. The ribbon interpolates between endpoints. The cutaway, enlarged markers, occupancy sequence, oxygen paths and timing are authored. The transferrin envelope and both iron sites derive from the [3V83 variant](https://www.rcsb.org/structure/3V83). The motion of the recovered iron is illustrative.

**Oxygen curve.** [Severinghaus, 1979, equation 1](https://pubmed.ncbi.nlm.nih.gov/35496/) supplies the standard adult reference for 37 degrees Celsius and pH 7.4. Python samples oxygen partial pressure from 0 through 120 millimeters of mercury at unit intervals. The browser reads the prepared percentages. The example omits shifts caused by changing acidity, temperature and blood chemistry. This is an educational visualization.
