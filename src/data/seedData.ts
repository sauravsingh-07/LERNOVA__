import type {
  AccessibilitySettings,
  QuizAttempt,
  QuizQuestion,
  SavedNote,
  StudyDocument,
  StudySession,
} from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_inclusive_learning_1797959507524.jpg';
export const SAMPLE_DIAGRAM_IMAGE = '/src/assets/images/diagram_photosynthesis_sample_1797959508767.jpg';
export const AUDIO_FEATURE_IMAGE = '/src/assets/images/feature_audio_learning_1797959507594.jpg';
export const MULTILINGUAL_FEATURE_IMAGE = '/src/assets/images/feature_multilingual_hub_1797959511196.jpg';

export const LANGUAGE_OPTIONS = [
  { code: 'en-US', name: 'English', native: 'English', region: 'Global' },
  { code: 'hi-IN', name: 'Hindi', native: 'हिन्दी', region: 'India' },
  { code: 'te-IN', name: 'Telugu', native: 'తెలుగు', region: 'India' },
  { code: 'bn-IN', name: 'Bengali', native: 'বাংলা', region: 'India & Bangladesh' },
  { code: 'ta-IN', name: 'Tamil', native: 'தமிழ்', region: 'India & Sri Lanka' },
  { code: 'es-ES', name: 'Spanish', native: 'Español', region: 'Spain & Americas' },
  { code: 'fr-FR', name: 'French', native: 'Français', region: 'France & Francophone' },
  { code: 'de-DE', name: 'German', native: 'Deutsch', region: 'Europe' },
  { code: 'ar-SA', name: 'Arabic', native: 'العربية', region: 'Middle East & North Africa' },
  { code: 'ja-JP', name: 'Japanese', native: '日本語', region: 'Japan' },
] as const;

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  fontSize: 16,
  fontMode: 'standard',
  lineSpacing: 1.7,
  letterSpacing: 0,
  highContrast: false,
  readerBg: 'default',
  theme: 'light',
  ttsSpeed: 1.0,
  ttsVoice: '',
};

export const SAMPLE_COMPLEX_PASSAGES = [
  {
    id: 'photosynthesis',
    title: 'Cellular Photosynthesis & Energy Conversion',
    text: 'Photosynthesis is the biochemical process whereby photoautotrophs synthesize glucose from carbon dioxide and water using electromagnetic radiation absorbed by chlorophyll pigments located within thylakoid membranes of chloroplasts. The light-dependent reactions establish a proton gradient across the thylakoid membrane to drive ATP synthase via chemiosmosis, concurrently generating NADPH and releasing molecular oxygen through the photolysis of water. Subsequently, the light-independent Calvin cycle operates within the stroma, employing the enzyme RuBisCO to fix atmospheric CO2 into organic three-carbon intermediates that ultimately yield carbohydrates.',
  },
  {
    id: 'inflation',
    title: 'Monetary Policy & Demand-Pull Inflation',
    text: 'Demand-pull inflation emerges when aggregate expenditure across households, firms, and public authorities persistently exceeds the productive capacity of an economy operating near full employment. Central banks respond by enacting contractionary monetary interventions—principally raising the benchmark policy rate—to elevate borrowing costs, incentivize saving, moderate credit expansion, and anchor forward-looking inflation expectations without precipitating severe cyclical contraction.',
  },
  {
    id: 'recursion',
    title: 'Recursive Algorithms & Call Stack Complexity',
    text: 'A recursive algorithm solves a problem by decomposing it into smaller self-similar subproblems until encountering a deterministic base case that terminates further invocation. Each recursive frame allocates activation records on the call stack, capturing local bindings and return addresses. When overlapping subproblems are repeatedly recomputed without memoization, naive recursion exhibits exponential time complexity, whereas dynamic programming converts execution into polynomial bounds.',
  },
];

export const SEED_DOCUMENTS: StudyDocument[] = [
  {
    id: 'seed-doc-1',
    title: 'Introduction to Climate Systems & Renewable Grids',
    fileName: 'climate-renewable-grids-ch1.pdf',
    mimeType: 'application/pdf',
    pageCount: 3,
    createdAt: '2026-12-20T09:00:00Z',
    offlineSaved: true,
    summary:
      'Covers the greenhouse effect fundamentals, the transition from fossil baseload plants to solar/wind generation, and grid-scale battery storage.',
    keyTopics: ['Greenhouse Effect', 'Solar & Wind Capacity', 'Grid-Scale Storage', 'Demand Response'],
    extractedText: `[Page 1]
Chapter 1: Understanding Earth's Energy Balance
Earth receives shortwave solar radiation from the Sun and emits longwave infrared radiation back into space. Naturally occurring greenhouse gases—primarily water vapor, carbon dioxide, and methane—trap a portion of this outgoing heat, keeping the global average surface temperature near 15°C instead of -18°C. Since the Industrial Revolution, burning coal, oil, and natural gas has elevated atmospheric carbon dioxide concentrations by over 50 percent, amplifying radiative forcing and warming global oceans and land surfaces.

[Page 2]
Chapter 2: Renewable Power Generation
Solar photovoltaic panels convert sunlight directly into direct-current electricity using semiconductor cells, typically silicon. Utility-scale wind turbines capture kinetic energy from moving air masses using aerodynamic blades connected to electromagnetic generators. Unlike coal or gas plants that can run continuously on demand, solar and wind are variable renewable resources whose output fluctuates with daylight, cloud cover, and regional weather patterns. Over the last decade, solar module costs have declined sharply, making utility solar one of the lowest-cost sources of new electricity worldwide.

[Page 3]
Chapter 3: Grid Storage and Flexibility
To keep power networks balanced when the sun sets or wind speeds drop, modern grids combine three strategies: short-duration lithium-ion battery banks that stabilize frequency within milliseconds, long-duration pumped hydro storage using elevated water reservoirs, and smart demand-response programs that shift electric vehicle charging or water heating into peak renewable hours. Connecting neighboring regions with high-voltage transmission lines further smooths out local weather variations.`,
  },
];

export const SEED_NOTES: SavedNote[] = [
  {
    id: 'seed-note-1',
    title: 'Photosynthesis in Plain Words',
    language: 'English',
    level: 'Beginner',
    category: 'Biology',
    sourceType: 'simplify',
    createdAt: '2026-12-21T14:20:00Z',
    offlineSaved: true,
    content:
      'Think of a plant leaf like a tiny solar-powered kitchen. It takes in three simple ingredients: sunlight through green chlorophyll cells, water pulled up through the roots, and carbon dioxide gas from the air. Using sunlight as energy, it cooks those ingredients into sugar (glucose) to grow, and releases fresh oxygen for us to breathe.',
  },
  {
    id: 'seed-note-2',
    title: 'Grid Storage Three-Layer Summary',
    language: 'English',
    level: 'Intermediate',
    category: 'Environmental Science',
    sourceType: 'pdf',
    createdAt: '2026-12-20T16:45:00Z',
    offlineSaved: true,
    content:
      'Modern renewable grids stay reliable through: 1) Lithium-ion batteries for fast second-by-second balancing, 2) Pumped hydro reservoirs for multi-hour storage, and 3) Smart demand-response shifting EV charging to sunny or windy hours.',
  },
];

export const SEED_STUDY_SESSIONS: StudySession[] = [
  { id: 's-1', mode: 'simplify', topic: 'Cellular Photosynthesis', durationMinutes: 18, createdAt: new Date().toISOString() },
  { id: 's-2', mode: 'reading', topic: 'Climate Systems Ch.1', durationMinutes: 14, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 's-3', mode: 'quiz', topic: 'Renewable Grids', durationMinutes: 12, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 's-4', mode: 'focus', topic: 'Monetary Policy Notes', durationMinutes: 25, createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
];

export const SEED_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'qa-1',
    topic: 'Climate Systems & Grids',
    difficulty: 'medium',
    language: 'English',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    topicBreakdown: {
      'Energy Balance': { correct: 2, total: 2 },
      'Grid Storage': { correct: 1, total: 2 },
      'Renewables': { correct: 1, total: 1 },
    },
  },
];

export const BUILTIN_PRACTICE_QUIZ: {
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: string;
  questions: QuizQuestion[];
} = {
  topic: 'Climate Systems & Renewable Grids',
  difficulty: 'medium',
  language: 'English',
  questions: [
    {
      id: 'pq-1',
      question: 'Which process explains why naturally occurring greenhouse gases keep Earth habitable?',
      options: [
        'They reflect all visible sunlight before it enters the atmosphere.',
        'They trap part of the outgoing longwave infrared heat emitted by Earth.',
        'They create wind currents directly above the ocean floor.',
        'They absorb ultraviolet light to generate fossil fuels.',
      ],
      correctIndex: 1,
      explanation: 'Greenhouse gases allow incoming shortwave sunlight through, then trap a portion of outgoing infrared heat to maintain an average surface temperature around 15°C.',
      subtopic: 'Energy Balance',
    },
    {
      id: 'pq-2',
      question: 'Why are solar and wind considered variable renewable resources?',
      options: [
        'Their output fluctuates with daylight, cloud cover, and weather.',
        'They cannot be connected to high-voltage transmission lines.',
        'They emit more carbon dioxide during winter months.',
        'They only generate alternating current inside homes.',
      ],
      correctIndex: 0,
      explanation: 'Because solar depends on sunlight and wind depends on moving air masses, their output varies naturally compared with dispatchable fossil fuel plants.',
      subtopic: 'Renewables',
    },
    {
      id: 'pq-3',
      question: 'Which storage technology is best suited for stabilizing grid frequency within milliseconds?',
      options: [
        'Coal stockpiles',
        'Lithium-ion battery banks',
        'Manual meter readings',
        'Solar thermal insulation',
      ],
      correctIndex: 1,
      explanation: 'Short-duration lithium-ion battery banks respond almost instantaneously to keep electrical frequency steady.',
      subtopic: 'Grid Storage',
    },
    {
      id: 'pq-4',
      question: 'What is the goal of a smart demand-response program?',
      options: [
        'Shutting down all public transit every evening',
        'Doubling electricity prices permanently',
        'Shifting flexible loads like EV charging into high-renewable hours',
        'Removing transformers from regional power grids',
      ],
      correctIndex: 2,
      explanation: 'Demand response encourages flexible electricity use to align with times when solar or wind generation is abundant.',
      subtopic: 'Grid Storage',
    },
  ],
};

export const SAMPLE_TESTIMONIALS = [
  {
    name: 'Ananya Deshmukh',
    role: 'Undergraduate Biology Student (Sample Story)',
    quote:
      'Switching dense textbook chapters into plain English and Telugu audio cut my exam revision time almost in half while keeping complex terms clear.',
    outcome: 'Read 3x more chapters per week',
  },
  {
    name: 'Daniel Okafor',
    role: 'Computer Science Learner (Sample Story)',
    quote:
      'Using the Lexend dyslexia font with wider line spacing and sentence highlighting lets me finish full research PDFs without visual fatigue.',
    outcome: 'Completed 12 long-form papers',
  },
  {
    name: 'Sofia Morales',
    role: 'Accessibility Coordinator (Sample Story)',
    quote:
      'Image-to-Explanation gives our low-vision students structured labels and clear audio narration for science diagrams in seconds.',
    outcome: 'Adopted across 4 study groups',
  },
];
