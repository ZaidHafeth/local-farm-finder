/** One product from a farmer's weekly text. */
export type Item = {
  name: string;
  qty?: string;
  price?: string;
  /** End of the last day the item is good. */
  freshUntil: Date;
  /** True when the text gave no date, so we assumed one week. */
  guessed: boolean;
};

// Letters, so word edges also work for Spanish accents (\b does not).
const L = 'a-záéíóúñü';
const word = (s: string) => new RegExp(`(?<![${L}])(?:${s})(?![${L}])`, 'i');

const WEEKDAYS: Record<string, number> = {
  sunday: 0, sun: 0, domingo: 0,
  monday: 1, mon: 1, lunes: 1,
  tuesday: 2, tue: 2, tues: 2, martes: 2,
  wednesday: 3, wed: 3, miércoles: 3, miercoles: 3,
  thursday: 4, thu: 4, thurs: 4, jueves: 4,
  friday: 5, fri: 5, viernes: 5,
  saturday: 6, sat: 6, sábado: 6, sabado: 6,
};
const REL_DAYS: Record<string, number> = { today: 0, hoy: 0, tomorrow: 1, mañana: 1 };

const PRICE = /\$\s*(\d+(?:\.\d{1,2})?)(?:\s*(?:\/|per\s+|por\s+)([a-záéíóúñ]+)|\s+(each|ea|cada)(?![a-z]))?/i;
const UNTIL = word(`(?:good\\s+|fresh\\s+)?(?:till|until|thru|through|hasta(?:\\s+el)?)\\s+([${L}]+)`);
const DURATION = word(`(?:(?:good|fresh|lasts?|for|dura|por)\\s+)*(\\d+)\\s*(days?|weeks?|wks?|d[ií]as?|semanas?)`);
const RELATIVE = word(`(?:(?:good|fresh|for)\\s+)*(today|hoy|tomorrow|mañana)`);
const QTY = word(
  `(\\d+(?:\\.\\d+)?)\\s*(dozen|doz|lbs?|pounds?|bunch(?:es)?|box(?:es)?|bags?|jars?|pints?|quarts?|heads?|gallons?|kg|docenas?|libras?|manojos?|cajas?|bolsas?|frascos?)`,
);

const endOfDay = (now: Date, addDays: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + addDays, 23, 59, 59, 999);

/** How many days from `now` the line says the item lasts, or null if it doesn't say. */
function readDays(line: string, now: Date): { days: number; match: string } | null {
  const until = line.match(UNTIL);
  if (until) {
    const name = until[1].toLowerCase();
    if (name in WEEKDAYS) return { days: (WEEKDAYS[name] - now.getDay() + 7) % 7, match: until[0] };
    if (name in REL_DAYS) return { days: REL_DAYS[name], match: until[0] };
  }
  const dur = line.match(DURATION);
  if (dur) return { days: Number(dur[1]) * (/^(w|s)/i.test(dur[2]) ? 7 : 1), match: dur[0] };
  const rel = line.match(RELATIVE);
  if (rel) return { days: REL_DAYS[rel[1].toLowerCase()], match: rel[0] };
  return null;
}

function parseLine(line: string, now: Date): Item | null {
  let rest = line;

  let price: string | undefined;
  const p = rest.match(PRICE);
  if (p) {
    price = `$${p[1]}` + (p[2] ? `/${p[2]}` : p[3] ? ` ${p[3]}` : '');
    rest = rest.replace(p[0], ' ');
  }

  const when = readDays(rest, now);
  if (when) rest = rest.replace(when.match, ' ');

  let qty: string | undefined;
  const q = rest.match(QTY);
  if (q) {
    qty = `${q[1]} ${q[2]}`;
    rest = rest.replace(q[0], ' ');
  }

  const name = rest.replace(/[,:;()]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[-–.\s]+|[-–.\s]+$/g, '');
  if (!name) return null;

  return {
    name: name[0].toUpperCase() + name.slice(1),
    qty,
    price,
    freshUntil: endOfDay(now, when ? when.days : 7),
    guessed: !when,
  };
}

/** Turns a farmer's weekly text (one item per line, or split with ";") into items. */
export function parseWeek(text: string, now = new Date()): Item[] {
  return text
    .normalize('NFC')
    .split(/[\n;]/)
    .map(line => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim())
    .filter(line => line && !line.endsWith(':'))
    .map(line => parseLine(line, now))
    .filter((item): item is Item => item !== null);
}

export const isFresh = (item: Item, at = new Date()) => at.getTime() <= item.freshUntil.getTime();
