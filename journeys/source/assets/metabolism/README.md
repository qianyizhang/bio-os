# Prepared views for the metabolic series

The HTML builds read these small meshes locally. Refresh only the changed source. The editable film sequences, materials and paths live outside this folder.

## Abdomen

Run `node assets/metabolism/pack-body.mjs` from `journeys/source` to reduce the existing [overview](../overview.json) and [small-bowel exterior](../../../../web/public/licenses/organs.txt). The bowel consists of separate components. It provides a visual neighborhood. Local passages, paths and cutaways are directed illustrations.

For `abdomen.json`, run `python prepare.py --med-assets /path/to/med-assets` here. The stomach, gallbladder, spleen and aorta come from Anatomy Workshop R1. The liver, pancreas and combined portal and splenic vein use their s1233 r02 meshes. The source affine takes voxel indices to right, anterior, superior millimetres. The resulting shared organ frame is centered at (0, 175, 335) with the subject's left on screen right, up superior, positive depth anterior. Triangles are quantized to hundredths of a millimetre. This precision describes storage only. The body shell, thorax and bowel are separate display fits. No coordinates locate a specific islet or villus.

The [display mesh](../../metabolism/abdomen.js) smooths slice steps on the pancreas. At [0:46 in the insulin film](../../../The-sugar-thermostat.html#journey=1&at=46), a local section opens in the organ frame. Its depth and the enlarged islet are authored teaching geometry. The prepared coordinates stay unchanged.

Jakob Wasserthal and contributors, University Hospital Basel, [TotalSegmentator v2.0.1](https://zenodo.org/records/10047263). BodyParts3D © The Database Center for Life Science, version 4.0. Selected, simplified, fitted, recolored and sectioned for teaching. [Attribution and licenses](../../rbc/organ-notices.txt) travel with the films.

## Proteins

Use Python 3.12 with Gemmi 0.7.3, NumPy 2.2.6, SciPy 1.16.1 and scikit-image 0.25.2. From this directory, put the public [PDB archive](https://www.rcsb.org/pages/usage-policy) mmCIF files in a scratch folder and run `python prepare.py --pdb /path/to/folder`. The IDs in `SELECTIONS` are the filenames before `.cif.gz` at `https://files.rcsb.org/download/`.

The archive coordinates are CC0. Files retain selected polymer alpha-carbon traces in angstroms, omit unresolved stretches and approximate chain shapes with smoothed density envelopes. Membrane alignment, schematic ion paths and animations are authored. Read each deposit's construct and ligands before interpreting its pose.

| Deposit | Use and boundary |
| --- | --- |
| [1HNY](https://www.rcsb.org/structure/1HNY) · [7WMV](https://www.rcsb.org/structure/7WMV) | Human pancreatic amylase and human SGLT1–MAP17. The latter was captured with LX2761. |
| [4PYP](https://www.rcsb.org/structure/4PYP) · [1V4S](https://www.rcsb.org/structure/1V4S) · [6C3P](https://www.rcsb.org/structure/6C3P) | Engineered GLUT1, human glucokinase and human pancreatic KATP channel. A Kir6.2/SUR1 pair from the ATP/ADP-bound propeller form is repeated four times around the pore. |
| [1TRZ](https://www.rcsb.org/structure/1TRZ) · [6PXV](https://www.rcsb.org/structure/6PXV) · [7WSN](https://www.rcsb.org/structure/7WSN) | One insulin A/B pair from a hexamer, receptor ectodomain with four insulins and human GLUT4 with cytochalasin B. Occupancy and transport dynamics cannot be inferred from these structures. |
| [6X18](https://www.rcsb.org/structure/6X18) · [7KI0](https://www.rcsb.org/structure/7KI0) | Human GLP-1 receptor complexes. Align receptor residues 137–405. Compare the resolved peptide backbones. The semaglutide side chain requires its own illustration. |
| [1NU8](https://www.rcsb.org/structure/1NU8) · [1E7H](https://www.rcsb.org/structure/1E7H) | DPP-4 with a tripeptide and human serum albumin with palmitate. Neither deposit measures binding of the featured peptides. |
