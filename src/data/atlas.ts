import mapIsrael from '../assets/images/map_israel_clean_1797657424750.jpg';
import mapExodus from '../assets/images/map_exodus_1797657410001.jpg';
import mapJerusalem from '../assets/images/map_jerusalem_clean_1797657427679.jpg';
import mapPaul from '../assets/images/map_paul_1797657411881.jpg';

import artCreation from '../assets/images/art_creation_1797657426724.jpg';
import artShepherd from '../assets/images/art_shepherd_1797657427135.jpg';
import artNativity from '../assets/images/art_nativity_1797657426934.jpg';
import artSermon from '../assets/images/art_sermon_1797657427761.jpg';
import artStorm from '../assets/images/art_storm_1797657430016.jpg';
import artResurrection from '../assets/images/art_resurrection_1797657428802.jpg';

export interface AtlasPin {
  id: string;
  number: number;
  x: number; // percentage from left
  y: number; // percentage from top
  labelEs: string;
  labelEn: string;
  summaryEs: string;
  summaryEn: string;
  bookId: string;
  chapter: number;
  verse?: number;
  refEs: string;
  refEn: string;
}

export interface AtlasMap {
  id: string;
  image: string;
  titleEs: string;
  titleEn: string;
  eraEs: string;
  eraEn: string;
  descriptionEs: string;
  descriptionEn: string;
  pins: AtlasPin[];
}

export interface ArtPlate {
  id: string;
  image: string;
  titleEs: string;
  titleEn: string;
  periodEs: string;
  periodEn: string;
  refEs: string;
  refEn: string;
  bookId: string;
  chapter: number;
  verse?: number;
  quoteEs: string;
  quoteEn: string;
  reflectionEs: string;
  reflectionEn: string;
}

export const ATLAS_MAPS: AtlasMap[] = [
  {
    id: 'israel',
    image: mapIsrael,
    titleEs: 'Tierra de Israel en tiempos de Jesús',
    titleEn: 'Land of Israel in the Time of Jesus',
    eraEs: 'Siglo I · Evangelios',
    eraEn: '1st Century · Gospels',
    descriptionEs:
      'Desde las colinas de Galilea hasta Judea y el mar Muerto: los caminos que Jesús recorrió enseñando y sanando.',
    descriptionEn:
      'From the hills of Galilee down to Judea and the Dead Sea: the roads Jesus walked while teaching and healing.',
    pins: [
      {
        id: 'hermon',
        number: 1,
        x: 69,
        y: 12,
        labelEs: 'Monte Hermón',
        labelEn: 'Mount Hermon',
        summaryEs:
          'Al norte de Galilea se alza la cumbre más alta de la región, asociada por muchos al monte donde Jesús fue transfigurado.',
        summaryEn:
          'Rising north of Galilee, this highest peak in the region is often linked with the mountain of Jesus’ transfiguration.',
        bookId: 'MAT',
        chapter: 17,
        verse: 1,
        refEs: 'Mateo 17:1-5',
        refEn: 'Matthew 17:1-5',
      },
      {
        id: 'galilee',
        number: 2,
        x: 60,
        y: 31,
        labelEs: 'Mar de Galilea',
        labelEn: 'Sea of Galilee',
        summaryEs:
          'Lago de agua dulce rodeado de aldeas de pescadores. Escenario de gran parte de las parábolas y milagros de Jesús.',
        summaryEn:
          'A freshwater lake ringed by fishing villages, the setting for many of Jesus’ parables and miracles.',
        bookId: 'MRK',
        chapter: 4,
        verse: 35,
        refEs: 'Marcos 4:35-41',
        refEn: 'Mark 4:35-41',
      },
      {
        id: 'nazareth',
        number: 3,
        x: 50,
        y: 32,
        labelEs: 'Nazaret',
        labelEn: 'Nazareth',
        summaryEs:
          'Pequeña aldea en los montes de Galilea donde creció Jesús y anunció el inicio de su ministerio en la sinagoga.',
        summaryEn:
          'A modest hill town in Galilee where Jesus grew up and announced the start of his ministry.',
        bookId: 'LUK',
        chapter: 4,
        verse: 16,
        refEs: 'Lucas 4:16-21',
        refEn: 'Luke 4:16-21',
      },
      {
        id: 'samaria',
        number: 4,
        x: 51,
        y: 50,
        labelEs: 'Samaria',
        labelEn: 'Samaria',
        summaryEs:
          'Región central entre Galilea y Judea. Aquí Jesús rompió barreras culturales conversando junto al pozo con una mujer samaritana.',
        summaryEn:
          'The central hill country between Galilee and Judea, where Jesus crossed old divides at a well with a Samaritan woman.',
        bookId: 'JHN',
        chapter: 4,
        verse: 7,
        refEs: 'Juan 4:7-15',
        refEn: 'John 4:7-15',
      },
      {
        id: 'jericho',
        number: 5,
        x: 59,
        y: 66,
        labelEs: 'Jericó',
        labelEn: 'Jericho',
        summaryEs:
          'Una de las ciudades más antiguas del mundo, en el valle del Jordán. Lugar del encuentro transformador con Zaqueo.',
        summaryEn:
          'One of the oldest cities in the world in the Jordan Valley, where Jesus stopped and ate with Zacchaeus.',
        bookId: 'LUK',
        chapter: 19,
        verse: 1,
        refEs: 'Lucas 19:1-10',
        refEn: 'Luke 19:1-10',
      },
      {
        id: 'jerusalem-pin',
        number: 6,
        x: 50,
        y: 69,
        labelEs: 'Jerusalén',
        labelEn: 'Jerusalem',
        summaryEs:
          'Centro espiritual del pueblo de Israel, donde Jesús enseñó en el templo, celebró la Última Cena, murió y resucitó.',
        summaryEn:
          'The spiritual heart of Israel, where Jesus taught in the temple, shared the Last Supper, died, and rose again.',
        bookId: 'JHN',
        chapter: 19,
        verse: 16,
        refEs: 'Juan 19:16-30',
        refEn: 'John 19:16-30',
      },
      {
        id: 'bethlehem',
        number: 7,
        x: 49,
        y: 74,
        labelEs: 'Belén',
        labelEn: 'Bethlehem',
        summaryEs:
          'Aldea al sur de Jerusalén, cuna del rey David y lugar del humilde nacimiento de Jesús.',
        summaryEn:
          'A town just south of Jerusalem, the ancestral city of David and the humble birthplace of Jesus.',
        bookId: 'LUK',
        chapter: 2,
        verse: 4,
        refEs: 'Lucas 2:4-14',
        refEn: 'Luke 2:4-14',
      },
      {
        id: 'deadsea',
        number: 8,
        x: 57,
        y: 84,
        labelEs: 'Mar Muerto',
        labelEn: 'Dead Sea',
        summaryEs:
          'El punto más bajo de la Tierra, cerca del desierto de Judea donde surgieron comunidades que custodiaron antiguos manuscritos bíblicos.',
        summaryEn:
          'The lowest point on Earth, bordered by the Judean wilderness where ancient biblical scrolls were preserved.',
        bookId: 'PSA',
        chapter: 63,
        verse: 1,
        refEs: 'Salmos 63:1-4',
        refEn: 'Psalm 63:1-4',
      },
    ],
  },
  {
    id: 'exodus',
    image: mapExodus,
    titleEs: 'La ruta del Éxodo y el desierto',
    titleEn: 'The Exodus Route & Wilderness',
    eraEs: 'Antiguo Testamento · Éxodo',
    eraEn: 'Old Testament · Exodus',
    descriptionEs:
      'El viaje de liberación desde Egipto, pasando por el mar Rojo y el monte Sinaí, rumbo a la tierra prometida.',
    descriptionEn:
      'The journey of liberation from Egypt through the Red Sea and Mount Sinai toward the promised land.',
    pins: [
      {
        id: 'goshen',
        number: 1,
        x: 24,
        y: 31,
        labelEs: 'Egipto · Delta del Nilo',
        labelEn: 'Egypt · Nile Delta',
        summaryEs:
          'Tierra donde vivió Israel durante generaciones y de donde partieron en la noche de la primera Pascua.',
        summaryEn:
          'The region where Israel lived for generations before setting out on the night of the first Passover.',
        bookId: 'EXO',
        chapter: 12,
        verse: 31,
        refEs: 'Éxodo 12:31-42',
        refEn: 'Exodus 12:31-42',
      },
      {
        id: 'redsea',
        number: 2,
        x: 46,
        y: 52,
        labelEs: 'Cruce del mar',
        labelEn: 'Red Sea Crossing',
        summaryEs:
          'El momento emblemático de liberación donde el pueblo atravesó en seco tras las palabras de Moisés: «No temáis».',
        summaryEn:
          'The defining moment of deliverance as the people walked across on dry ground after Moses told them not to be afraid.',
        bookId: 'EXO',
        chapter: 14,
        verse: 13,
        refEs: 'Éxodo 14:13-22',
        refEn: 'Exodus 14:13-22',
      },
      {
        id: 'sinai',
        number: 3,
        x: 58,
        y: 65,
        labelEs: 'Monte Sinaí',
        labelEn: 'Mount Sinai',
        summaryEs:
          'La montaña del desierto donde Dios hizo un pacto con Israel y entregó los Diez Mandamientos.',
        summaryEn:
          'The wilderness mountain where God made a covenant with Israel and gave the Ten Commandments.',
        bookId: 'EXO',
        chapter: 20,
        verse: 1,
        refEs: 'Éxodo 20:1-17',
        refEn: 'Exodus 20:1-17',
      },
      {
        id: 'aqaba',
        number: 4,
        x: 68,
        y: 54,
        labelEs: 'Camino del desierto',
        labelEn: 'Wilderness Road',
        summaryEs:
          'Décadas de peregrinaje y aprendizaje en medio de la aridez, recordando la provisión cotidiana de Dios.',
        summaryEn:
          'Years of wandering and learning through harsh terrain, remembering God’s daily provision.',
        bookId: 'DEU',
        chapter: 8,
        verse: 2,
        refEs: 'Deuteronomio 8:2-6',
        refEn: 'Deuteronomy 8:2-6',
      },
      {
        id: 'canaan',
        number: 5,
        x: 76,
        y: 24,
        labelEs: 'Canaán · Tierra prometida',
        labelEn: 'Canaan · Promised Land',
        summaryEs:
          'La meta al cruzar el río Jordán bajo el liderazgo de Josué, donde Israel comenzó una nueva etapa.',
        summaryEn:
          'The destination across the Jordan River under Joshua’s leadership, beginning a new chapter for Israel.',
        bookId: 'JOS',
        chapter: 1,
        verse: 6,
        refEs: 'Josué 1:6-9',
        refEn: 'Joshua 1:6-9',
      },
    ],
  },
  {
    id: 'jerusalem',
    image: mapJerusalem,
    titleEs: 'Jerusalén antigua',
    titleEn: 'Ancient Jerusalem',
    eraEs: 'Siglo I · Semana de la Pascua',
    eraEn: '1st Century · Passover Week',
    descriptionEs:
      'Los patios del templo, el valle de Cedrón, el monte de los Olivos y los lugares donde culminó la historia de los Evangelios.',
    descriptionEn:
      'The temple courts, Kidron Valley, Mount of Olives, and the key landmarks where the Gospel story reaches its climax.',
    pins: [
      {
        id: 'temple',
        number: 1,
        x: 60,
        y: 29,
        labelEs: 'Explanada del Templo',
        labelEn: 'Temple Mount',
        summaryEs:
          'Corazón religioso de la ciudad antigua donde Jesús enseñó abiertamente y dialogó con maestros de la ley.',
        summaryEn:
          'The religious center of the old city where Jesus taught openly and spoke with teachers of the law.',
        bookId: 'LUK',
        chapter: 19,
        verse: 45,
        refEs: 'Lucas 19:45-48',
        refEn: 'Luke 19:45-48',
      },
      {
        id: 'oldcity',
        number: 2,
        x: 49,
        y: 21,
        labelEs: 'Fortaleza y patios del norte',
        labelEn: 'Northern Fortress & Courts',
        summaryEs:
          'Sector vigilado por las autoridades romanas desde donde se controlaban las multitudes en época de Pascua.',
        summaryEn:
          'The northern sector overlooking the temple courts during the crowded Passover festival.',
        bookId: 'JHN',
        chapter: 18,
        verse: 28,
        refEs: 'Juan 18:28-38',
        refEn: 'John 18:28-38',
      },
      {
        id: 'olives',
        number: 3,
        x: 88,
        y: 52,
        labelEs: 'Monte de los Olivos y Getsemaní',
        labelEn: 'Mount of Olives & Gethsemane',
        summaryEs:
          'Colina cubierta de olivos al este del templo, donde Jesús oró con profunda entrega la noche antes de la cruz.',
        summaryEn:
          'The olive-covered ridge east of the temple where Jesus prayed honestly the night before the cross.',
        bookId: 'MAT',
        chapter: 26,
        verse: 36,
        refEs: 'Mateo 26:36-46',
        refEn: 'Matthew 26:36-46',
      },
      {
        id: 'kidron',
        number: 4,
        x: 75,
        y: 55,
        labelEs: 'Valle de Cedrón',
        labelEn: 'Kidron Valley',
        summaryEs:
          'El barranco que separa las murallas del monte de los Olivos, cruzado por David y siglos después por Jesús.',
        summaryEn:
          'The ravine between Jerusalem’s walls and the Mount of Olives, crossed by King David and centuries later by Jesus.',
        bookId: 'JHN',
        chapter: 18,
        verse: 1,
        refEs: 'Juan 18:1-2',
        refEn: 'John 18:1-2',
      },
      {
        id: 'cenacle',
        number: 5,
        x: 28,
        y: 62,
        labelEs: 'Ciudad Alta · Aposento Alto',
        labelEn: 'Upper City · Upper Room',
        summaryEs:
          'Barrio occidental donde la tradición sitúa la Última Cena y el encuentro de los discípulos tras la resurrección.',
        summaryEn:
          'The western ridge traditionally associated with the Last Supper and the disciples gathering after the resurrection.',
        bookId: 'JHN',
        chapter: 13,
        verse: 1,
        refEs: 'Juan 13:1-17',
        refEn: 'John 13:1-17',
      },
      {
        id: 'siloam',
        number: 6,
        x: 19,
        y: 86,
        labelEs: 'Estanque de Siloé',
        labelEn: 'Pool of Siloam',
        summaryEs:
          'Antiguo depósito alimentado por el manantial de Gihón, donde Jesús devolvió la vista a un hombre ciego de nacimiento.',
        summaryEn:
          'An ancient reservoir fed by the Gihon spring where Jesus healed a man born blind.',
        bookId: 'JHN',
        chapter: 9,
        verse: 6,
        refEs: 'Juan 9:6-11',
        refEn: 'John 9:6-11',
      },
    ],
  },
  {
    id: 'paul',
    image: mapPaul,
    titleEs: 'Viajes del apóstol Pablo',
    titleEn: 'Journeys of the Apostle Paul',
    eraEs: 'Siglo I · Hechos y Cartas',
    eraEn: '1st Century · Acts & Letters',
    descriptionEs:
      'La expansión del mensaje cristiano por todo el Mediterráneo: de Jerusalén y Antioquía hasta Éfeso, Corinto y Roma.',
    descriptionEn:
      'How the message of Jesus traveled across the Mediterranean: from Jerusalem and Antioch to Ephesus, Corinth, and Rome.',
    pins: [
      {
        id: 'jerusalem-paul',
        number: 1,
        x: 85,
        y: 76,
        labelEs: 'Jerusalén',
        labelEn: 'Jerusalem',
        summaryEs:
          'Punto de partida del evangelio el día de Pentecostés y sede del primer concilio de la iglesia.',
        summaryEn:
          'Starting point of the early church at Pentecost and the site of the first Jerusalem council.',
        bookId: 'ACT',
        chapter: 2,
        verse: 1,
        refEs: 'Hechos 2:1-12',
        refEn: 'Acts 2:1-12',
      },
      {
        id: 'antioch',
        number: 2,
        x: 86,
        y: 46,
        labelEs: 'Antioquía',
        labelEn: 'Antioch',
        summaryEs:
          'Ciudad cosmopolita donde a los discípulos se les llamó «cristianos» por primera vez y base de los viajes misioneros.',
        summaryEn:
          'Cosmopolitan city where believers were first called Christians and the launching base for Paul’s journeys.',
        bookId: 'ACT',
        chapter: 11,
        verse: 26,
        refEs: 'Hechos 11:26',
        refEn: 'Acts 11:26',
      },
      {
        id: 'cyprus',
        number: 3,
        x: 79,
        y: 57,
        labelEs: 'Chipre',
        labelEn: 'Cyprus',
        summaryEs:
          'Primera escala marítima del primer viaje misionero de Pablo y Bernabé.',
        summaryEn:
          'The first island stop on Paul and Barnabas’s opening missionary voyage.',
        bookId: 'ACT',
        chapter: 13,
        verse: 4,
        refEs: 'Hechos 13:4-12',
        refEn: 'Acts 13:4-12',
      },
      {
        id: 'ephesus',
        number: 4,
        x: 62,
        y: 42,
        labelEs: 'Éfeso',
        labelEn: 'Ephesus',
        summaryEs:
          'Gran puerto de Asia Menor donde Pablo enseñó casi tres años y destino de la carta a los Efesios.',
        summaryEn:
          'A major port in Asia Minor where Paul taught for nearly three years and wrote letters to neighboring churches.',
        bookId: 'EPH',
        chapter: 2,
        verse: 8,
        refEs: 'Efesios 2:8-10',
        refEn: 'Ephesians 2:8-10',
      },
      {
        id: 'corinth',
        number: 5,
        x: 47,
        y: 48,
        labelEs: 'Atenas y Corinto',
        labelEn: 'Athens & Corinth',
        summaryEs:
          'Corazón cultural de Grecia, donde Pablo dialogó con filósofos y escribió cartas inolvidables sobre el amor y la esperanza.',
        summaryEn:
          'Cultural crossroads of Greece where Paul engaged philosophers and later wrote timeless words on love and hope.',
        bookId: '1CO',
        chapter: 13,
        verse: 1,
        refEs: '1 Corintios 13:1-8',
        refEn: '1 Corinthians 13:1-8',
      },
      {
        id: 'crete',
        number: 6,
        x: 55,
        y: 63,
        labelEs: 'Creta',
        labelEn: 'Crete',
        summaryEs:
          'Isla mediterránea donde Pablo se refugió camino a Roma y dejó a Tito animando a las nuevas comunidades.',
        summaryEn:
          'Mediterranean island passed on the storm-tossed voyage to Rome, where Titus later cared for local churches.',
        bookId: 'ACT',
        chapter: 27,
        verse: 7,
        refEs: 'Hechos 27:7-15',
        refEn: 'Acts 27:7-15',
      },
      {
        id: 'rome',
        number: 7,
        x: 21,
        y: 26,
        labelEs: 'Roma',
        labelEn: 'Rome',
        summaryEs:
          'Capital del imperio. Aunque llegó como prisionero, Pablo recibió a muchos allí hablando del reino de Dios sin impedimento.',
        summaryEn:
          'Imperial capital where, even under house arrest, Paul welcomed visitors and spoke freely about the kingdom of God.',
        bookId: 'ACT',
        chapter: 28,
        verse: 30,
        refEs: 'Hechos 28:30-31',
        refEn: 'Acts 28:30-31',
      },
    ],
  },
];

export const ART_PLATES: ArtPlate[] = [
  {
    id: 'creation',
    image: artCreation,
    titleEs: 'La creación y la primera luz',
    titleEn: 'Creation & the First Light',
    periodEs: 'Génesis',
    periodEn: 'Genesis',
    refEs: 'Génesis 1:1-5',
    refEn: 'Genesis 1:1-5',
    bookId: 'GEN',
    chapter: 1,
    verse: 1,
    quoteEs: 'Y dijo Dios: Sea la luz; y fue la luz.',
    quoteEn: 'And God said, “Let there be light,” and there was light.',
    reflectionEs:
      'La historia bíblica no comienza en el caos definitivo, sino con una voz que trae orden, belleza y propósito donde solo había vacío.',
    reflectionEn:
      'The biblical story does not end in darkness — it begins with a voice speaking order, beauty, and purpose into empty waters.',
  },
  {
    id: 'shepherd',
    image: artShepherd,
    titleEs: 'El buen pastor',
    titleEn: 'The Good Shepherd',
    periodEs: 'Salmos · Evangelios',
    periodEn: 'Psalms · Gospels',
    refEs: 'Salmos 23:1-3',
    refEn: 'Psalm 23:1-3',
    bookId: 'PSA',
    chapter: 23,
    verse: 1,
    quoteEs: 'Jehová es mi pastor; nada me faltará.',
    quoteEn: 'The Lord is my shepherd; I shall not want.',
    reflectionEs:
      'Una de las imágenes más queridas de toda la Escritura: Dios no dirige desde lejos con frialdad, sino que guía cerca, con paciencia y cuidado.',
    reflectionEn:
      'One of Scripture’s most beloved images: God does not lead coldly from a distance, but walks near with steady patience and care.',
  },
  {
    id: 'nativity',
    image: artNativity,
    titleEs: 'El nacimiento en Belén',
    titleEn: 'The Birth in Bethlehem',
    periodEs: 'Evangelios',
    periodEn: 'Gospels',
    refEs: 'Lucas 2:6-14',
    refEn: 'Luke 2:6-14',
    bookId: 'LUK',
    chapter: 2,
    verse: 7,
    quoteEs: 'Hoy os ha nacido en la ciudad de David un Salvador.',
    quoteEn: 'Today in the town of David a Savior has been born to you.',
    reflectionEs:
      'En lugar de entrar con pompa de palacio, la luz de Dios eligió una noche sencilla y un pesebre humilde al alcance de todos.',
    reflectionEn:
      'Rather than arriving in palace splendor, God’s light chose a quiet night and a humble manger open to everyone.',
  },
  {
    id: 'sermon',
    image: artSermon,
    titleEs: 'El Sermón del Monte',
    titleEn: 'The Sermon on the Mount',
    periodEs: 'Evangelios',
    periodEn: 'Gospels',
    refEs: 'Mateo 5:1-14',
    refEn: 'Matthew 5:1-14',
    bookId: 'MAT',
    chapter: 5,
    verse: 1,
    quoteEs: 'Bienaventurados los que tienen hambre y sed de justicia.',
    quoteEn: 'Blessed are those who hunger and thirst for righteousness.',
    reflectionEs:
      'Sobre una colina frente al lago de Galilea, Jesús dibujó un mundo al revés donde los humildes, los pacíficos y los misericordiosos son llamados dichosos.',
    reflectionEn:
      'On a hillside above the Sea of Galilee, Jesus pictured an upside-down kingdom where the meek, merciful, and peacemakers are called blessed.',
  },
  {
    id: 'storm',
    image: artStorm,
    titleEs: 'Jesús calma la tormenta',
    titleEn: 'Calming the Storm',
    periodEs: 'Milagros',
    periodEn: 'Miracles',
    refEs: 'Marcos 4:37-41',
    refEn: 'Mark 4:37-41',
    bookId: 'MRK',
    chapter: 4,
    verse: 39,
    quoteEs: 'Calla, enmudece. Y cesó el viento, y se hizo grande bonanza.',
    quoteEn: '“Quiet! Be still!” Then the wind died down and it was completely calm.',
    reflectionEs:
      'Las tormentas no significan ausencia de Dios. En la misma barca sacudida, una palabra serena recuerda que el viento no tiene la última palabra.',
    reflectionEn:
      'Storms do not mean God is absent. Inside the very boat taking on water, a calm voice reminds us the wind never has the final say.',
  },
  {
    id: 'resurrection',
    image: artResurrection,
    titleEs: 'El amanecer de la resurrección',
    titleEn: 'Resurrection Dawn',
    periodEs: 'Evangelios',
    periodEn: 'Gospels',
    refEs: 'Lucas 24:1-6',
    refEn: 'Luke 24:1-6',
    bookId: 'LUK',
    chapter: 24,
    verse: 1,
    quoteEs: '¿Por qué buscáis entre los muertos al que vive?',
    quoteEn: 'Why do you look for the living among the dead?',
    reflectionEs:
      'La tumba abierta en la primera luz de la mañana es el corazón de la esperanza cristiana: incluso la noche más larga da paso a un nuevo día.',
    reflectionEn:
      'The open tomb in the first light of morning stands at the heart of Christian hope: even the longest night yields to dawn.',
  },
];
