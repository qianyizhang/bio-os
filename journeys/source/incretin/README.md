# A message from the gut

Open [Journey 07](../../A-message-from-the-gut.html) locally. The opening compares a glucose drink with glucose delivered into a vein under matched blood glucose conditions. A pink peptide carries the story. GIP also contributes to the difference in insulin response.

- **Cut** follows GLP-1(7–36)amide into a teaching diagram at the tripeptide site of DPP-4. **Transit** switches to an intact molecule and takes it through the portal and wider circulation.
- **Bind** matches the camera on two [receptor complexes](../assets/metabolism/README.md). The aligned structures support a shared pocket. Only the resolved peptide is present in the semaglutide view.
- **Context** compares elevated glucose with missing information. The receptor and cyclic AMP steps remain supported in both cases. The question mark leaves the downstream response unresolved.
- **Design** uses GLP-1(7–37) as the reference sequence. This is a separate residue diagram. **Albumin** uses an albumin surface as a guide and illustrates reversible association without claiming to know a binding pose.
- **Entry** distinguishes a subcutaneous formulation from an oral tablet containing SNAC. **Time** starts after systemic entry. A teaching example with a seven-day half-life describes the remaining fraction of one pool. The marks cannot be used to infer dose, absorption, clinical concentrations or outcomes. **Effects** returns to observations in people.

## Build

The [selector](select.ts) uses the compiled [GLP-1 world](../../../web/public/worlds/glp1.json) and the same two glucose cases as the [rehearsal](../studio/rehearsal/build.mjs). It resolves claim-specific references and selects five samples already computed in Python. The build reports the world revision. Only selected content travels with the film. **Sources** places each model result beside its supporting evidence.

After a model edit run `uv run bio-os build` at the repository root. From `journeys/source`, use `node build.mjs incretin` and `node incretin/test.cjs` for the film. Use `npm run rehearse` for the adapter and its failure cases. Rebuild the neighboring HTML files after editing [the registry](../shared/films.ts).
