// Kutipan untuk kartu "Quote of the day" di halaman Health

export interface Quote {
  text: string;
  author: string;
}

export const QUOTES: Quote[] = [
  { text: "Take care of your body, it's the only place you have to live", author: 'Jim Rohn' },
  { text: 'Let food be thy medicine and medicine be thy food', author: 'Hippocrates' },
  { text: 'The greatest wealth is health', author: 'Virgil' },
  { text: 'A healthy outside starts from the inside', author: 'Robert Urich' },
  { text: 'Water is the driving force of all nature', author: 'Leonardo da Vinci' },
  { text: 'Health is not about the weight you lose, but about the life you gain', author: 'Josh Axe' },
  { text: 'An apple a day keeps the doctor away', author: 'Welsh proverb' },
];

// Kutipan berganti setiap hari (sama untuk seharian penuh)
export function getQuoteOfTheDay(date = new Date()): Quote {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86_400_000);
  return QUOTES[dayOfYear % QUOTES.length];
}
