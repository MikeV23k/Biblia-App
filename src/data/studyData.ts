export interface VerseRef {
  bookId: string;
  chapter: number;
  vStart: number;
  vEnd: number;
}

export interface TopicItem {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  keywords: string[];
  refs: VerseRef[];
}

export const TOPICS: TopicItem[] = [
  { id: 'paz', title: 'Paz y ansiedad', titleEn: 'Peace & anxiety', subtitle: 'Cuando la mente no descansa', subtitleEn: 'When your mind will not rest', keywords: ['ansiedad', 'ansioso', 'estres', 'estrés', 'preocupado', 'nervios', 'calma', 'dormir', 'tranquilidad', 'miedo', 'anxiety', 'anxious', 'stress', 'worried', 'calm', 'sleep', 'peace', 'afraid', 'fear'], refs: [{ bookId: 'PHP', chapter: 4, vStart: 6, vEnd: 7 }, { bookId: 'JHN', chapter: 14, vStart: 27, vEnd: 27 }, { bookId: 'ISA', chapter: 26, vStart: 3, vEnd: 3 }, { bookId: '1PE', chapter: 5, vStart: 7, vEnd: 7 }, { bookId: 'MAT', chapter: 6, vStart: 34, vEnd: 34 }, { bookId: 'PSA', chapter: 4, vStart: 8, vEnd: 8 }] },
  { id: 'dificil', title: 'Días difíciles', titleEn: 'Hard days', subtitle: 'Fuerza cuando pesa demasiado', subtitleEn: 'Strength when life feels heavy', keywords: ['cansado', 'agotado', 'dificil', 'difícil', 'problema', 'crisis', 'agobiado', 'llorar', 'dolor', 'tired', 'hard', 'struggle', 'overwhelmed', 'pain', 'crisis'], refs: [{ bookId: 'PSA', chapter: 34, vStart: 18, vEnd: 18 }, { bookId: 'MAT', chapter: 11, vStart: 28, vEnd: 30 }, { bookId: 'ROM', chapter: 8, vStart: 28, vEnd: 28 }, { bookId: 'JHN', chapter: 16, vStart: 33, vEnd: 33 }, { bookId: 'PSA', chapter: 121, vStart: 1, vEnd: 2 }, { bookId: 'ROM', chapter: 8, vStart: 38, vEnd: 39 }] },
  { id: 'soledad', title: 'Soledad', titleEn: 'Loneliness', subtitle: 'Recordar que no caminas solo', subtitleEn: 'Remembering you are not walking alone', keywords: ['solo', 'sola', 'soledad', 'abandonado', 'nadie', 'incomprendido', 'acompañado', 'alone', 'lonely', 'loneliness', 'abandoned', 'nobody'], refs: [{ bookId: 'DEU', chapter: 31, vStart: 8, vEnd: 8 }, { bookId: 'PSA', chapter: 139, vStart: 7, vEnd: 10 }, { bookId: 'MAT', chapter: 28, vStart: 20, vEnd: 20 }, { bookId: 'HEB', chapter: 13, vStart: 5, vEnd: 5 }, { bookId: 'PSA', chapter: 27, vStart: 10, vEnd: 10 }] },
  { id: 'duelo', title: 'Tristeza y duelo', titleEn: 'Sadness & grief', subtitle: 'Consuelo en medio de la pérdida', subtitleEn: 'Comfort in the midst of loss', keywords: ['triste', 'tristeza', 'duelo', 'muerte', 'perdi', 'perdí', 'luto', 'depresion', 'depresión', 'sad', 'grief', 'mourning', 'loss', 'depressed', 'weeping'], refs: [{ bookId: 'PSA', chapter: 30, vStart: 5, vEnd: 5 }, { bookId: 'MAT', chapter: 5, vStart: 4, vEnd: 4 }, { bookId: 'REV', chapter: 21, vStart: 4, vEnd: 4 }, { bookId: 'PSA', chapter: 147, vStart: 3, vEnd: 3 }, { bookId: '2CO', chapter: 1, vStart: 3, vEnd: 4 }, { bookId: 'JHN', chapter: 11, vStart: 25, vEnd: 26 }] },
  { id: 'proposito', title: 'Propósito y sentido', titleEn: 'Purpose & meaning', subtitle: 'Para quienes buscan dirección', subtitleEn: 'For those searching for direction', keywords: ['proposito', 'propósito', 'sentido', 'vacio', 'vacío', 'perdido', 'futuro', 'camino', 'vida', 'purpose', 'meaning', 'lost', 'direction', 'future'], refs: [{ bookId: 'JER', chapter: 29, vStart: 11, vEnd: 11 }, { bookId: 'EPH', chapter: 2, vStart: 10, vEnd: 10 }, { bookId: 'PRO', chapter: 3, vStart: 5, vEnd: 6 }, { bookId: 'PSA', chapter: 139, vStart: 13, vEnd: 16 }, { bookId: 'MIC', chapter: 6, vStart: 8, vEnd: 8 }] },
  { id: 'perdon', title: 'Perdón y gracia', titleEn: 'Forgiveness & grace', subtitle: 'Soltar la culpa y empezar de nuevo', subtitleEn: 'Letting go of guilt and starting fresh', keywords: ['perdon', 'perdón', 'culpa', 'error', 'arrepentido', 'fallado', 'reconciliar', 'gracia', 'forgive', 'forgiveness', 'guilt', 'grace', 'mercy'], refs: [{ bookId: '1JN', chapter: 1, vStart: 9, vEnd: 9 }, { bookId: 'EPH', chapter: 2, vStart: 8, vEnd: 9 }, { bookId: 'PSA', chapter: 103, vStart: 12, vEnd: 12 }, { bookId: 'EPH', chapter: 4, vStart: 32, vEnd: 32 }, { bookId: 'ISA', chapter: 1, vStart: 18, vEnd: 18 }, { bookId: 'ROM', chapter: 5, vStart: 8, vEnd: 8 }] },
  { id: 'fe', title: 'Fe y dudas', titleEn: 'Faith & doubts', subtitle: 'Confiar aun con preguntas abiertas', subtitleEn: 'Trusting even with open questions', keywords: ['fe', 'duda', 'dudas', 'creer', 'esceptico', 'escéptico', 'buscar', 'faith', 'doubt', 'believe', 'skeptic', 'questions'], refs: [{ bookId: 'HEB', chapter: 11, vStart: 1, vEnd: 1 }, { bookId: 'MRK', chapter: 9, vStart: 24, vEnd: 24 }, { bookId: 'ROM', chapter: 10, vStart: 17, vEnd: 17 }, { bookId: 'MAT', chapter: 17, vStart: 20, vEnd: 20 }, { bookId: '2CO', chapter: 5, vStart: 7, vEnd: 7 }, { bookId: 'JAS', chapter: 1, vStart: 5, vEnd: 6 }] },
  { id: 'esperanza', title: 'Esperanza', titleEn: 'Hope', subtitle: 'Mirar hacia adelante con luz', subtitleEn: 'Looking ahead with light', keywords: ['esperanza', 'desanimo', 'desánimo', 'mañana', 'nuevo comienzo', 'hope', 'discouraged', 'tomorrow', 'fresh start'], refs: [{ bookId: 'ROM', chapter: 15, vStart: 13, vEnd: 13 }, { bookId: 'LAM', chapter: 3, vStart: 22, vEnd: 23 }, { bookId: 'ISA', chapter: 40, vStart: 31, vEnd: 31 }, { bookId: 'PSA', chapter: 42, vStart: 11, vEnd: 11 }] },
  { id: 'fortaleza', title: 'Fortaleza y valentía', titleEn: 'Strength & courage', subtitle: 'Dar el siguiente paso sin temor', subtitleEn: 'Taking the next step without fear', keywords: ['fuerza', 'fortaleza', 'valentia', 'valentía', 'temor', 'animo', 'ánimo', 'miedo', 'strength', 'courage', 'brave', 'afraid', 'fear'], refs: [{ bookId: 'ISA', chapter: 41, vStart: 10, vEnd: 10 }, { bookId: 'JOS', chapter: 1, vStart: 9, vEnd: 9 }, { bookId: 'PSA', chapter: 27, vStart: 1, vEnd: 1 }, { bookId: '2TI', chapter: 1, vStart: 7, vEnd: 7 }, { bookId: 'PSA', chapter: 46, vStart: 1, vEnd: 1 }] },
  { id: 'amor', title: 'Amor de Dios', titleEn: 'Love of God', subtitle: 'La base de todo el mensaje', subtitleEn: 'The heart of the whole message', keywords: ['amor', 'amado', 'valor', 'autoestima', 'querido', 'love', 'loved', 'worth', 'identity'], refs: [{ bookId: 'JHN', chapter: 3, vStart: 16, vEnd: 16 }, { bookId: 'JER', chapter: 31, vStart: 3, vEnd: 3 }, { bookId: '1JN', chapter: 4, vStart: 8, vEnd: 10 }, { bookId: 'EPH', chapter: 3, vStart: 17, vEnd: 19 }, { bookId: '1CO', chapter: 13, vStart: 4, vEnd: 7 }] },
  { id: 'sabiduria', title: 'Sabiduría y decisiones', titleEn: 'Wisdom & decisions', subtitle: 'Claridad cuando hay que elegir', subtitleEn: 'Clarity when you need to choose', keywords: ['decision', 'decisión', 'sabiduria', 'sabiduría', 'trabajo', 'elegir', 'confundido', 'consejo', 'wisdom', 'decision', 'confused', 'advice', 'choice'], refs: [{ bookId: 'PRO', chapter: 3, vStart: 5, vEnd: 6 }, { bookId: 'JAS', chapter: 1, vStart: 5, vEnd: 5 }, { bookId: 'PSA', chapter: 119, vStart: 105, vEnd: 105 }, { bookId: 'PRO', chapter: 16, vStart: 3, vEnd: 3 }, { bookId: 'PSA', chapter: 32, vStart: 8, vEnd: 8 }] },
  { id: 'salud', title: 'Enfermedad y sanidad', titleEn: 'Illness & healing', subtitle: 'Acompañamiento cuando el cuerpo flaquea', subtitleEn: 'Comfort when the body is weak', keywords: ['enfermo', 'enfermedad', 'salud', 'hospital', 'sanidad', 'sick', 'illness', 'health', 'healing', 'hospital'], refs: [{ bookId: 'PSA', chapter: 103, vStart: 2, vEnd: 3 }, { bookId: 'ISA', chapter: 53, vStart: 5, vEnd: 5 }, { bookId: 'JAS', chapter: 5, vStart: 14, vEnd: 15 }, { bookId: 'JER', chapter: 17, vStart: 14, vEnd: 14 }, { bookId: '3JN', chapter: 1, vStart: 2, vEnd: 2 }] },
  { id: 'familia', title: 'Familia y matrimonio', titleEn: 'Family & marriage', subtitle: 'Cuidar a quienes más quieres', subtitleEn: 'Caring for the ones you love most', keywords: ['familia', 'hijos', 'padres', 'matrimonio', 'esposo', 'esposa', 'pareja', 'hogar', 'family', 'marriage', 'children', 'parents', 'home'], refs: [{ bookId: 'GEN', chapter: 2, vStart: 24, vEnd: 24 }, { bookId: 'ECC', chapter: 4, vStart: 9, vEnd: 12 }, { bookId: 'EPH', chapter: 5, vStart: 25, vEnd: 25 }, { bookId: 'PRO', chapter: 22, vStart: 6, vEnd: 6 }, { bookId: 'EPH', chapter: 6, vStart: 1, vEnd: 4 }] },
  { id: 'gratitud', title: 'Gratitud y alegría', titleEn: 'Gratitude & joy', subtitle: 'Celebrar lo bueno que hay hoy', subtitleEn: 'Celebrating what is good today', keywords: ['gracias', 'gratitud', 'alegria', 'alegría', 'feliz', 'cumpleaños', 'celebrar', 'thankful', 'gratitude', 'joy', 'happy', 'thanks'], refs: [{ bookId: '1TH', chapter: 5, vStart: 18, vEnd: 18 }, { bookId: 'PSA', chapter: 107, vStart: 1, vEnd: 1 }, { bookId: 'PSA', chapter: 100, vStart: 4, vEnd: 5 }, { bookId: 'PSA', chapter: 118, vStart: 24, vEnd: 24 }, { bookId: 'PHP', chapter: 4, vStart: 4, vEnd: 4 }, { bookId: 'NUM', chapter: 6, vStart: 24, vEnd: 26 }] },
  { id: 'provision', title: 'Provisión y protección', titleEn: 'Provision & protection', subtitle: 'Confianza en lo práctico de cada día', subtitleEn: 'Trusting for everyday needs', keywords: ['dinero', 'provision', 'provisión', 'proteccion', 'protección', 'seguridad', 'necesidad', 'money', 'provision', 'protection', 'safety', 'need'], refs: [{ bookId: 'PHP', chapter: 4, vStart: 19, vEnd: 19 }, { bookId: 'MAT', chapter: 6, vStart: 31, vEnd: 33 }, { bookId: 'PSA', chapter: 23, vStart: 1, vEnd: 6 }, { bookId: 'PSA', chapter: 91, vStart: 1, vEnd: 2 }, { bookId: 'PSA', chapter: 121, vStart: 7, vEnd: 8 }] },
];

export interface StartHereGuide {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  duration: string;
  durationEn: string;
  steps: Array<{ bookId: string; chapter: number; note: string; noteEn: string }>;
}

export const START_HERE_GUIDES: StartHereGuide[] = [
  {
    id: 'quien-es-jesus',
    title: 'Conocer a Jesús desde cero',
    titleEn: 'Meet Jesus from scratch',
    description: 'Un recorrido sin jerga por escenas clave del Evangelio de Juan y Lucas.',
    descriptionEn: 'A jargon-free walk through key moments in the Gospels of John and Luke.',
    duration: '5 lecturas',
    durationEn: '5 readings',
    steps: [
      { bookId: 'JHN', chapter: 1, note: 'Quién es Jesús según el prólogo más famoso del Nuevo Testamento.', noteEn: 'Who Jesus is according to the most famous prologue in the New Testament.' },
      { bookId: 'JHN', chapter: 3, note: 'Una conversación nocturna sobre volver a empezar de verdad.', noteEn: 'A late-night conversation about truly starting over.' },
      { bookId: 'JHN', chapter: 4, note: 'Jesús escucha sin prejuicios a una mujer que todos evitaban.', noteEn: 'Jesus listens without judgment to a woman everyone else avoided.' },
      { bookId: 'LUK', chapter: 15, note: 'Tres historias sobre cómo Dios recibe a quien regresa a casa.', noteEn: 'Three stories showing how God welcomes anyone coming home.' },
      { bookId: 'JHN', chapter: 14, note: 'Palabras de calma y promesa para tiempos de incertidumbre.', noteEn: 'Words of calm and promise for uncertain days.' },
    ],
  },
  {
    id: 'calma-en-7-dias',
    title: 'Salmos para respirar y descansar',
    titleEn: 'Psalms for rest & calm',
    description: 'Poemas antiguos llenos de honestidad para días cargados o insomnio.',
    descriptionEn: 'Ancient, deeply honest poetry for heavy days and sleepless nights.',
    duration: '5 lecturas',
    durationEn: '5 readings',
    steps: [
      { bookId: 'PSA', chapter: 23, note: 'El poema del buen pastor: descanso en medio de la prisa.', noteEn: 'The good shepherd poem: rest in the middle of hurry.' },
      { bookId: 'PSA', chapter: 46, note: 'Refugio firme cuando todo a tu alrededor parece moverse.', noteEn: 'A steady refuge when everything around you feels shaken.' },
      { bookId: 'PSA', chapter: 91, note: 'Una oración de amparo y confianza en la noche.', noteEn: 'A prayer of shelter and quiet trust in the night.' },
      { bookId: 'PSA', chapter: 121, note: 'Levantar la mirada cuando sientes que ya no puedes solo.', noteEn: 'Lifting your eyes when you feel stretched past your strength.' },
      { bookId: 'PSA', chapter: 139, note: 'Sentirse conocido y valorado sin tener que fingir.', noteEn: 'Being fully known and valued without pretending.' },
    ],
  },
  {
    id: 'sabiduria-practica',
    title: 'Sabiduría práctica para la vida real',
    titleEn: 'Practical wisdom for real life',
    description: 'Consejos atemporales sobre decisiones, palabras, carácter y relaciones.',
    descriptionEn: 'Timeless counsel on decisions, words, character, and relationships.',
    duration: '4 lecturas',
    durationEn: '4 readings',
    steps: [
      { bookId: 'PRO', chapter: 3, note: 'Cómo decidir con humildad y paz.', noteEn: 'How to make decisions with humility and peace.' },
      { bookId: 'MAT', chapter: 5, note: 'El inicio del Sermón del Monte: una nueva forma de ser feliz.', noteEn: 'The Sermon on the Mount: a different vision of flourishing.' },
      { bookId: 'JAS', chapter: 1, note: 'Escuchar más, hablar con cuidado y perseverar.', noteEn: 'Listening more, speaking gently, and enduring trials.' },
      { bookId: '1CO', chapter: 13, note: 'La descripción más célebre de qué es amar de verdad.', noteEn: 'The best-known portrait of what real love looks like.' },
    ],
  },
];

export interface ReadingPlan {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  startIndex: number;
  endIndex: number;
  days: number;
  beginnerFriendly?: boolean;
}

export const READING_PLANS: ReadingPlan[] = [
  { id: 'ev', name: 'Los cuatro Evangelios', nameEn: 'The four Gospels', description: 'Mateo, Marcos, Lucas y Juan: la vida y palabras de Jesús.', descriptionEn: 'Matthew, Mark, Luke, and John: the life and words of Jesus.', startIndex: 39, endIndex: 43, days: 30, beginnerFriendly: true },
  { id: 'jhn', name: 'Evangelio de Juan en 21 días', nameEn: 'Gospel of John in 21 days', description: 'Un capítulo al día: ideal si empiezas por primera vez.', descriptionEn: 'One chapter a day—ideal if you are starting fresh.', startIndex: 42, endIndex: 43, days: 21, beginnerFriendly: true },
  { id: 'sp', name: 'Salmos y Proverbios', nameEn: 'Psalms & Proverbs', description: 'Oración, poesía y sabiduría para cada mañana.', descriptionEn: 'Prayer, poetry, and wisdom for every morning.', startIndex: 18, endIndex: 20, days: 60, beginnerFriendly: true },
  { id: 'nt', name: 'Nuevo Testamento', nameEn: 'New Testament', description: 'De Mateo a Apocalipsis a ritmo equilibrado.', descriptionEn: 'Matthew through Revelation at a balanced pace.', startIndex: 39, endIndex: 66, days: 90 },
  { id: 'pe', name: 'Pentateuco', nameEn: 'Pentateuch', description: 'Génesis a Deuteronomio: los cimientos de la historia.', descriptionEn: 'Genesis to Deuteronomy: the foundations of the story.', startIndex: 0, endIndex: 5, days: 60 },
  { id: 'y1', name: 'Biblia completa en 1 año', nameEn: 'Whole Bible in 1 year', description: 'Un recorrido pausado por los 66 libros.', descriptionEn: 'A unhurried journey through all 66 books.', startIndex: 0, endIndex: 66, days: 365 },
  { id: 'm6', name: 'Biblia completa en 6 meses', nameEn: 'Whole Bible in 6 months', description: 'Lectura constante para quienes disponen de 20–30 min.', descriptionEn: 'Steady reading for 20–30 minutes a day.', startIndex: 0, endIndex: 66, days: 182 },
  { id: 'ot', name: 'Antiguo Testamento', nameEn: 'Old Testament', description: 'Historia, poesía y profetas antes de Jesús.', descriptionEn: 'History, poetry, and prophets before Jesus.', startIndex: 0, endIndex: 39, days: 270 },
];

export const CROSS_REFERENCES: Record<string, Array<{ bookId: string; chapter: number; verse: number; label: string; labelEn: string }>> = {
  'JHN:3:16': [
    { bookId: 'ROM', chapter: 5, verse: 8, label: 'Romanos 5:8 — El amor de Dios demostrado', labelEn: 'Romans 5:8 — God’s love demonstrated' },
    { bookId: '1JN', chapter: 4, verse: 9, label: '1 Juan 4:9 — Vida por medio de su Hijo', labelEn: '1 John 4:9 — Life through his Son' },
    { bookId: 'EPH', chapter: 2, verse: 8, label: 'Efesios 2:8 — Salvados por gracia', labelEn: 'Ephesians 2:8 — Saved by grace' },
  ],
  'JHN:1:1': [
    { bookId: 'GEN', chapter: 1, verse: 1, label: 'Génesis 1:1 — Eco directo de la creación', labelEn: 'Genesis 1:1 — Echo of creation' },
    { bookId: 'COL', chapter: 1, verse: 16, label: 'Colosenses 1:16 — Todo fue creado en él', labelEn: 'Colossians 1:16 — All things created through him' },
  ],
  'PSA:23:1': [
    { bookId: 'JHN', chapter: 10, verse: 11, label: 'Juan 10:11 — Yo soy el buen pastor', labelEn: 'John 10:11 — I am the good shepherd' },
    { bookId: 'EZK', chapter: 34, verse: 11, label: 'Ezequiel 34:11 — Dios busca a sus ovejas', labelEn: 'Ezekiel 34:11 — God seeks his sheep' },
    { bookId: 'PHP', chapter: 4, verse: 19, label: 'Filipenses 4:19 — Provisión fiel', labelEn: 'Philippians 4:19 — Faithful provision' },
  ],
  'PHP:4:6': [
    { bookId: 'MAT', chapter: 6, verse: 34, label: 'Mateo 6:34 — No os angustiéis por el mañana', labelEn: 'Matthew 6:34 — Do not worry about tomorrow' },
    { bookId: '1PE', chapter: 5, verse: 7, label: '1 Pedro 5:7 — Echad toda ansiedad sobre él', labelEn: '1 Peter 5:7 — Cast your anxiety on him' },
  ],
  'ROM:8:28': [
    { bookId: 'GEN', chapter: 50, verse: 20, label: 'Génesis 50:20 — Dios transforma el mal en bien', labelEn: 'Genesis 50:20 — God turns evil to good' },
    { bookId: 'JER', chapter: 29, verse: 11, label: 'Jeremías 29:11 — Planes de esperanza', labelEn: 'Jeremiah 29:11 — Plans for hope' },
  ],
  'MAT:11:28': [
    { bookId: 'PSA', chapter: 55, verse: 22, label: 'Salmos 55:22 — Echa sobre él tu carga', labelEn: 'Psalms 55:22 — Cast your burden on the Lord' },
    { bookId: 'JER', chapter: 31, verse: 25, label: 'Jeremías 31:25 — Descanso al alma cansada', labelEn: 'Jeremiah 31:25 — Rest for the weary' },
  ],
  'ISA:41:10': [
    { bookId: 'JOS', chapter: 1, verse: 9, label: 'Josué 1:9 — Sé fuerte y valiente', labelEn: 'Joshua 1:9 — Be strong and courageous' },
    { bookId: 'DEU', chapter: 31, verse: 8, label: 'Deuteronomio 31:8 — No te dejará ni desamparará', labelEn: 'Deuteronomy 31:8 — He will not leave you' },
  ],
  '1CO:13:4': [
    { bookId: '1JN', chapter: 4, verse: 8, label: '1 Juan 4:8 — Dios es amor', labelEn: '1 John 4:8 — God is love' },
    { bookId: 'COL', chapter: 3, verse: 14, label: 'Colosenses 3:14 — El amor une todo', labelEn: 'Colossians 3:14 — Love binds everything' },
  ],
  'PRO:3:5': [
    { bookId: 'PSA', chapter: 37, verse: 5, label: 'Salmos 37:5 — Encomienda tu camino', labelEn: 'Psalms 37:5 — Commit your way' },
    { bookId: 'JAS', chapter: 1, verse: 5, label: 'Santiago 1:5 — Pide sabiduría', labelEn: 'James 1:5 — Ask for wisdom' },
  ],
  'GEN:1:1': [
    { bookId: 'JHN', chapter: 1, verse: 1, label: 'Juan 1:1 — En el principio era el Verbo', labelEn: 'John 1:1 — In the beginning was the Word' },
    { bookId: 'HEB', chapter: 11, verse: 3, label: 'Hebreos 11:3 — Fe en la creación', labelEn: 'Hebrews 11:3 — Faith in creation' },
  ],
  'MAT:5:3': [
    { bookId: 'LUK', chapter: 6, verse: 20, label: 'Lucas 6:20 — Versión paralela en Lucas', labelEn: 'Luke 6:20 — Parallel passage in Luke' },
    { bookId: 'ISA', chapter: 61, verse: 1, label: 'Isaías 61:1 — Buenas nuevas a los humildes', labelEn: 'Isaiah 61:1 — Good news for the humble' },
  ],
};

export function getDailyVerseRef(): VerseRef {
  const pool: VerseRef[] = [...TOPICS.flatMap((t) => t.refs)];
  const dayIndex = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  return pool[Math.abs(dayIndex) % pool.length];
}

export function findTopicsByQuery(query: string): TopicItem[] {
  const norm = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  if (!norm) return [];
  return TOPICS.filter((t) => {
    const titleEs = t.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const titleEn = t.titleEn.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (titleEs.includes(norm) || titleEn.includes(norm)) return true;
    return t.keywords.some((k) => {
      const kn = k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return norm.includes(kn) || kn.includes(norm);
    });
  });
}

export const TIMELINE_PERIODS = [
  { label: 'Orígenes y patriarcas', labelEn: 'Origins & patriarchs', span: 'c. 2000–1500 a. C.', spanEn: 'c. 2000–1500 BC', books: 'Génesis', booksEn: 'Genesis' },
  { label: 'Éxodo y desierto', labelEn: 'Exodus & wilderness', span: 'c. 1450–1400 a. C.', spanEn: 'c. 1450–1400 BC', books: 'Éxodo – Deuteronomio', booksEn: 'Exodus – Deuteronomy' },
  { label: 'Tierra prometida', labelEn: 'Promised land', span: 'c. 1350–1050 a. C.', spanEn: 'c. 1350–1050 BC', books: 'Josué, Jueces, Rut', booksEn: 'Joshua, Judges, Ruth' },
  { label: 'Monarquía y sabiduría', labelEn: 'Monarchy & wisdom', span: 'c. 1050–930 a. C.', spanEn: 'c. 1050–930 BC', books: 'Samuel, Salmos, Proverbios', booksEn: 'Samuel, Psalms, Proverbs' },
  { label: 'Reinos y profetas', labelEn: 'Kingdoms & prophets', span: 'c. 930–586 a. C.', spanEn: 'c. 930–586 BC', books: 'Reyes, Isaías, Jeremías, profetas', booksEn: 'Kings, Isaiah, Jeremiah, prophets' },
  { label: 'Exilio y regreso', labelEn: 'Exile & return', span: 'c. 586–430 a. C.', spanEn: 'c. 586–430 BC', books: 'Ezequiel, Daniel, Esdras, Nehemías', booksEn: 'Ezekiel, Daniel, Ezra, Nehemiah' },
  { label: 'Vida de Jesús', labelEn: 'Life of Jesus', span: 'c. 4 a. C. – 30 d. C.', spanEn: 'c. 4 BC – AD 30', books: 'Mateo, Marcos, Lucas, Juan', booksEn: 'Matthew, Mark, Luke, John' },
  { label: 'Iglesia primitiva y cartas', labelEn: 'Early church & letters', span: 'c. 30–100 d. C.', spanEn: 'c. AD 30–100', books: 'Hechos – Apocalipsis', booksEn: 'Acts – Revelation' },
];
