// A farm's calendar can differ from the viewer's (and the server's), so dates are read in the farm's time zone.

function parts(at: Date, timeZone: string | undefined, withTime: boolean) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    ...(withTime && { hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' as const }),
  });
  const p = Object.fromEntries(fmt.formatToParts(at).map(x => [x.type, Number(x.value)]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour ?? 0, p.minute ?? 0, p.second ?? 0);
}

/** Days since 1970 on the calendar of `timeZone` (this device's when left out). */
export const dayNumber = (at: Date, timeZone?: string) => parts(at, timeZone, false) / 86_400_000;

/** Like `Date#getTimezoneOffset()`, but for any time zone: minutes behind UTC at that moment. */
export const offsetMinutes = (timeZone: string, at: Date) =>
  Math.round((Math.floor(at.getTime() / 1000) * 1000 - parts(at, timeZone, true)) / 60_000);
