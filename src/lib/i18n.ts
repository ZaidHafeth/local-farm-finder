import type { PayMethod } from './api';
import type { Item } from './parse-week';
import { dayNumber } from './time-zone';

export type Lang = 'en' | 'es';

export const strings = {
  en: {
    tabWeek: 'This week',
    tabPost: 'Post',
    tabAlerts: 'Alerts',
    weekTitle: 'Fresh this week',
    weekNote: 'Sample farms around Gastonia, for this demo.',
    loading: 'Loading the farm lists…',
    loadError: "Can't reach the farm lists. Check your connection.",
    retry: 'Try again',
    follow: 'Follow',
    following: 'Following',
    nothingFresh: 'Nothing fresh right now. Check back on Monday.',
    pay: 'Pay the farmer directly:',
    payWith: (method: string, farm: string) => `Pay ${farm} with ${method}`,
    payMethod: { venmo: 'Venmo', cashapp: 'Cash App', zelle: 'Zelle', cash: 'cash at pickup' } satisfies Record<PayMethod, string>,
    feedNote: 'Apps and AI assistants can read these lists too:',
    feedLink: 'open feed (JSON)',
    lastDay: 'Last day today',
    tomorrow: 'Good till tomorrow',
    goodTill: (d: string) => `Good till ${d}`,
    guessed: 'about a week',
    postTitle: "Post this week's list",
    postHint: 'Write it like a text message: one item per line, and how long it stays fresh.',
    yourFarm: 'Your farm',
    farmCode: 'Farm code',
    codeHint: 'For the sample farms, the code is "demo".',
    placeholder: 'Eggs 20 dozen $6/dozen good 2 weeks\nPumpkins $5 each till Saturday',
    read: 'Read my list',
    publish: 'Publish',
    published: 'Published. People who follow your farm got an alert.',
    wrongCode: 'That farm code is not right.',
    postError: "Couldn't publish. Check your connection and try again.",
    noItems: 'No items found. Put each item on its own line.',
    remind: 'Remind me every Monday at 7 am',
    notificationsOff: 'Notifications are off. Turn them on in your phone settings.',
    alertsTitle: 'Alerts',
    noAlerts: 'No alerts yet. Follow a farm to hear when it posts.',
    posted: (farm: string, n: number) => `${farm} posted ${n} item${n === 1 ? '' : 's'} for this week`,
    remindTitle: 'Time to post your list',
    remindBody: "Send this week's items in one message.",
  },
  es: {
    tabWeek: 'Esta semana',
    tabPost: 'Publicar',
    tabAlerts: 'Avisos',
    weekTitle: 'Fresco esta semana',
    weekNote: 'Granjas de ejemplo cerca de Gastonia, para esta demo.',
    loading: 'Cargando las listas de las granjas…',
    loadError: 'No se pueden cargar las listas. Revisa tu conexión.',
    retry: 'Reintentar',
    follow: 'Seguir',
    following: 'Siguiendo',
    nothingFresh: 'No hay nada fresco ahora. Vuelve el lunes.',
    pay: 'Paga directo a la granja:',
    payWith: (method: string, farm: string) => `Pagar a ${farm} con ${method}`,
    payMethod: { venmo: 'Venmo', cashapp: 'Cash App', zelle: 'Zelle', cash: 'efectivo al recoger' } satisfies Record<PayMethod, string>,
    feedNote: 'Apps y asistentes de IA también pueden leer estas listas:',
    feedLink: 'lista abierta (JSON)',
    lastDay: 'Último día hoy',
    tomorrow: 'Bueno hasta mañana',
    goodTill: (d: string) => `Bueno hasta el ${d}`,
    guessed: 'más o menos una semana',
    postTitle: 'Publica tu lista de esta semana',
    postHint: 'Escríbela como un mensaje de texto: un producto por línea, y cuánto dura fresco.',
    yourFarm: 'Tu granja',
    farmCode: 'Código de la granja',
    codeHint: 'Para las granjas de ejemplo, el código es "demo".',
    placeholder: 'Huevos 20 docenas $6/docena 2 semanas\nCalabazas $5 cada hasta el sábado',
    read: 'Leer mi lista',
    publish: 'Publicar',
    published: 'Publicado. Quienes siguen tu granja recibieron un aviso.',
    wrongCode: 'Ese código no es correcto.',
    postError: 'No se pudo publicar. Revisa tu conexión e inténtalo de nuevo.',
    noItems: 'No encontramos productos. Pon cada producto en su propia línea.',
    remind: 'Recuérdame cada lunes a las 7 am',
    notificationsOff: 'Los avisos están apagados. Actívalos en la configuración del teléfono.',
    alertsTitle: 'Avisos',
    noAlerts: 'Todavía no hay avisos. Sigue una granja para saber cuándo publica.',
    posted: (farm: string, n: number) => `${farm} publicó ${n} producto${n === 1 ? '' : 's'} para esta semana`,
    remindTitle: 'Hora de publicar tu lista',
    remindBody: 'Manda los productos de esta semana en un solo mensaje.',
  },
} satisfies Record<Lang, unknown>;

export const locale = (lang: Lang) => (lang === 'es' ? 'es-US' : 'en-US');

/** "Last day today", "Good till Saturday", "Good till Nov 4 (about a week)", on the farm's calendar. */
export function freshLabel(item: Item, now: Date, lang: Lang, timeZone?: string) {
  const t = strings[lang];
  const days = dayNumber(item.freshUntil, timeZone) - dayNumber(now, timeZone);
  if (days <= 0) return t.lastDay;
  if (days === 1) return t.tomorrow;
  const date = item.freshUntil.toLocaleDateString(
    locale(lang),
    days < 7 ? { weekday: 'long', timeZone } : { month: 'short', day: 'numeric', timeZone },
  );
  return t.goodTill(date) + (item.guessed ? ` (${t.guessed})` : '');
}
