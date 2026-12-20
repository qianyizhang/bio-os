import { journey, term, cue, cite, pmc, paper } from '../source/direction.ts'
export const story = journey({
  id: 'j09',
  title: 'Running to stay still',
  scope:
    'An invented pursuit leads to questions about populations. The hypothesis concerns change across generations. The animal movement studies address performance within a hunt. The field evidence for reciprocal selection comes from crossbills and pines.',
  credits:
    'Original articulated animals, feather, cone and grassland studies. The chase is choreographed in slow motion with floor-relative foot contacts. No animal track or measured speed was reconstructed. The planet uses Natural Earth land outlines. Diagram counts are invented examples.',
  refs: {
    selection: cite(
      'OpenStax · Population genetics',
      'https://openstax.org/books/biology-2e/pages/19-2-population-genetics',
      'Section 19.2 on heritable differences, variation, selection and genetic drift. The markers are a simplified example of differential representation.',
    ),
    fitness: cite(
      'OpenStax · Adaptive evolution',
      'https://openstax.org/books/biology/pages/19-3-adaptive-evolution',
      'Relative fitness, directional and stabilizing selection, and limits to adaptation. Reproductive contribution is relative to a population and context.',
    ),
    gazelle: cite(
      'Animal Diversity Web · Thomson’s gazelle',
      'https://www.animaldiversity.org/accounts/Eudorcas_thomsonii/',
      'Physical description, group behavior, food habits and predation. Thomson’s gazelles inhabit African grassland and are among the prey of cheetahs.',
    ),
    cheetah: cite(
      'San Diego Zoo Wildlife Alliance · Cheetah',
      'https://animals.sandiegozoo.org/animals/cheetah',
      'Running anatomy and feeding. The flexible spine, long tail and spotted coat inform an original visual model.',
    ),
    gallop: pmc(
      '2696142',
      'Motions of the running horse and cheetah revisited',
      'Figures 3 and 4 and discussion of rotary gallop. The cheetah alternates extended and collected flight with foot contacts. Limb lengths, gait of the gazelle and speed of both models are illustrative.',
    ),
    pursuit: paper(
      '24004493',
      'Wilson et al. · 2013',
      'Data loggers on cheetahs hunting multiple prey types. The measured animals balanced forward speed and turning ability. Results should not be read as an explanation of historical selection on a particular prey.',
    ),
    impala: cite(
      'Wilson et al. · Predator and prey biomechanics',
      'https://www.nature.com/articles/nature25479',
      'Comparisons of wild animals and simulated pursuit, including cheetah–impala and lion–zebra pairs. The escape analysis uses impalas. The gazelle illustration poses a related question.',
    ),
    earth: cite(
      'NASA · Earth facts',
      'https://science.nasa.gov/earth/facts/',
      'Rotation and length of day. The comparison treats the cycle of daylight as an external cue over ecological time.',
    ),
    queen: pmc(
      '4240979',
      'Running with the Red Queen',
      'Introduction and discussion of Van Valen’s original extinction proposal and possible forms of continuing coevolution. Fluctuation, escalation, changing targets and loss of an interaction give different outcomes.',
    ),
    species: cite(
      'Cornell Lab · Red Crossbill',
      'https://www.allaboutbirds.org/guide/Red_Crossbill/overview',
      'Feeding behavior. Slightly open crossed bill tips are placed under a cone scale and the closing movement lifts it to expose a seed.',
    ),
    reciprocal: paper(
      '12858263',
      'Reciprocal selection in crossbills and lodgepole pine',
      'Isolated ranges in the Rocky Mountain lodgepole pine system. In the South Hills of Idaho, selection on crossbill bill size was stabilizing. Selection by birds and squirrels on cone traits differed across sites.',
    ),
    bill: paper(
      '12836833',
      'Benkman · Divergent selection in crossbills',
      'South Hills, Idaho, and western North American comparisons. Bill depth was a target of stabilizing selection and associated with feeding performance. The optimum depends on the resource.',
    ),
    mosaic: paper(
      '29578779',
      'The selection mosaic',
      'Lodgepole pine forests with and without red squirrels. Evidence for a shift in the importance of crossbills where squirrels do not preempt the seed resource. These are differences among places.',
    ),
  },
  terms: {
    herd: term(
      'Gazelle',
      'Thomson’s gazelle',
      'A grassland herbivore. An individual must obtain resources, evade hazards and reproduce for its traits to contribute to the next generation.',
      'gazelle',
      'a',
    ),
    grass: term(
      'Food',
      'A resource',
      'Availability of food can change the value of a trait. An organism’s surroundings include resources produced by other living things.',
      'gazelle',
      'g',
    ),
    rival: term(
      'Neighbor',
      'Another consumer',
      'Nearby individuals can use the same limited resources. A herd can also help detect a predator. Interactions need not have just one effect.',
      'gazelle',
      'c',
    ),
    cat: term(
      'Cheetah',
      'The pursuing animal',
      'A predator encounters prey that move and respond. It can gain ground by accelerating and lose an opportunity if it cannot match a turn.',
      'pursuit',
      'a',
    ),
    prey: term(
      'Prey',
      'The escaping animal',
      'The same chase asks a different question for prey. A successful escape can depend on an unexpected turn as well as speed.',
      'impala',
      'g',
    ),
    stride: term(
      'Spine',
      'A galloping cheetah',
      'Flexion and extension of the back contribute to stride length. An extended flight and a collected flight separate the two sets of contacts.',
      'gallop',
      'a',
    ),
    turn: term(
      'Turn',
      'A choice of direction',
      'An overhead illustration of a prey turn and a delayed change of direction by the pursuer. It makes no prediction for this pair.',
      'pursuit',
      'c',
    ),
    parents: term(
      'Earlier',
      'Earlier sample',
      'Four markers represent members of a fictional population. Color and stripe count are two ways to identify the inherited type.',
      'selection',
      'b',
    ),
    brood: term(
      'Later',
      'Later sample',
      'Each connection represents a contribution to a later sample. The diagram omits the other parent, recombination and mutation.',
      'fitness',
      'g',
    ),
    variation: term(
      'One stripe',
      'Heritable variation',
      'The example assumes two types that offspring inherit intact. Real performance traits can depend on many genes and on the environment.',
      'selection',
      'a',
    ),
    earth: term(
      'Light cycle',
      'An external rhythm',
      'Earth’s rotation sets the day–night cycle. A change in one animal population need not shift the next sunrise.',
      'earth',
      'b',
    ),
    feedback: term(
      'Selection',
      'Reciprocal selection',
      'A change in one population alters which inherited traits do well in another. The effect can also run in reverse. Coevolution requires evolutionary responses.',
      'queen',
      'a',
    ),
    gap: term(
      'Gap',
      'A relative comparison',
      'Two hypothetical traits are placed on a common track to represent an advantage. The distance is a metaphor. It has no fitted relation to survival or fitness.',
      'queen',
      'g',
    ),
    bird: term(
      'Crossbill',
      'Red crossbill',
      'A seed-eating bird with crossed bill tips that can lever cone scales apart. Field studies examined local populations and the cones they used.',
      'species',
      'r',
    ),
    bill: term(
      'Crossed tips',
      'A specialized bill',
      'The tips pass to opposite sides. Closing the bill changes the force on a cone scale. Bill depth can affect feeding performance.',
      'species',
      'a',
    ),
    seed: term(
      'Seed',
      'A future plant and a meal',
      'A seed can grow into a new tree or be eaten by a bird. The same interaction has different consequences for the two participants.',
      'reciprocal',
      'g',
    ),
    cone: term(
      'Scale',
      'A lodgepole pine cone',
      'Woody scales can limit a bird’s access to the seeds. Variation in cone traits can affect which seeds are eaten.',
      'reciprocal',
      'a',
    ),
    squirrel: term(
      'Squirrel',
      'A red squirrel',
      'A competitor for lodgepole pine seeds. Where squirrels take cones before crossbills can use them, they can change the pattern of selection.',
      'mosaic',
      'r',
    ),
  },
  chapters: [
    {
      scene: 'nature',
      short: 'Nature',
      place: 'African grassland',
      scale: 'Habitat',
      seconds: 61,
      sources: 'gazelle fitness selection',
      mechanism: [
        'Members of a population',
        'Differences in resources and hazards',
        'Different opportunities to reproduce',
      ],
      scope:
        'The scene is an invented grassland. It introduces environmental factors. It does not establish which traits were favored in any particular gazelle population.',
      cues: [
        cue(
          0,
          'herd',
          'What is the nature in natural selection?',
          'Stand beside a gazelle. Start with the slope of the ground, the heat of the day and the last time it rained.',
        ),
        cue(
          10,
          'grass',
          'A mouthful of grass',
          'Rain can change how much food grows. For the gazelle, the surrounding plants are part of the environment too.',
        ),
        cue(
          20,
          'rival',
          'Another mouth',
          'A second gazelle can take some of the same food. A neighbor can also help detect danger. Which relationship matters today?',
          'gazelle',
        ),
        cue(
          30,
          'herd',
          'Survival is one step',
          'To follow natural selection we have to ask which individuals leave more surviving descendants and what those descendants inherit.',
          'fitness',
        ),
        cue(
          41,
          'herd',
          'A population changes',
          'If an inherited difference consistently affects reproductive success, its frequency can change over generations. Chance can change frequencies too.',
          'selection',
        ),
        cue(
          52,
          'herd',
          'Something else is watching',
          'Now add a hunter. The gazelle’s environment includes a second population that can also change over generations.',
        ),
      ],
    },
    {
      scene: 'chase',
      short: 'Chase',
      place: 'An imagined pursuit',
      scale: 'Animal',
      seconds: 72,
      sources: 'cheetah gazelle gallop pursuit impala',
      mechanism: ['A pursuit', 'Acceleration and turns', 'A changing distance'],
      scope:
        'The moving animals are a cheetah and a Thomson’s gazelle. Field measurements and the separate simulation cited later include different prey species. This scene illustrates a choice between speed and maneuverability.',
      takes: [{ at: 41, scene: 'bend' }],
      cues: [
        cue(
          0,
          'cat',
          'Look from behind the hunter',
          'The same stretch of grass means something else to a cheetah. The animal ahead is a possible meal.',
        ),
        cue(
          10,
          'stride',
          'The back becomes part of the stride',
          'In slow motion, watch the spine flex as the feet gather underneath. Then the body extends in a second phase of flight.',
          'gallop',
        ),
        cue(
          20,
          'prey',
          'Now look from the front',
          'To the gazelle, an approaching cheetah changes the cost of every moment spent feeding. The hunter is part of its environment.',
        ),
        cue(
          30,
          'cat',
          'Closing the distance',
          'A burst of acceleration helps close the gap. The next move may depend on how quickly either animal can change direction.',
        ),
        cue(
          41,
          'turn',
          'Watch the turn from above',
          'The illustrated gazelle changes course. The pursuer responds later and swings wide. A speed ranking alone misses the geometry.',
        ),
        cue(
          51,
          'turn',
          'What the sensors recorded',
          'Researchers tracking cheetahs found that the cats could slow down near the end of a chase as turning became important.',
          'pursuit',
        ),
        cue(
          62,
          'turn',
          'Different evidence, different prey',
          'A study with impalas used measurements and simulations to explore escape at lower speed. An encounter alone cannot prove how either species evolved.',
          'impala',
        ),
      ],
    },
    {
      scene: 'change',
      short: 'Inheritance',
      place: 'Across generations',
      scale: 'Population',
      seconds: 64,
      sources: 'selection fitness',
      mechanism: [
        'Differential contribution',
        'Two inherited types',
        'A shift in the later sample',
      ],
      scope:
        'A counting example, with perfect transmission of a marker from one parent and no mutation, migration or recombination. Numbers are chosen for visibility. A single change in frequency does not establish selection.',
      compare: {
        name: 'Count descendants',
        at: 43,
        question: 'Does the later sample have the same mix of types?',
        limit:
          'Eight descendants in each invented sample. The contrast illustrates representation. A single family picture cannot demonstrate the cause.',
        options: [
          {
            name: 'Equal',
            focus: 'brood',
            result:
              'Each of four parents contributes two. The later sample contains four of each type.',
          },
          {
            name: 'Unequal',
            focus: 'brood',
            result:
              'Each one-stripe parent contributes three. Each two-stripe parent contributes one. The new mix is six to two.',
          },
        ],
      },
      cues: [
        cue(
          0,
          'parents',
          'Put away the stopwatch',
          'Replace the chase with four symbols. Each stands for a member of an earlier population. Two have one stripe. Two have two.',
        ),
        cue(
          9,
          'variation',
          'What could be passed on?',
          'Suppose the stripe pattern is inherited. It stands for a difference we can follow, without saying that a real running trait works this simply.',
        ),
        cue(
          19,
          'brood',
          'Give each the same contribution',
          'In this first example, every symbol contributes two descendants. The two types stay equally common.',
        ),
        cue(
          29,
          'parents',
          'Change who contributes',
          'Start again from the same four. Give the one-stripe type a larger contribution to the later sample.',
        ),
        cue(
          39,
          'brood',
          'Count the new sample',
          'Six descendants carry one stripe. Two carry two. No individual had to change its own stripes.',
        ),
        cue(
          49,
          'brood',
          'The count needs an explanation',
          'A consistent advantage in this setting could produce a shift. Random sampling could also move frequencies. We need evidence that connects a trait to success.',
          'selection',
        ),
        cue(
          57,
          'brood',
          'Now change the setting',
          'What happens if the advantage depends on the traits of another population, one that is changing too?',
        ),
      ],
    },
    {
      scene: 'response',
      short: 'Response',
      place: 'Two environments',
      scale: 'Population',
      seconds: 62,
      sources: 'earth queen fitness',
      mechanism: [
        'Two populations',
        'Changing trait frequencies',
        'A possible change in selection in return',
      ],
      scope:
        'The arrows describe dependencies. They do not assign measured selection coefficients to the cheetah or gazelle. External cycles are treated as fixed over the interval.',
      compare: {
        name: 'Reverse the arrow',
        at: 38,
        question: 'Can a change in the population alter the source of selection?',
        limit:
          'A dependency diagram. The returning arrow is a hypothesis about the effect of evolving prey on hunters, with no estimate of strength.',
        options: [
          {
            name: 'Daylight',
            focus: 'earth',
            result:
              'A shift in the population’s activity does not appreciably change the external day–night cycle.',
          },
          {
            name: 'A living rival',
            focus: 'feedback',
            result:
              'The rival is itself a population. Changed prey can alter selection on hunters.',
          },
        ],
      },
      cues: [
        cue(
          0,
          'earth',
          'A clock cannot delay the sunrise',
          'An organism can evolve ways to anticipate daylight. An improvement in its clock has almost no effect on the timing of tomorrow’s sunrise.',
        ),
        cue(
          9,
          'feedback',
          'One direction of influence',
          'The cycle is external on this scale. We can ask how it favors one inherited timing pattern over another.',
        ),
        cue(
          19,
          'feedback',
          'Replace the cycle with a living partner',
          'The setting for our prey includes a population of hunters. Suppose hunters that turn well begin leaving more descendants.',
        ),
        cue(
          30,
          'prey',
          'One side changes the question',
          'A turn that used to work often may now be less useful. Other inherited traits could leave a larger contribution to the next prey generation.',
        ),
        cue(
          41,
          'cat',
          'The effect comes back',
          'Those new prey can change which hunting traits pay off. The selection pressures can run in both directions.',
        ),
        cue(
          51,
          'feedback',
          'What would count as coevolution?',
          'Look for heritable change in each population in response to the other. Seeing two species change together is only a starting point.',
          'queen',
        ),
      ],
    },
    {
      scene: 'queen',
      short: 'Red Queen',
      place: 'Relative performance',
      scale: 'Analogy',
      seconds: 65,
      sources: 'queen fitness',
      mechanism: [
        'A changing point of comparison',
        'Two hypothetical responses',
        'A similar relative position',
      ],
      scope:
        'A visual metaphor for one version of the Red Queen hypothesis. The tracks represent relative position in an invented comparison. They do not predict a chase, give a selection rate or establish constant extinction risk.',
      compare: {
        name: 'Change the opponent',
        at: 41,
        question: 'Which comparison makes a gain visible?',
        limit:
          'Track positions encode an assumed relative advantage. Equal shifts are a chosen example. No biological rate or actual race is modeled.',
        options: [
          {
            name: 'Earlier pair',
            focus: 'gap',
            result: 'The initial separation supplies a reference.',
          },
          {
            name: 'Hunter changes',
            focus: 'cat',
            result: 'Against the earlier prey, the changed hunter appears to have gained.',
          },
          {
            name: 'Both change',
            focus: 'gap',
            result:
              'Both have shifted by the same amount in this example. Their separation matches the initial one.',
          },
        ],
      },
      cues: [
        cue(
          0,
          'gap',
          'Running to stay still',
          'Take a snapshot of two populations. The gap stands for a relative advantage. The marks behind the animals record where they started.',
        ),
        cue(
          11,
          'cat',
          'Give the hunter an advantage',
          'Change the hunting population in our thought experiment. Against the earlier prey, the gap narrows.',
        ),
        cue(
          22,
          'prey',
          'Now allow the prey to change',
          'If the escaping population gains a corresponding advantage, the gap can open up again.',
        ),
        cue(
          33,
          'gap',
          'Measure the gap a second time',
          'Both populations have changed. Relative to the partner each now faces, the advantage looks much as it did before.',
        ),
        cue(
          44,
          'gap',
          'Van Valen’s question',
          'In 1973 Leigh Van Valen proposed the Red Queen hypothesis in work on extinction. A changing living environment could keep eroding past gains.',
          'queen',
        ),
        cue(
          55,
          'gap',
          'One possible outcome',
          'Selection can also change direction, vary from place to place or cease when the interaction ends. Where could we look for evidence?',
        ),
      ],
    },
    {
      scene: 'limits',
      short: 'Cones',
      place: 'South Hills, Idaho',
      scale: 'Feeding',
      seconds: 68,
      sources: 'species reciprocal bill',
      mechanism: [
        'Crossbills and lodgepole pine',
        'Variation in bill and cone traits',
        'Selection in both directions',
      ],
      scope:
        'An enlarged cone and a schematic feeding stroke. The field comparison concerns Rocky Mountain lodgepole pines and red crossbills. It does not establish the perpetual escalation of a single trait.',
      cues: [
        cue(
          0,
          'bird',
          'An opponent that stands still',
          'Leave the grassland for a lodgepole pine. A crossbill wants a seed. The tree needs some seeds to survive.',
        ),
        cue(
          10,
          'cone',
          'A barrier built by a tree',
          'The seed lies beneath a woody scale. Some cone structures can make access harder for the bird.',
        ),
        cue(
          19,
          'bill',
          'Watch the tips cross',
          'A crossbill works the tips of a partly open bill under the scale. As the bill closes, the crossed tips lift the scale.',
          'species',
        ),
        cue(
          29,
          'seed',
          'One meal, two consequences',
          'The bird obtains food. A seed that is eaten cannot grow into a tree. Which cones lose the most seeds?',
        ),
        cue(
          39,
          'bird',
          'Look for selection on the bird',
          'In the South Hills of Idaho, researchers found stabilizing selection on bill size. An intermediate value can outperform either extreme.',
          'bill',
        ),
        cue(
          49,
          'cone',
          'Look for selection on the pine',
          'The researchers also found selection by crossbills on cone traits. The two directions together support a case for reciprocal adaptation.',
          'reciprocal',
        ),
        cue(
          59,
          'bill',
          'Why stop getting bigger?',
          'A bill well suited to one resource can perform differently on another. The best fit depends on the cones a bird encounters.',
          'bill',
        ),
      ],
    },
    {
      scene: 'worlds',
      short: 'Community',
      place: 'Lodgepole pine forests',
      scale: 'Community',
      seconds: 62,
      sources: 'mosaic reciprocal queen',
      mechanism: [
        'A third species',
        'Competition for the same seeds',
        'Different patterns of selection in different places',
      ],
      scope:
        'The comparison is between ecological settings. Only the presence of a red squirrel changes in the illustration. Real sites also differ in other ways. Cone and animal sizes are adjusted for visibility.',
      compare: {
        name: 'Compare forests',
        at: 35,
        question: 'Who reaches the resource first?',
        limit:
          'Two stylized community contexts from the lodgepole pine studies. These are geographic contrasts, not a controlled removal or a sequence in time.',
        options: [
          {
            name: 'No squirrels',
            focus: 'bird',
            result:
              'Crossbills can have greater access to seeds and play a stronger role in selection on cones.',
          },
          {
            name: 'Squirrels present',
            focus: 'squirrel',
            result:
              'Squirrels can preempt cones and alter selection on the trees. A two-species account misses a competitor.',
          },
        ],
      },
      cues: [
        cue(
          0,
          'cone',
          'One relationship has company',
          'The tree and the bird do not always meet on these terms. A third species can get to a cone first.',
        ),
        cue(
          10,
          'squirrel',
          'A competitor arrives',
          'Red squirrels can take cones before crossbills get their seeds. That changes the resource available to the birds.',
          'mosaic',
        ),
        cue(
          21,
          'squirrel',
          'A different pressure on the tree',
          'The cone traits favored under squirrel predation can differ from those favored where crossbills are the main seed predators.',
          'reciprocal',
        ),
        cue(
          32,
          'cone',
          'Compare places',
          'In some isolated forests without squirrels, crossbills are more abundant and their role in selection on the pine can be greater.',
          'mosaic',
        ),
        cue(
          43,
          'bird',
          'A landscape of relationships',
          'At one site two partners may strongly affect one another. Elsewhere another species can weaken or redirect the interaction.',
        ),
        cue(
          53,
          'cone',
          'What else can partners become?',
          'A living partner can change the world an organism faces. Can two very different lineages become part of a single individual?',
        ),
      ],
    },
  ],
})
