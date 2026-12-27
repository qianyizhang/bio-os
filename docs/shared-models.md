# Use a shared teaching model

Keep ordinary builds and playback offline. Bio OS owns each explanation, camera,
lighting, timing, authored motion, scene adaptation and teaching check. For a
reusable biological master, med-assets owns the editable shape or structural
preparation, evidence, rights and versioned exports. Keep film-only props and
effects in the studio. [Ownership decision](adr/0001-collections-and-studio.md)

## Take a reviewed release

For a normal build use the [checked-in working set](../journeys/source/assets/prepared/).
The [lock](../journeys/source/assets/med-assets.lock.json) comes from
`lessons/bio-os/selection.json` in med-assets. Each `display` row supplies a
prepared file. Each `recipe` row names a reader which needs an upstream
export only for regeneration. The outer hash and size identify the upstream export. Where an `unpacked`
pin is present, it identifies the decoded JSON used here. The working set
includes executable shape generators. Review their changes as code.

For a new release follow the [handoff](https://github.com/qianyizhang/med-assets/tree/main/lessons/bio-os)
from a hydrated sibling med-assets checkout. Compare its fresh stage to
`journeys/source/assets/`, including the lock. Adopt only the reviewed files.
Account for removed names explicitly. Then from Bio OS run

```sh
npm --prefix journeys/source run build
npm --prefix journeys/source run affected -- assets/prepared/6ZPO.json
(cd journeys/source && node studio/models.test.mjs)
python3.12 scripts/prepare_atlas.py --check
```

The atlas check needs the sibling checkout. It reads the prepared abdomen,
the large and small ribosomal subunits, the 2DN1 deposit and selected body
meshes. Keep the existing raw source pins in
[torso inputs](../journeys/source/rbc/torso-inputs.json) and
[atlas preparation](../scripts/prepare_atlas.py). These include Workshop
JSON members which are separate from the Workshop GLB exports. Follow the
[replay order](../journeys/source/README.md#rebuilding-the-checked-in-geometry)
when a source changes. Regenerate the [smaller reader](../collections/what-is-life/crystal/pack-reader.mjs)
after a subunit or tRNA change. The Human Biology montages are historical samples.
For a changed Life preview shot, [refresh the poster and video](../collections/what-is-life/README.md#change-a-first-edition-scene)
even if the cut-list signature is unchanged.

To update the saved inspection pairs, run the following from
`journeys/source` in a full checkout with Chrome. Pick a fresh directory
and add exact filename stems to inspect a subset.

```sh
node studio/inspect.mjs ../../.artifacts/model-inspection
```

The left view retains the teaching colors. The right view uses a neutral
material. For the abdomen it isolates and enlarges the pancreas. Check the
caption, framing, loss of identifying color, clipped parts and missing
features. Return the reviewed WebP and its hash to the owning package with
the corresponding export hash. The images are observations of the named
parts. They do not establish motion, biological validity or teaching approval.

## Before changing a shot

1. Identify the action and the nearest view where it must read. Start with the
   [asset index](../journeys/source/README.md#rebuilding-the-checked-in-geometry)
   and the [common admission standard](https://github.com/qianyizhang/med-assets/blob/main/docs/guides/biological-assets.md)
   in the med-assets checkout. That guide owns the four scores, motion checks
   and exceptions. A scene has its own learner action, even when its input has
   already been reviewed elsewhere.
2. Save the trusted standalone file. With a current full build, run
   [Studio's impact report](../journeys/source/studio/bench/README.md#follow-a-refinement).
   Inspect the actual event in each affected cut. Module inclusion can outlive
   a particular actor. Check the atlas and any released previews separately.
3. Follow the [motion standard](../journeys/design.md#review-stylized-anatomical-realism-in-motion).
   Orbit and hide the foreground before changing form. Keep scale changes,
   clipping, material and label decisions with the shot. For an asset defect,
   trial the change with the master and compare the same action in the film.
4. Verify the prepared inputs, then [rebuild and review](../journeys/source/README.md#review)
   against the baseline. Check the decisive contact or clearance in object space,
   normal-speed playback, reverse seeks, both languages where offered and a
   narrow layout. Run [the release gate](verification.md#standalone-collections).
   Record technical outcomes, visible evidence, limitations and any learner
   observations separately.
5. Adopt the package revision and its prepared copies together. Roll back the
   inputs, pins and rebuilt viewing files together if the action regresses.
   Keep the review decision and any new exception in the
   [shared ledger](https://github.com/qianyizhang/med-assets/blob/main/lessons/bio-os/README.md).
   Keep working captures local. Never edit a generated film to repair its source.
