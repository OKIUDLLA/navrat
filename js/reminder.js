// Opakovaná připomínka jako soubor do kalendáře. Bez serveru aplikace na iPhonu upozornění poslat neumí.
import { toDate, toIso, DAY } from './safety.js';

export const WEEKDAYS = [['MO', 'pondělí'], ['TU', 'úterý'], ['WE', 'středa'], ['TH', 'čtvrtek'], ['FR', 'pátek'], ['SA', 'sobota'], ['SU', 'neděle']];
const ORDER = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

/** Místní čas bez časového pásma, aby připomínka platila i po změně času. První termín je nejbližší vybraný den od zítřka. */
export function ics(days, time, todayIso) {
  const chosen = WEEKDAYS.map(([d]) => d).filter((d) => days.includes(d));
  if (!chosen.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  let first = new Date(toDate(todayIso).getTime() + DAY);
  while (!chosen.includes(ORDER[first.getDay()])) first = new Date(first.getTime() + DAY);
  const day = toIso(first).replace(/-/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Navrat//CS', 'BEGIN:VEVENT', `UID:navrat-${chosen.join('').toLowerCase()}-${time.replace(':', '')}`,
    `DTSTAMP:${todayIso.replace(/-/g, '')}T000000Z`, `DTSTART:${day}T${time.replace(':', '')}00`, 'DURATION:PT20M', `RRULE:FREQ=WEEKLY;BYDAY=${chosen.join(',')}`,
    'SUMMARY:Chvilka pro sebe', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Chvilka pro sebe', 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
