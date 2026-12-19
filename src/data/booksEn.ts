import type { BookMeta } from '../types/bible';

export interface BookContextLocalized {
  genre: string;
  author: string;
  date: string;
  audience: string;
  whyItMatters: string;
  period: string;
}

const BOOK_EN: Record<string, { author: string; date: string; audience: string; whyItMatters: string; period: string }> = {
  GEN: { author: 'Moses (tradition)', date: 'c. 1400 BC', audience: 'Israel in the wilderness', whyItMatters: 'How everything began: creation, human brokenness, and the promise made to Abraham.', period: 'Origins & patriarchs' },
  EXO: { author: 'Moses', date: 'c. 1400 BC', audience: 'Newly freed Israel', whyItMatters: 'Liberation from slavery in Egypt, the covenant at Sinai, and God’s presence with his people.', period: 'Exodus & wilderness' },
  LEV: { author: 'Moses', date: 'c. 1400 BC', audience: 'Israel and its priests', whyItMatters: 'How an imperfect community can draw near to a holy God through justice, care, and forgiveness.', period: 'Exodus & wilderness' },
  NUM: { author: 'Moses', date: 'c. 1400 BC', audience: 'Israel in the wilderness', whyItMatters: 'Forty years of human doubts and God’s patient faithfulness toward the promised land.', period: 'Exodus & wilderness' },
  DEU: { author: 'Moses', date: 'c. 1400 BC', audience: 'The next generation', whyItMatters: 'Moses renews the covenant, calling Israel to love God wholeheartedly and care for neighbors.', period: 'Exodus & wilderness' },
  JOS: { author: 'Joshua (tradition)', date: 'c. 1350–1300 BC', audience: 'Israel in Canaan', whyItMatters: 'Stepping into the promised land with courage and steady trust.', period: 'Promised land' },
  JDG: { author: 'Anonymous (tradition: Samuel)', date: 'c. 1050–1000 BC', audience: 'Israel', whyItMatters: 'An honest portrait of repeated failure and rescue when everyone followed only their own way.', period: 'Promised land' },
  RUT: { author: 'Anonymous', date: 'c. 1000–900 BC', audience: 'Israel', whyItMatters: 'A short story of everyday loyalty and kindness in a foreign woman who enters David’s lineage.', period: 'Promised land' },
  '1SA': { author: 'Anonymous (Samuel, Nathan, Gad)', date: 'c. 930–722 BC', audience: 'Israel', whyItMatters: 'The shift from judges to kings: Samuel, Saul, and young David.', period: 'United monarchy' },
  '2SA': { author: 'Anonymous', date: 'c. 930–722 BC', audience: 'Israel', whyItMatters: 'David’s reign with its triumphs, deep failures, and the promise of a lasting kingdom.', period: 'United monarchy' },
  '1KI': { author: 'Anonymous', date: 'c. 560–540 BC', audience: 'Exiled Judah', whyItMatters: 'Solomon’s wisdom, the divided kingdom, and the courageous voice of Elijah.', period: 'Divided kingdoms' },
  '2KI': { author: 'Anonymous', date: 'c. 560–540 BC', audience: 'Exiled Judah', whyItMatters: 'The decline of both kingdoms up to exile in Babylon, showing why integrity matters.', period: 'Divided kingdoms' },
  '1CH': { author: 'Anonymous (Ezra, tradition)', date: 'c. 450–400 BC', audience: 'Returning community', whyItMatters: 'Historical memory centered on worship, prayer, and David’s reign.', period: 'Return from exile' },
  '2CH': { author: 'Anonymous (Ezra, tradition)', date: 'c. 450–400 BC', audience: 'Returning community', whyItMatters: 'A review of Judah’s kings ending with hope and the return to Jerusalem.', period: 'Return from exile' },
  EZR: { author: 'Ezra (tradition)', date: 'c. 440–400 BC', audience: 'Restored community', whyItMatters: 'Starting over after loss: rebuilding the temple and rediscovering Scripture.', period: 'Return from exile' },
  NEH: { author: 'Nehemiah', date: 'c. 430–400 BC', audience: 'Restored community', whyItMatters: 'Humble leadership, teamwork, and community renewal in the face of opposition.', period: 'Return from exile' },
  EST: { author: 'Anonymous', date: 'c. 460–350 BC', audience: 'Jews in diaspora', whyItMatters: 'Quiet courage and hidden providence when power seems to control everything.', period: 'Exile & Persia' },
  JOB: { author: 'Anonymous', date: 'Uncertain date', audience: 'Readers of every era', whyItMatters: 'A universal question: how do we trust when innocent people suffer without easy answers?', period: 'Wisdom & poetry' },
  PSA: { author: 'David, Asaph, Sons of Korah & others', date: 'c. 1000–400 BC', audience: 'Worshiping community', whyItMatters: 'The most honest prayer book ever written: room for joy, anger, fear, doubt, and gratitude.', period: 'Wisdom & poetry' },
  PRO: { author: 'Solomon and other sages', date: 'c. 950–700 BC', audience: 'Youth and adults', whyItMatters: 'Practical wisdom for daily life: words, friendship, work, money, patience, and integrity.', period: 'Wisdom & poetry' },
  ECC: { author: 'The Teacher (tradition: Solomon)', date: 'c. 935–400 BC', audience: 'Seekers of meaning', whyItMatters: 'A candid reflection on how fleeting success is—and where lasting meaning is found.', period: 'Wisdom & poetry' },
  SNG: { author: 'Solomon (tradition)', date: 'c. 950 BC', audience: 'Readers in Israel', whyItMatters: 'A poem celebrating human love, beauty, desire, and faithfulness with tenderness.', period: 'Wisdom & poetry' },
  ISA: { author: 'Isaiah', date: 'c. 740–680 BC', audience: 'Judah and Jerusalem', whyItMatters: 'A call to justice paired with deep promises of peace, renewal, and a healing Servant.', period: 'Prophets' },
  JER: { author: 'Jeremiah and Baruch', date: 'c. 627–580 BC', audience: 'Judah before exile', whyItMatters: 'A sensitive prophet weeping with his people and announcing a covenant written on the heart.', period: 'Prophets' },
  LAM: { author: 'Anonymous (tradition: Jeremiah)', date: 'c. 586 BC', audience: 'Survivors of Jerusalem', whyItMatters: 'Five poems of grief showing that mourning loss honestly can still hold hope.', period: 'Exile & Persia' },
  EZK: { author: 'Ezekiel', date: 'c. 593–571 BC', audience: 'Exiles in Babylon', whyItMatters: 'Bold visions promising a new heart and new life even in a valley of dry bones.', period: 'Exile & Persia' },
  DAN: { author: 'Daniel (tradition)', date: 'c. 536 BC', audience: 'Believers abroad', whyItMatters: 'Keeping integrity and kindness in an unfamiliar culture without losing hope.', period: 'Exile & Persia' },
  HOS: { author: 'Hosea', date: 'c. 755–715 BC', audience: 'Northern Kingdom', whyItMatters: 'A persistent love that refuses to give up even through human unfaithfulness.', period: 'Prophets' },
  JOL: { author: 'Joel', date: 'Uncertain', audience: 'Judah', whyItMatters: 'A call to return wholeheartedly and the promise of God’s Spirit for all people.', period: 'Prophets' },
  AMO: { author: 'Amos', date: 'c. 760 BC', audience: 'Prosperous Israel', whyItMatters: 'A sharp critique of empty religion that ignores justice for the poor.', period: 'Prophets' },
  OBA: { author: 'Obadiah', date: 'c. 586 BC', audience: 'Judah and Edom', whyItMatters: 'The shortest Old Testament book: warns against pride and exploiting others’ pain.', period: 'Prophets' },
  JON: { author: 'Anonymous', date: 'c. 780–400 BC', audience: 'Israel', whyItMatters: 'An ironic story about God’s compassion extending even to enemies.', period: 'Prophets' },
  MIC: { author: 'Micah', date: 'c. 735–700 BC', audience: 'Judah and Israel', whyItMatters: 'Sums up what matters most: act justly, love mercy, and walk humbly.', period: 'Prophets' },
  NAM: { author: 'Nahum', date: 'c. 660–612 BC', audience: 'Judah', whyItMatters: 'Comfort for the oppressed: violence and abuse of power never get the final word.', period: 'Prophets' },
  HAB: { author: 'Habakkuk', date: 'c. 608–600 BC', audience: 'Judah', whyItMatters: 'An honest dialogue between human lament over injustice and quiet trust.', period: 'Prophets' },
  ZEP: { author: 'Zephaniah', date: 'c. 630–620 BC', audience: 'Judah', whyItMatters: 'Even through crisis, it closes with one of Scripture’s tenderest promises of God’s joy.', period: 'Prophets' },
  HAG: { author: 'Haggai', date: '520 BC', audience: 'Returned exiles', whyItMatters: 'Encouragement to rebuild priorities when discouragement slows what matters.', period: 'Return from exile' },
  ZEC: { author: 'Zechariah', date: '520–480 BC', audience: 'Restored community', whyItMatters: 'Visions of hope and the promise of a humble king bringing peace.', period: 'Return from exile' },
  MAL: { author: 'Malachi', date: 'c. 450–430 BC', audience: 'Israel after return', whyItMatters: 'The close of the Old Testament: calling for authentic faith while awaiting a new dawn.', period: 'Return from exile' },
  MAT: { author: 'Matthew (tradition)', date: 'c. AD 60–85', audience: 'Jewish readers', whyItMatters: 'Presents Jesus as the promised teacher and king; includes the Sermon on the Mount.', period: 'Life of Jesus' },
  MRK: { author: 'John Mark (tradition)', date: 'c. AD 55–70', audience: 'Roman and non-Jewish readers', whyItMatters: 'The shortest, fastest-moving account of Jesus—ideal to read in one sitting.', period: 'Life of Jesus' },
  LUK: { author: 'Luke (physician & historian)', date: 'c. AD 60–85', audience: 'Theophilus and general readers', whyItMatters: 'Highlights Jesus’ compassion for outsiders and includes parables like the prodigal son.', period: 'Life of Jesus' },
  JHN: { author: 'John (tradition)', date: 'c. AD 85–100', audience: 'All readers', whyItMatters: 'The best starting point if you have never read the Bible: deep conversations about who Jesus is.', period: 'Life of Jesus' },
  ACT: { author: 'Luke', date: 'c. AD 62–85', audience: 'Theophilus and general readers', whyItMatters: 'How a small circle of followers became a movement that transformed the ancient world.', period: 'Early church' },
  ROM: { author: 'Paul', date: 'c. AD 57', audience: 'Church in Rome', whyItMatters: 'The fullest explanation of the Christian message: grace, forgiveness, peace, and renewed life.', period: 'Apostolic letters' },
  '1CO': { author: 'Paul', date: 'c. AD 55', audience: 'Church in Corinth', whyItMatters: 'Living with unity, wisdom, and love through real conflict (includes chapter 13 on love).', period: 'Apostolic letters' },
  '2CO': { author: 'Paul', date: 'c. AD 55–56', audience: 'Church in Corinth', whyItMatters: 'Paul’s most personal letter: comfort in weakness and reconciliation.', period: 'Apostolic letters' },
  GAL: { author: 'Paul', date: 'c. AD 48–55', audience: 'Churches in Galatia', whyItMatters: 'A passionate defense of freedom rooted in love and grace rather than appearances.', period: 'Apostolic letters' },
  EPH: { author: 'Paul', date: 'c. AD 60–62', audience: 'Churches in Ephesus & Asia', whyItMatters: 'Identity, purpose, unity across differences, and building healthy relationships.', period: 'Apostolic letters' },
  PHP: { author: 'Paul', date: 'c. AD 61', audience: 'Church in Philippi', whyItMatters: 'Written from prison yet overflowing with joy, gratitude, and peace amid anxiety.', period: 'Apostolic letters' },
  COL: { author: 'Paul', date: 'c. AD 60–62', audience: 'Church in Colossae', whyItMatters: 'Shows Jesus’ nearness and sufficiency for everyday life and peace of mind.', period: 'Apostolic letters' },
  '1TH': { author: 'Paul', date: 'c. AD 50–51', audience: 'Church in Thessalonica', whyItMatters: 'One of the earliest letters: comfort in grief, gratitude, and hope.', period: 'Apostolic letters' },
  '2TH': { author: 'Paul', date: 'c. AD 51–52', audience: 'Church in Thessalonica', whyItMatters: 'Encourages calm, steady work rather than alarmism.', period: 'Apostolic letters' },
  '1TI': { author: 'Paul (tradition)', date: 'c. AD 62–65', audience: 'Timothy in Ephesus', whyItMatters: 'A mentor’s advice to a young leader on character, simplicity, and caring for others.', period: 'Apostolic letters' },
  '2TI': { author: 'Paul (tradition)', date: 'c. AD 66–67', audience: 'Timothy', whyItMatters: 'Closing words of courage and faithfulness near the end of Paul’s life.', period: 'Apostolic letters' },
  TIT: { author: 'Paul (tradition)', date: 'c. AD 62–65', audience: 'Titus in Crete', whyItMatters: 'How healthy faith shows up in kindness, respect, and the common good.', period: 'Apostolic letters' },
  PHM: { author: 'Paul', date: 'c. AD 60–62', audience: 'Philemon', whyItMatters: 'A brief personal note challenging social hierarchies by asking for forgiveness and brotherhood.', period: 'Apostolic letters' },
  HEB: { author: 'Anonymous', date: 'c. AD 65–70', audience: 'Jewish believers', whyItMatters: 'Encourages perseverance in hard times and explains what faith means (chapter 11).', period: 'General letters' },
  JAS: { author: 'James (tradition)', date: 'c. AD 45–62', audience: 'Scattered communities', whyItMatters: 'Very practical wisdom: guarding words, listening more, helping those in need, and living consistently.', period: 'General letters' },
  '1PE': { author: 'Peter (tradition)', date: 'c. AD 62–65', audience: 'Believers in Asia Minor', whyItMatters: 'Responding with respect and hope when misunderstood or facing hardship.', period: 'General letters' },
  '2PE': { author: 'Peter (tradition)', date: 'c. AD 65–68', audience: 'Christian communities', whyItMatters: 'A call to grow in character, discern deception, and remember God’s patience.', period: 'General letters' },
  '1JN': { author: 'John (tradition)', date: 'c. AD 85–95', audience: 'Churches in Asia Minor', whyItMatters: 'A short, luminous letter centered on one truth: God is love, and love shows up in action.', period: 'General letters' },
  '2JN': { author: 'John (tradition)', date: 'c. AD 85–95', audience: 'A local church', whyItMatters: 'Walking together with both truth and genuine love.', period: 'General letters' },
  '3JN': { author: 'John (tradition)', date: 'c. AD 85–95', audience: 'Gaius', whyItMatters: 'Hospitality and generosity over the urge to seek status.', period: 'General letters' },
  JUD: { author: 'Jude (tradition)', date: 'c. AD 65–80', audience: 'Christian communities', whyItMatters: 'A short call to keep the message authentic and show mercy to those who doubt.', period: 'General letters' },
  REV: { author: 'John', date: 'c. AD 90–96', audience: 'Seven churches in Asia', whyItMatters: 'Symbolic visions written to comfort the suffering: evil does not win and all will be restored.', period: 'Future hope' },
};

const GENRE_EN: Record<string, string> = {
  Ley: 'Law',
  Historia: 'History',
  'Poesía y sabiduría': 'Poetry & wisdom',
  'Profetas mayores': 'Major prophets',
  'Profetas menores': 'Minor prophets',
  Evangelio: 'Gospel',
  Carta: 'Letter',
  Profecía: 'Prophecy',
};

export function getBookContext(book: BookMeta, lang: 'es' | 'en'): BookContextLocalized {
  if (lang === 'en' && BOOK_EN[book.id]) {
    return {
      ...BOOK_EN[book.id],
      genre: GENRE_EN[book.genre] || book.genre,
    };
  }
  return {
    genre: book.genre,
    author: book.author,
    date: book.date,
    audience: book.audience,
    whyItMatters: book.whyItMatters,
    period: book.period,
  };
}
