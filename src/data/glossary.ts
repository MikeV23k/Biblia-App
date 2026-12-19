export interface GlossaryEntry {
  term: string;
  match: string[];
  meaning: string;
}

export const GLOSSARY_ES: GlossaryEntry[] = [
  { term: 'Gracia', match: ['gracia'], meaning: 'Un favor o regalo que Dios da por amor, sin que tengamos que ganarlo ni pagarlo.' },
  { term: 'Misericordia', match: ['misericordia', 'misericordias'], meaning: 'Compasión profunda que se convierte en ayuda concreta y decide perdonar en vez de castigar.' },
  { term: 'Propiciación', match: ['propiciacion', 'propiciación'], meaning: 'Término antiguo que describe aquello que restaura una relación rota y aparta la culpa, permitiendo la reconciliación.' },
  { term: 'Redención', match: ['redencion', 'redención', 'redimir', 'redimidos'], meaning: 'Pagar el precio para liberar a alguien que estaba atado o en esclavitud; simboliza rescate y nuevo comienzo.' },
  { term: 'Justificación', match: ['justificacion', 'justificación', 'justificado', 'justificados'], meaning: 'Ser declarado justo y aceptado delante de Dios, no por perfección propia sino por confianza en su gracia.' },
  { term: 'Arrepentimiento', match: ['arrepentimiento', 'arrepentios', 'arrepentíos'], meaning: 'No es solo sentir culpa: significa cambiar de mentalidad y dar media vuelta hacia una vida distinta.' },
  { term: 'Pacto', match: ['pacto'], meaning: 'Un compromiso serio y duradero entre Dios y las personas, más profundo que un simple contrato.' },
  { term: 'Evangelio', match: ['evangelio'], meaning: 'Literalmente «buena noticia»: el anuncio del amor de Dios y de la vida nueva que ofrece Jesús.' },
  { term: 'Bienaventurado', match: ['bienaventurado', 'bienaventurados'], meaning: 'Palabra antigua para decir «profundamente feliz o dichoso», más allá de las circunstancias.' },
  { term: 'Expiación', match: ['expiacion', 'expiación'], meaning: 'Cubrir o limpiar una falta para que la relación entre Dios y la persona vuelva a quedar en paz.' },
  { term: 'Santificación', match: ['santificacion', 'santificación', 'santo', 'santos'], meaning: 'Algo o alguien apartado con un propósito bueno; en la vida diaria significa crecer en integridad y amor.' },
  { term: 'Salmo', match: ['salmo'], meaning: 'Un poema o canción pensada para orarse y cantarse con honestidad, tanto en la alegría como en el dolor.' },
  { term: 'Mesías / Cristo', match: ['mesias', 'mesías', 'ungido'], meaning: '«El ungido»: el rey y libertador prometido por Dios. «Cristo» es su equivalente en griego.' },
  { term: 'Empero / Mas', match: ['empero'], meaning: 'Forma antigua en español (común en la RV 1909) que simplemente significa «pero» o «sin embargo».' },
  { term: 'He aquí', match: ['he aquí', 'he aqui'], meaning: 'Expresión clásica que equivale a «mira», «fíjate» o «presta atención a esto».' },
  { term: 'Menester', match: ['menester'], meaning: 'Palabra antigua para decir «necesario» o «indispensable».' },
  { term: 'Temor de Dios', match: ['temor de dios', 'temor de jehova', 'temor de jehová', 'temor del señor'], meaning: 'Más que miedo, expresa un respeto profundo y admiración por la grandeza y bondad de Dios.' },
  { term: 'Pecado', match: ['pecado', 'pecados'], meaning: 'En los idiomas originales significa «errar el blanco»: vivir fuera del amor y del bien para el que fuimos hechos.' },
  { term: 'Gloria', match: ['gloria'], meaning: 'El esplendor y belleza de quién es Dios reflejado en el mundo y en las personas.' },
  { term: 'Shalom / Paz', match: ['paz'], meaning: 'No es solo ausencia de problemas, sino bienestar completo: calma interior y relaciones sanas.' },
  { term: 'Parábola', match: ['parabola', 'parábola', 'parabolas', 'parábolas'], meaning: 'Una historia breve de la vida cotidiana que Jesús usaba para explicar una verdad espiritual profunda.' },
  { term: 'Fariseo', match: ['fariseo', 'fariseos'], meaning: 'Grupo religioso de la época de Jesús muy dedicado a cumplir la ley al detalle.' },
  { term: 'Salvación', match: ['salvacion', 'salvación'], meaning: 'Ser rescatado y restaurado: sanidad integral para la vida presente y esperanza eterna con Dios.' },
  { term: 'Vosotros', match: ['vosotros'], meaning: 'Pronombre clásico usado en la RV 1909 que equivale simplemente a «ustedes».' },
];

export const GLOSSARY_EN: GlossaryEntry[] = [
  { term: 'Grace', match: ['grace'], meaning: 'A gift or favor God gives freely out of love, not something we have to earn or repay.' },
  { term: 'Mercy', match: ['mercy', 'mercies'], meaning: 'Deep compassion that turns into practical help and chooses forgiveness over punishment.' },
  { term: 'Propitiation / Atonement', match: ['propitiation', 'atonement'], meaning: 'An older term describing what repairs a broken relationship and removes guilt so reconciliation is possible.' },
  { term: 'Redemption', match: ['redemption', 'redeem', 'redeemed'], meaning: 'Paying the price to set someone free from captivity; symbolizes rescue and a fresh start.' },
  { term: 'Justification', match: ['justification', 'justified', 'justify'], meaning: 'Being declared righteous and accepted before God—not by perfection, but by trust in his grace.' },
  { term: 'Repentance', match: ['repentance', 'repent'], meaning: 'More than feeling guilty: changing your mind and turning around toward a new way of living.' },
  { term: 'Covenant', match: ['covenant'], meaning: 'A serious, lasting commitment between God and people, deeper than an ordinary contract.' },
  { term: 'Gospel', match: ['gospel'], meaning: 'Literally “good news”: the announcement of God’s love and new life through Jesus.' },
  { term: 'Blessed', match: ['blessed'], meaning: 'Deeply happy, fortunate, and rooted in God—beyond temporary circumstances.' },
  { term: 'Sanctification / Holy', match: ['sanctification', 'sanctified', 'holy'], meaning: 'Set apart for a good purpose; in daily life it means growing in integrity and love.' },
  { term: 'Psalm', match: ['psalm', 'psalms'], meaning: 'A poem or song meant to be prayed honestly, both in joy and in grief.' },
  { term: 'Messiah / Christ', match: ['messiah', 'anointed', 'christ'], meaning: '“The anointed one”: the promised king and rescuer. “Christ” is the Greek equivalent.' },
  { term: 'Behold / Lo', match: ['behold'], meaning: 'An older English expression (common in KJV) that simply means “look” or “pay attention.”' },
  { term: 'Thee / Thou / Ye', match: ['thee', 'thou', 'thy', 'thine', 'ye'], meaning: 'Traditional KJV pronouns equivalent to “you” or “your” in everyday English.' },
  { term: 'Fear of the Lord', match: ['fear of the lord', 'fear of god'], meaning: 'Not terror, but deep awe, respect, and reverence for God’s goodness and greatness.' },
  { term: 'Sin', match: ['sin', 'sins'], meaning: 'Literally “missing the mark”: living outside the love and good we were made for.' },
  { term: 'Glory', match: ['glory'], meaning: 'The weight, splendor, and beauty of who God is reflected in the world.' },
  { term: 'Shalom / Peace', match: ['peace'], meaning: 'Not just absence of conflict, but wholeness: calm within and healthy relationships.' },
  { term: 'Parable', match: ['parable', 'parables'], meaning: 'A short everyday story Jesus used to illuminate a deeper spiritual truth.' },
  { term: 'Pharisee', match: ['pharisee', 'pharisees'], meaning: 'A religious group in Jesus’ day deeply focused on keeping every detail of the law.' },
  { term: 'Salvation', match: ['salvation'], meaning: 'Being rescued and restored—wholeness in the present and lasting hope with God.' },
];

export const GLOSSARY = GLOSSARY_ES;

export function getGlossary(lang: 'es' | 'en'): GlossaryEntry[] {
  return lang === 'en' ? GLOSSARY_EN : GLOSSARY_ES;
}

export function findGlossaryInText(text: string, lang: 'es' | 'en' = 'es'): GlossaryEntry[] {
  const lower = text.toLowerCase();
  const list = getGlossary(lang);
  const found: GlossaryEntry[] = [];
  for (const entry of list) {
    const matched = entry.match.some((m) => {
      const escaped = m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?<![\\p{L}])${escaped}(?![\\p{L}])`, 'iu').test(lower);
    });
    if (matched) found.push(entry);
  }
  return found;
}
