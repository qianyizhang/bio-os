# Structural reference poses

These teaching surfaces and ribbons are derived from [Protein Data Bank coordinate files](https://www.rcsb.org/pages/usage-policy), dedicated under CC0. Each film links the entry and identifies the specimen in its evidence. [pack.mjs](pack.mjs) pins the downloads, rounds coordinates to tenths of an angstrom, keeps continuous alpha-carbon runs and omits unresolved residues. The numbers in the traces identify deposited entities. Ordinary builds use the JSON files. To reproduce them, obtain the named mmCIF files at `https://files.rcsb.org/download/<ID>.cif.gz` and run `node structures/pack.mjs <input-directory>` from the collection directory.

| Entry | What we kept | What changes on screen |
| --- | --- | --- |
| [6ZPO](https://www.rcsb.org/structure/6ZPO) · Spikes, Montgomery & Walker | Bovine mitochondrial ATP synthase monomer, state 1, including the IF1 inhibitor segment | The reference pose includes the inhibitor. The explanatory cut removes it and turns the c ring and central stalk as a group. The head is a fixed reference. Highlighted regions indicate changes in activity without predicting atomic displacement. |
| [6FKF](https://www.rcsb.org/structure/6FKF) · Hahn et al. | Spinach chloroplast ATP synthase, conformation 1 | Oriented to put the catalytic head on the same side of the screen as the bovine example. No identity of the two machines is implied. |
| [5GUP](https://www.rcsb.org/structure/5GUP) · Wu et al. | Pig respiratory supercomplex. Entities 2–44, 45–55 and 1 plus 56–67 supply the shapes of I, III and IV. | Complexes are separated, centered and arranged in explanatory order. No docking geometry or path is measured. |
| [1HRC](https://www.rcsb.org/structure/1HRC) · Bushnell, Louie & Brayer | Horse cytochrome c with the heme iron and four bridge carbons as landmarks | The heme outline and mobile carrier are illustrations. The film pairs a separate structural example with the pig complexes. |

The first three reference frames use the deposited z direction for the membrane normal. A rigid change of axes puts the matrix or stroma above the membrane. The diagram adjusts membrane corners, gaps and widths to expose the machinery. The animated motions, symbols, lighting and scale transitions are authored. A structural state does not supply the kinetics, direction of turnover or an observation of transport.
