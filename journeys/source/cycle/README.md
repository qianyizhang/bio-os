# One cell becomes two

Open [Cell division](../../Cell-division.html) offline. Follow a gold chromosome 11 from a nucleated human red cell precursor into two daughters. The silent film runs for 13 minutes and 30 seconds. The **Journeys** button connects the films in the same folder.

![Chromatin, a human nucleosome, the spindle and two daughter cells, from the offline player.](sequence.webp)

[Watch the 44-second preview](../../previews/Cell-division.mp4). This silent montage samples seven accelerated passages from the clean view at 24 frames per second.

## Follow or explore

| Time | What to look for |
| --- | --- |
| 0:26 | Look through the marrow opening in the upper left femur. |
| 1:40 | Three pale bands identify the hemoglobin subunit beta (HBB) gene on one chromosome 11. Its position is schematic. |
| 2:25 | Orbit the histone core. The nucleosome is an example of packing, independent of the HBB sequence. |
| 3:56 | Compare the continuously extended upper product with short fragments below. The pink stretch is the primer moving with its fragment. |
| 4:14 | Watch the previous primer give way to DNA. The orange ligase closes the remaining nick in the backbone. |
| 6:32 | Look for the pink links between sister copies. |
| 7:53 | Follow one attachment toward the pole. The magnified motor view visits neighboring overlapping tracks. |
| 8:35 | Follow the paired ends of kinesin-5. A planted head travels with its track as the other head advances. |
| 9:40 | Open the inheritance counter. Choose a slot to inspect its illustrative position. |
| 10:44 | Each separated sister now counts as a chromosome. Two sets still share one cell. |
| 11:49 | Follow the shrinking contractile ring and bridge. |
| 13:05 | The right daughter is the one followed in [Red cell life](../../RBC-lifecycle.html). |

**Explore outcomes** opens three comparisons and a cell fate guide. A comparison plays at five times the selected film speed. Switch between the example and typical progression. When a checkpoint holds the cell, the chapter and counts stay at the arrested stage while the comparison clock runs. Inspect a tag or glossary term during a comparison. **Back** restores the comparison. **Resume film** jumps to the original documentary moment at its saved speed. The demonstrations illustrate possible outcomes. They do not predict the fate of a particular cell.

**Space** toggles playback. **G** opens the scene glossary. **D** opens layers, including isolation and fine detail. **L** toggles projected names. **M** switches to steady views. **C** cycles captioned and clean recording modes. **Escape** exits. Drag to orbit and scroll to zoom. Select the ruler to compare sizes.

## Evidence and scope

- [The story](story.ts) joins each chapter and glossary definition to its sources. The player’s **Sources** panel gives context, model limits and direct references. Following external links requires internet access.
- [Human nucleosome 2CV5](https://www.rcsb.org/structure/2CV5) supplies eight histone traces and two 146-residue DNA backbones. [The packer](../assets/pack-core.mjs) verifies the compressed deposit, extracts alpha carbon and sugar positions, centers the coordinates and rounds to 0.01 angstrom. The deposited coordinates are [public domain data](https://www.rcsb.org/pages/usage-policy).
- The [replication mechanism](https://www.ncbi.nlm.nih.gov/books/NBK26850/) is shown in a moving frame. Fragment length, primer replacement and the width of a nick are exaggerated for visibility. The motor diagram follows the [bipolar sliding assay](https://pubmed.ncbi.nlm.nih.gov/15875026/). The alternating contacts illustrate the direction of motion.
- [6TA4](https://www.rcsb.org/structure/6TA4) supplies the human kinesin-5 head and the texture of one tubulin pair. Run `python assets/prepare_motor.py` from `journeys/source` with Gemmi, NumPy, SciPy and scikit-image to rebuild [the reduced surface](../assets/motor.json) from [the deposit](../assets/6TA4.cif.gz). It smooths author chain K and projects A and B onto a repeating patch. The tube ends, arrangement of rows, stalk, head placement and steps are illustrative.
- The [copying enzymes](../assets/fork.json) are open sections of four independent structures. [7PFO](https://www.rcsb.org/structure/7PFO) provides the six MCM subunits, [9B8T](https://www.rcsb.org/structure/9B8T) and [6TNY](https://www.rcsb.org/structure/6TNY) provide the polymerase cores and clamps, and [1X9N](https://www.rcsb.org/structure/1X9N) supplies ligase I. [The packer](../assets/prepare_fork.py) aligns each example with its own DNA, opens a viewing window and smooths the remaining surface. The film enlarges the channels and separates the machines so the strands remain visible. The deposited coordinates do not describe this combined assembly.
- The fork, attachment plates, loop geometry, poles, chromosome arrangement, count markers and membrane are authored for teaching. A moving point represents a sampled region of copying activity. This is a qualitative illustration. Protein docking, molecular dynamics, polymer lengths and force balance are outside the model.
- The cell is drawn at a reference diameter of 15,000 nanometers when grown. At the molecular scale, each representation has its own reference. The ruler is suspended during handoffs and cytokinesis. Example phase lengths and rates from cultured cells do not determine the film clock.
- One chromosome 11 homolog is enlarged in gold. The inventory counts only nuclear chromosomes. Its two sex chromosome slots leave the particular complement unspecified. In the unequal example, both gold copies are deliberately sent to the right to demonstrate the numerical outcome.

## Author and verify

From [journeys/source](../README.md), run `npm ci`, `npm run build` and `npm test`. Use `node build.mjs cycle` and `node cycle/test.cjs` for a targeted check. The [shared division model](../shared/division.js) supplies both levels of detail. [Stage](stage.js) owns framing, cutaways and scale changes. [Molecules](molecules.js) owns the magnified views. [Lab](lab.js) owns the inventory and comparison descriptions. [The earlier film](../rbc/README.md) compresses the same poses into a short encounter.

The geometry checks sample both levels of detail, the number of sister paths, their destinations and instance capacity. The offline browser checks cover playback, branches, glossary returns, counters, navigation, steady mode, labels and compact layouts. These checks establish rendering and interaction behavior. They do not validate biological trajectories.
