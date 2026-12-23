# What Is Life? · 生命是什么？

[Direction](design.md) · [Terms](../../GLOSSARY.md#collections-and-journeys) · [Storyboard](storyboard.md) · [First-edition register](#first-edition-register)

## Current film and planned journeys

Watch and Read each tell the whole argument. Explore answers independent questions in any order. Use stable slugs for journeys and stable keys for chapters. Both the film and the essay can take someone directly to a chapter and back.

The [film](site/film.html) runs 19 minutes. Its [cut](film/cut.mjs) owns final timing, captions and links into the existing journeys. The thirteen [proposed journeys](storyboard.md#journeys), their slugs and the quieter reading layout remain future work. Keep the first-edition register below intact until migration.

### Watch

What can last when the parts keep changing? The film brings two paths together early enough to test them. Energy flows through a living system. Hereditary information travels through successive living cells. The returning liver cell shows why these two ideas leave something to explain.

- **0:00 · [One cell, two daughters](site/film.html#chapter=daughters)** — Why is the answer still surprising after we have seen DNA copied?
- **1:30 · [Two paths through a cell](site/film.html#chapter=two-paths)** — What can a hereditary record and a supply of energy explain together?
- **4:30 · [The work of staying the same](site/film.html#chapter=identity)** — How can a pattern outlast many of the molecules doing the work?
- **7:30 · [A life begins again](site/film.html#chapter=renewal)** — What must be preserved, and what can be cleared to make a new beginning?
- **10:30 · [Whose survival counts?](site/film.html#chapter=whole)** — When can the loss of a part help a whole persist?
- **13:30 · [The air in the next breath](site/film.html#chapter=world)** — How can earlier life change the conditions inherited by later life?
- **17:00 · [What a lifetime can leave](site/film.html#chapter=time)** — How does life carry a past forward while leaving room to begin again?

### Read

Preserve all 61 passage destinations in the original Chinese essay. The [reading plan](storyboard.md#read) proposes thirteen invitations at particular turns. Let the introduction and the final reflection stand alone. Keep evidence and optional alternatives available without inserting new questions into Wang’s prose.

### Explore

Choose by question. The list is sorted by slug. Topics are filters, and each journey has its own stable chapter keys.

- [The molecular turbine](storyboard.md#atp-synthase) · How does a membrane help a cell make ATP?
- [A day in a test tube](storyboard.md#biological-clock) · Can molecules keep time without a cell?
- [The invention of death](storyboard.md#cell-death) · Why maintain machinery that can dismantle a cell?
- [The river that remembers](storyboard.md#cell-identity) · How does a liver cell remain a liver cell?
- [Running to stay still](storyboard.md#coevolution) · What happens when the environment evolves too?
- [The aperiodic crystal](storyboard.md#dna-copying) · How can a molecule carry a message and make a copy?
- [An old partner inside](storyboard.md#endosymbiosis) · What traces of a bacterium remain inside a cell?
- [When many become one](storyboard.md#individuality) · When does a group of cells count as an individual?
- [The unbroken lineage](storyboard.md#living-lineage) · What fits inside the beginning of an elephant?
- [A familiar voice](storyboard.md#memory) · How can a memory outlast many of its molecules?
- [The world in a breath](storyboard.md#oxygenated-earth) · Why didn’t oxygen fill the air as soon as life began making it?
- [The age of a newborn](storyboard.md#rejuvenation) · Why can aging parents have young offspring?
- [Borrowed sunlight](storyboard.md#sunlight) · What reaches a cell from a sunlit leaf?

### Where the previous cuts go

- **Opening and ending.** Move the desk, Dublin and Wang’s closing reflection into the film. Move the test-tube prediction and the flat population trace into [the clock journey](storyboard.md#biological-clock). Keep the assays distinct.
- **Crystal, sunlight and turbine.** Open each with a problem that can be seen in one view. Give the crystal a copying error, sunlight separate paths for matter and energy, and the turbine a bypass.
- **River, lineage, newborn and death.** Each gains a local comparison and returns to its opening case. Move the fibroblast reset into the film’s change of question. Give the axon a separate scale cue.
- **Clock and chase.** Begin with predictions a viewer can test. Close the clock at the limits of a measurement and the chase on a third participant that changes the comparison.
- **Partners.** Split the old journey into [mitochondrial ancestry](storyboard.md#endosymbiosis) and [biological individuality](storyboard.md#individuality). A remnant genome and a reproducing group answer different questions.
- **Planet and memory.** Follow a breath back to oxygen sources and sinks. Give the shore story its own journey about a familiar voice. Move the broad synthesis of time and inheritance into the central film.

### Review and migration

Review the straight-through film with all links closed, then enter any journey cold. Try a chapter from the film and the essay. Check whether a reader can name what changed, what persisted and where the explanation stops. Review each new scientific bridge, translation and sequence in motion before release.

The before snapshot is [what-is-life-before-rewrite](https://github.com/qianyizhang/bio-os/tree/what-is-life-before-rewrite) at `1c5e1b5`. During migration, inventory every old address. Where the same action survives, resolve the old key to it. For a split or an omitted case, keep the first-edition destination available until a faithful alternative exists. Do not redirect a specific comparison to an unrelated opening shot. Test saved URLs and preview cuts before switching the register.

## First-edition register

The following tables still drive the [current build](source/plan.mjs). Their order and numbers identify the existing 112 chapters in twelve journeys and two framing shorts. The new plan above leaves these inputs intact.

The third column names passages on the [standalone essay page](site/essay.html) by section and subject. The first is the default reading destination. A reader arriving from another related passage can return to that passage. A plus marks an extension by Bio OS. Each film carries separate scientific evidence and limitations.

The [build](build.mjs) reads these tables. Preserve existing keys when changing the wording or timing of a chapter.

## Prologue · The art of asking

*What makes a scientific question great?* Open with the conjectures in Wang's introduction, return to Dublin in 1943 and leave the viewer with two questions about matter.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| conjectures | A thousand conjectures | intro.ai | Meet Wang's opening example and separate a prediction from its experimental test. |
| unease | A scientist's unease | intro.question | What makes one question worth decades of work? |
| dublin | Dublin, 1943 | 01.dublin | Meet Schrödinger approaching biology from physics. |
| puzzles | Two puzzles | 01.gene 02.order | Hold fidelity and maintenance side by side. |
| later | Eight decades later + | 01.dna 10.questions | Revisit the questions in the light of later discoveries. |

## I · Matter, Energy & Order

### 01 · The aperiodic crystal

*How can a molecule remember?* Follow a piece of hereditary material through a restless molecular world.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| motion | A restless world | 01.statistics | Approach a small object buffeted by thermal motion. |
| numbers | Order from disorder | 01.statistics | Compare individual paths with the regularity of an ensemble. |
| gene | The improbably small gene | 01.gene | Why trust a small carrier with a long-lived instruction? |
| crystal | A crystal with a message | 01.crystal | Compare a repeating pattern with an ordered but varied sequence. |
| letters | Four letters | 01.dna | Follow the sequence along a strand. |
| copy | A copy of a copy | 01.dna | Separate the strands and follow complementary copying. |
| repair | When copying goes wrong + | 01.gene 03.maintenance | Distinguish a mismatch, repair and a persistent change. |
| message | Reading the message + | 01.dna 03.expression | Connect stored information with the proteins a cell makes. |

### 02 · Borrowed sunlight

*Where does living order come from?* Follow energy to a leaf and a cell. Keep a separate account of what happens to matter.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| order | An unlikely arrangement | 02.order | Start inside an organized cell. |
| isolation | Left to itself | 02.order | Draw the system boundary and ask what crosses it. |
| planet | A planet between temperatures | 02.radiation | Compare incoming sunlight with outgoing infrared radiation. |
| photon | Eight minutes from the Sun | 02.leaf | Follow a photon to a leaf. |
| light | Catching light | 02.leaf | Enter a chloroplast and follow an excitation into electron transfer. |
| carbon | Building with air | 02.leaf | Switch subjects and follow carbon into organic matter. |
| food | Eating sunlight | 02.respiration | Trace food and oxygen to a respiring cell. |
| heat | The return to heat | 02.respiration | Separate the cycling of matter from the flow of energy. |
| geology | Life without sunlight + | 02.exceptions | Revisit the argument with a geochemical source of energy. |

### 03 · The molecular turbine

*How does life harness a tendency toward equilibrium?* Keep one fold of an inner membrane in view as the camera changes scale.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| problem | The missing connection | 02.mitchell | Pose the puzzle of coupling oxidation to ATP production. |
| sides | Two sides of a membrane | 02.mitchell 06.carrier | Establish the compartments of a mitochondrion. |
| electrons | Passing electrons | 02.respiration 06.carrier | Follow the relay to oxygen. |
| gradient | Building a difference | 02.mitchell | Distinguish a concentration difference from an electrical one. |
| return | The way back | 02.mitchell | Find a route through ATP synthase. |
| turn | A turning machine | 02.rotor | Track the moving parts against a stationary support. |
| spend | Spending ATP + | 03.maintenance | Return to cellular work. |
| leak | What if the membrane leaks? + | 02.mitchell | Compare useful coupling with dissipation. |
| leaf | Two versions of the same idea | 02.rotor 02.leaf | Match the cellular view to a chloroplast and relabel the two sides. |

## II · Identity & Continuity

### 04 · The river that remembers

*How does a cell remain itself?* Hold a liver cell in view as its contents change. Ask what its daughters inherit.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| genome | Four cells, one genome | 03.cells | Compare a hepatocyte, a neuron, a heart muscle cell and a fibroblast. |
| expression | Choosing what to read | 03.expression | Trace a selected gene to a different pattern of expression. |
| feedback | Keeping a decision + | 03.regulation | Ask when a regulatory circuit can help maintain a choice. |
| chromatin | Marks and folds | 03.regulation | Inspect DNA methylation, chromatin and access to a gene. |
| turnover | Everything is replaced? | 03.turnover 03.maintenance | Track a cohort through replacement and look for exceptions. |
| division | A liver cell divides | 03.division | Watch condensation and disruption of nuclear organization. |
| daughters | Remembering after division | 03.regulation 03.division | Compare inherited material with the pattern that resumes. |
| reset | Forgetting on purpose | 04.reprogram | Examine the mouse fibroblast experiment and its limits. |
| river | The river and its bed | 03.river 10.continuity | Return to the opening cell and ask what it has kept. |

### 05 · The unbroken lineage

*What passes from one generation to another?* Start with the scale of an adult elephant and end in deep time.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| elephant | How to make an elephant | 04.elephant | What can fit through the bottleneck between generations? |
| egg | What fits inside an egg? | 04.elephant 08.inheritance | Explore inherited machinery and organization. |
| beginning | A living beginning | 04.lineage | Encounter fertilization in an explicitly identified animal system. |
| building | Building without a map of every part + | 04.elephant | Ask how interacting cells establish a pattern. |
| futures | Two cellular futures | 04.germline | Contrast germline with somatic lineages. |
| forgetting | What must be forgotten | 04.reset | Look for the boundaries of reprogramming. |
| survival | What must survive | 04.reset 08.inheritance | Distinguish DNA, cytoplasm and cellular continuity. |
| ancestry | Back through the generations | 04.lineage | Trace a lineage backward without assigning an identity to a particular ancient cell. |

### 06 · The age of a newborn

*Why do aging parents produce young offspring?* Keep elapsed time separate from molecular estimates and function.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| oocyte | A forty-year-old beginning | 05.oocyte | Follow the developmental history of an oocyte. |
| damage | What accumulates with age? | 05.damage | Distinguish kinds of change and damage. |
| measures | Several meanings of age + | 05.clock | Compare elapsed time, a molecular estimate and function. |
| clock | A clock running backwards | 05.clock | Examine a reported pattern in early mouse embryos and ask what the assay measures. |
| repair | Rebuilding and repairing + | 05.reset | Separate proposed explanations from observations. |
| partial | An imperfect reset | 05.reset | What can persist between generations? |
| renewal | Rebuilding while living | 05.renewal | Compare development with maintaining a functioning adult. |
| brain | The eighty-year-old brain | 05.brain 03.turnover | Explore the author's thought experiment about experience and identity. |

### 07 · The invention of death

*Why maintain machinery for self-destruction?* Return to the inner membrane. Follow cytochrome c to the other side of a different membrane.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| failure | When maintenance fails | 06.failure | Contrast loss of energy supply with an organized response. |
| carrier | An old acquaintance | 06.carrier 02.respiration | Find cytochrome c in the respiratory chain. |
| release | Across one membrane | 06.release | Follow the change of compartment and Wang's account of the discovery. |
| removal | An orderly dismantling | 06.release 06.individual | Distinguish apoptotic events and removal. |
| necroptosis | Another way to die | 06.necroptosis | Inspect a different outcome at the cell membrane. |
| axon | The disappearing axon | 06.axon | Ask how degeneration of an axon differs from death of a whole cell. |
| whole | When a part dies for the whole | 06.individual | Consider development and tissue protection. |
| aging | A mechanism that ages with us | 06.aging | Keep mouse experiments and human tissue observations separate. |
| cost | The price of protection | 06.tradeoff | Treat the proposed evolutionary trade-off as a hypothesis. |

## III · Time & Evolution

### 08 · A day in a test tube

*How can molecules keep time?* Hold the external conditions steady and look for a recurring change in the mixture.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| planet | A rotating planet | 07.day | Follow sunrise around Earth. |
| anticipation | Anticipating nightfall | 07.day | Distinguish following a cue from anticipating it. |
| constant | Take away the Sun | 07.day | Ask what persists under constant conditions. |
| tube | Take away the cell | 07.tube | Encounter the reconstituted cyanobacterial clock. |
| forms | Four molecular states + | 07.tube 09.histories | Compare the two singly phosphorylated forms of KaiC. |
| pace | An extraordinarily slow machine | 07.pace | Examine a reported relationship between ATP hydrolysis and clock speed. |
| setting | Setting the clock + | 07.day | Distinguish shifting phase from changing period. |
| history | A planet written into biology | 07.pace 09.histories | Return to Earth's rotation. |

### 09 · Running to stay still

*What happens when the environment evolves too?* Switch the viewpoint between two populations.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| nature | The meaning of nature | 07.selection | Which aspects of the environment affect reproductive success? |
| chase | The cheetah and the gazelle | 07.chase | Imagine each animal as part of the other's environment. |
| change | Changing a population + | 07.selection | Compare inherited variation, reproduction and changes across generations. |
| response | An opponent that adapts | 07.chase | Contrast reciprocal change with adaptation to a physical cycle. |
| queen | The Red Queen | 07.queen | Ask how changing traits could preserve relative performance. |
| limits | Beyond the arms race + | 07.queen | Consider alternative outcomes and costs. |
| worlds | Making each other's worlds | 07.queen 08.partners | Return to a network of interacting populations. |

### 10 · When many become one

*How does cooperation create a new individual?* Trace evidence for past independence and present interdependence.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| origin | A bacterium inside a cell | 08.partners | Reconstruct a proposed mitochondrial ancestry. |
| traces | Traces of independence | 08.partners | Find mitochondrial DNA and machinery. |
| dependence | Becoming inseparable | 08.partners | Follow gene transfer and increasing dependence. |
| chloroplast | Acquiring sunlight | 08.chloroplast | Revisit the origin of chloroplasts. |
| individual | A new kind of individual | 08.multicellular | Compare solitary and coordinated cells. |
| labor | Dividing the labor | 08.multicellular 04.germline | Compare reproductive and somatic roles. |
| conflict | The rebellion within | 08.conflict | Consider the success of a cell lineage and the cost to its host. |
| constraints | Keeping cooperation together + | 08.conflict 06.individual | Explore constraints on competition within an organism. |
| unit | Who is the individual? | 08.individual | Ask which unit survives and reproduces. |

### 11 · The world we inherited

*What have we inherited from organisms that were never our ancestors?* Start with the planet before substantial atmospheric oxygen accumulation. Return to a single breath.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| earth | An unfamiliar Earth + | 08.oxygen | Set boundaries on a reconstruction of the early planet. |
| producers | The producers of oxygen | 08.oxygen 02.leaf | Return to oxygenic photosynthesis at a new scale. |
| sinks | Where did the oxygen go? + | 08.oxygen | Follow geological and chemical sinks. |
| air | A changing atmosphere | 08.oxygen | Distinguish production from accumulation. |
| opportunity | Crisis and opportunity | 08.oxygen | Compare different responses to oxygen. |
| soil | Living landscapes + | 08.inheritance | Investigate life and soil formation. |
| inheritance | An inheritance beyond DNA | 08.inheritance 04.elephant | Distinguish environmental legacies from cellular inheritance. |
| breath | A breath of ancient history | 08.oxygen 02.respiration | Return to oxygen entering a human body. |

### 12 · What should life remember?

*What persists across biological time?* Travel from a fleeting experience to deep time. Each use of memory needs its own definition.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| moment | One living moment + | 03.turnover | Begin with a person recalling a childhood experience. |
| day | A day | 09.histories 07.tube | Return to the phase of a molecular clock. |
| cell | A cellular lifetime | 09.histories 03.river | Return to a liver cell maintaining its identity. |
| lifetime | A human lifetime | 09.histories 05.brain | Separate persistence of experience from persistence of molecules. |
| generation | A generation | 09.histories 04.reset | What is retained or reset in reproduction? |
| ancestry | Millions of generations | 09.history | Look for shared machinery in distant relatives. |
| lineage | Billions of years | 04.lineage 10.continuity | Recall the continuity of cellular life. |
| choices | Remember, change, forget | 09.choices | Compare the fates of different traces of the past. |
| flows | Two flows | 10.flows 02.radiation | Put energy through space beside information through time. |
| life | What is life? | 10.again 10.continuity 01.dublin | Revisit Schrödinger's question without assuming a single universal mechanism. |

## Epilogue · Life asks itself

*Could intelligence discover a deeper question about life?* Reverse the opening journey from planet to cell to a person asking a question.

| Key | Chapter | Read | Direction |
| --- | --- | --- | --- |
| question | The scientist's question | 10.questions | Why did one question stay productive? |
| abundance | The abundance of conjectures | 10.ai intro.ai | What separates conjecture from understanding? |
| answer | What would count as an answer? + | 10.continuity | What kind of explanation travels between scales? |
| conversation | A conversation with something else | 10.ai | Consider the possibility of asking together. |
| next | The next question + | intro.question 10.ai | Leave the viewer with a question worth returning to. |
