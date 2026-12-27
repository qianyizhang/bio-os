# The aperiodic crystal

The molecular close-up uses [PDB 1BNA](https://www.rcsb.org/structure/1BNA) by Drew and colleagues, CC0. Reproduce it with the [shared DNA recipe](https://github.com/qianyizhang/med-assets/blob/main/models/molecular/recipes/crystal.mjs) using the pinned [mmCIF deposit](https://files.rcsb.org/download/1BNA.cif.gz). Both strands retain their deposited sequence. Positions are rounded to hundredths of an angstrom. Solvent and unmodeled atoms are omitted. Sticks connect near neighbors within each nucleotide and the adjoining backbone. They suggest connectivity without reporting bond order. The film turns to a separate letter model to illustrate copying and mismatch repair.

For the final reading scene, run `node collections/what-is-life/crystal/pack-reader.mjs` from the repository root after rebuilding the [DNA film surfaces](../../../journeys/source/README.md#rebuilding-the-checked-in-geometry). It simplifies the 6QZP subunits and 1EHZ transfer RNA into `reader.json` while retaining their local coordinates. The opened interface, base plates and growing chain illustrate the handoff. They do not reconstruct a measured binding pose.

The animated particles, lattice and density bands are teaching figures. Paths are predetermined. No thermodynamic simulation, measured gel intensities or repair probabilities are implied.
