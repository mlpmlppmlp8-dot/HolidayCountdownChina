import { HolidayItem, parseBeijingStartMs, getBeijingDateParts, pad2 } from '../data/holidays';

function toICSDate(dateStr: string): string {
  return dateStr.replace(/-/g, '');
}

function addOneDay(dateStr: string): string {
  const nextMs = parseBeijingStartMs(dateStr) + 24 * 60 * 60 * 1000;
  return getBeijingDateParts(nextMs).dateKey;
}

function escapeICSText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/**
 * Generates a standard RFC 5545 .ics calendar file containing statutory holidays,
 * makeup workday alerts, and any user-selected annual leave bridge days.
 */
export function generateHolidaysICS(
  year: number,
  holidays: HolidayItem[],
  selectedBridgeIds: string[]
): string {
  const now = new Date();
  const dtStamp =
    `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}` +
    `T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jiake Holiday Countdown//CN Statutory Holidays//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${year} 中国法定节假日与调休`,
    'X-WR-TIMEZONE:Asia/Shanghai',
  ];

  const yearHolidays = holidays.filter((h) => h.year === year);

  for (const h of yearHolidays) {
    // Holiday span event (all-day, exclusive DTEND)
    lines.push(
      'BEGIN:VEVENT',
      `UID:${h.id}-holiday@jiake.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;VALUE=DATE:${toICSDate(h.startDate)}`,
      `DTEND;VALUE=DATE:${toICSDate(addOneDay(h.endDate))}`,
      `SUMMARY:${escapeICSText(`休 · ${h.name}假期（共${h.totalDays}天）`)}`,
      `DESCRIPTION:${escapeICSText(`${h.lunarHint} | ${h.sourceNote}`)}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT'
    );

    // Makeup workday events
    for (const workDate of h.makeupWorkdays) {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${h.id}-makeup-${workDate}@jiake.local`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;VALUE=DATE:${toICSDate(workDate)}`,
        `DTEND;VALUE=DATE:${toICSDate(addOneDay(workDate))}`,
        `SUMMARY:${escapeICSText(`班 · ${h.shortName}调休补班`)}`,
        `DESCRIPTION:${escapeICSText(`注意设置闹钟：${h.name}调休补班工作日`)}`,
        'TRANSP:OPAQUE',
        'END:VEVENT'
      );
    }

    // Optional selected bridge leave days
    if (h.bridgePlan && selectedBridgeIds.includes(h.id)) {
      for (const leaveDate of h.bridgePlan.leaveDays) {
        lines.push(
          'BEGIN:VEVENT',
          `UID:${h.id}-bridge-${leaveDate}@jiake.local`,
          `DTSTAMP:${dtStamp}`,
          `DTSTART;VALUE=DATE:${toICSDate(leaveDate)}`,
          `DTEND;VALUE=DATE:${toICSDate(addOneDay(leaveDate))}`,
          `SUMMARY:${escapeICSText(`拼 · ${h.shortName}拼假年假`)}`,
          `DESCRIPTION:${escapeICSText(h.bridgePlan.summary)}`,
          'TRANSP:TRANSPARENT',
          'END:VEVENT'
        );
      }
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadHolidaysICS(
  year: number,
  holidays: HolidayItem[],
  selectedBridgeIds: string[]
): void {
  const content = generateHolidaysICS(year, holidays, selectedBridgeIds);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `china-holidays-${year}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
