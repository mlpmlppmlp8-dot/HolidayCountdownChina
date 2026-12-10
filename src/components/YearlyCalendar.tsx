import React, { useEffect, useMemo, useState } from 'react';
import {
  DayInfo,
  getBeijingDateParts,
  getDayInfo,
  getWeekdayCn,
  HolidayItem,
  pad2,
  parseBeijingStartMs,
  SupportedYear,
} from '../data/holidays';

interface YearlyCalendarProps {
  year: SupportedYear;
  statusMap: Map<string, DayInfo>;
  todayKey: string;
  onFocusHoliday: (holiday: HolidayItem) => void;
}

const WEEK_HEADERS = ['一', '二', '三', '四', '五', '六', '日'] as const;

interface CalendarCell {
  dateKey: string;
  day: number;
  info: DayInfo;
  isToday: boolean;
}

function buildMonthGrid(
  year: number,
  month: number, // 1–12
  statusMap: Map<string, DayInfo>,
  todayKey: string
): (CalendarCell | null)[] {
  const firstDayMs = parseBeijingStartMs(`${year}-${pad2(month)}-01`);
  const firstWeekday = getBeijingDateParts(firstDayMs).weekday; // 0 Sun .. 6 Sat
  // Convert to Monday-first offset (Mon=0 ... Sun=6)
  const leadingEmpty = firstWeekday === 0 ? 6 : firstWeekday - 1;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const cells: (CalendarCell | null)[] = [];
  for (let i = 0; i < leadingEmpty; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${year}-${pad2(month)}-${pad2(d)}`;
    cells.push({
      dateKey,
      day: d,
      info: getDayInfo(dateKey, statusMap),
      isToday: dateKey === todayKey,
    });
  }
  return cells;
}

export const YearlyCalendar: React.FC<YearlyCalendarProps> = ({
  year,
  statusMap,
  todayKey,
  onFocusHoliday,
}) => {
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    todayKey.startsWith(`${year}-`) ? todayKey : `${year}-01-01`
  );
  const [onlyHighlightMonths, setOnlyHighlightMonths] = useState(false);

  useEffect(() => {
    setSelectedDateKey((prev) =>
      prev.startsWith(`${year}-`)
        ? prev
        : todayKey.startsWith(`${year}-`)
          ? todayKey
          : `${year}-01-01`
    );
  }, [year, todayKey]);

  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const cells = buildMonthGrid(year, m, statusMap, todayKey);
      const hasSpecial = cells.some(
        (c) => c && (c.info.type === 'holiday' || c.info.type === 'makeup' || c.info.type === 'bridge')
      );
      return { month: m, cells, hasSpecial };
    });
  }, [year, statusMap, todayKey]);

  const visibleMonths = useMemo(
    () => (onlyHighlightMonths ? months.filter((m) => m.hasSpecial) : months),
    [months, onlyHighlightMonths]
  );

  const inspectedInfo = useMemo(
    () => getDayInfo(selectedDateKey, statusMap),
    [selectedDateKey, statusMap]
  );
  const inspectedWeekday = useMemo(
    () => getWeekdayCn(getBeijingDateParts(parseBeijingStartMs(selectedDateKey)).weekday),
    [selectedDateKey]
  );

  return (
    <section id="calendar" className="scroll-mt-24 pt-16">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 md:flex-row md:items-end dark:border-zinc-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            {year} 全年放假与调休日历
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <strong className="font-semibold text-[#C82820] dark:text-[#F0524A]">休</strong>
              <span>法定节假日</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <strong className="font-semibold text-[#B45309] dark:text-[#FBBF24]">班</strong>
              <span>调休补班日</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <strong className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">拼</strong>
              <span>已选拼假年假</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <strong className="font-semibold text-zinc-900 underline decoration-[#C82820] underline-offset-2 dark:text-zinc-100">今</strong>
              <span>今日（北京时间）</span>
            </span>
          </div>
        </div>

        <div className="inline-flex items-center border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#13161B]">
          <button
            type="button"
            onClick={() => setOnlyHighlightMonths(false)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              !onlyHighlightMonths
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
            }`}
          >
            全年 12 月
          </button>
          <button
            type="button"
            onClick={() => setOnlyHighlightMonths(true)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyHighlightMonths
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
            }`}
          >
            仅看含假月份
          </button>
        </div>
      </div>

      {/* Selected Date Inspector Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-zinc-200/90 bg-white px-5 py-3.5 text-sm dark:border-zinc-800/90 dark:bg-[#13161B]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono-tabular font-semibold text-zinc-900 dark:text-zinc-100">
            {selectedDateKey}
          </span>
          <span className="text-zinc-400" aria-hidden="true">·</span>
          <span className="text-zinc-600 dark:text-zinc-300">{inspectedWeekday}</span>
          <span className="text-zinc-400" aria-hidden="true">·</span>
          <span
            className={`font-medium ${
              inspectedInfo.type === 'holiday'
                ? 'text-[#C82820] dark:text-[#F0524A]'
                : inspectedInfo.type === 'makeup'
                  ? 'text-[#B45309] dark:text-[#FBBF24]'
                  : inspectedInfo.type === 'bridge'
                    ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'text-zinc-600 dark:text-zinc-300'
            }`}
          >
            {inspectedInfo.type === 'holiday' && `法定节假日 · ${inspectedInfo.label}`}
            {inspectedInfo.type === 'makeup' && inspectedInfo.label}
            {inspectedInfo.type === 'bridge' && inspectedInfo.label}
            {inspectedInfo.type === 'weekend' && '常规周末休息'}
            {inspectedInfo.type === 'workday' && '常规工作日'}
          </span>
        </div>

        {inspectedInfo.holiday && (
          <button
            type="button"
            onClick={() => {
              onFocusHoliday(inspectedInfo.holiday!);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xs font-medium text-[#C82820] underline-offset-4 hover:underline dark:text-[#F0524A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            查看「{inspectedInfo.holiday.name}」倒计时 →
          </button>
        )}
      </div>

      {/* 12-Month Matrix Grid */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleMonths.map(({ month, cells }) => (
          <div
            key={month}
            className="border border-zinc-200/90 bg-white p-4 dark:border-zinc-800/90 dark:bg-[#13161B]"
          >
            <div className="mb-3 flex items-baseline justify-between border-b border-zinc-100 pb-2 dark:border-zinc-800/80">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {month} 月
              </h3>
              <span className="font-mono-tabular text-[11px] text-zinc-400 dark:text-zinc-500">
                {year}.{pad2(month)}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center">
              {WEEK_HEADERS.map((wh, idx) => (
                <div
                  key={wh}
                  className={`pb-1 text-[11px] font-medium ${
                    idx >= 5
                      ? 'text-zinc-400 dark:text-zinc-500'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {wh}
                </div>
              ))}

              {cells.map((cell, i) => {
                if (!cell) {
                  return <div key={`empty-${i}`} className="h-10" />;
                }

                const isSelected = cell.dateKey === selectedDateKey;
                const { type } = cell.info;

                let bgClass = 'hover:bg-zinc-100 dark:hover:bg-zinc-800/60';
                let numClass =
                  type === 'weekend'
                    ? 'text-zinc-400 dark:text-zinc-500'
                    : 'text-zinc-800 dark:text-zinc-200';
                let marker = '';
                let markerClass = '';

                if (type === 'holiday') {
                  bgClass = 'bg-[#C82820]/10 hover:bg-[#C82820]/18 dark:bg-[#F0524A]/15 dark:hover:bg-[#F0524A]/25';
                  numClass = 'font-semibold text-[#C82820] dark:text-[#F0524A]';
                  marker = '休';
                  markerClass = 'text-[#C82820] dark:text-[#F0524A]';
                } else if (type === 'makeup') {
                  bgClass = 'bg-[#B45309]/10 hover:bg-[#B45309]/18 dark:bg-[#FBBF24]/15 dark:hover:bg-[#FBBF24]/25';
                  numClass = 'font-semibold text-[#B45309] dark:text-[#FBBF24]';
                  marker = '班';
                  markerClass = 'text-[#B45309] dark:text-[#FBBF24]';
                } else if (type === 'bridge') {
                  bgClass = 'bg-[#0F766E]/12 hover:bg-[#0F766E]/20 dark:bg-[#2DD4BF]/15 dark:hover:bg-[#2DD4BF]/25';
                  numClass = 'font-semibold text-[#0F766E] dark:text-[#2DD4BF]';
                  marker = '拼';
                  markerClass = 'text-[#0F766E] dark:text-[#2DD4BF]';
                }

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setSelectedDateKey(cell.dateKey)}
                    className={`font-mono-tabular relative flex h-10 flex-col items-center justify-center transition-colors cursor-pointer ${bgClass} ${
                      isSelected
                        ? 'ring-1 ring-inset ring-zinc-900 dark:ring-zinc-100'
                        : ''
                    } ${
                      cell.isToday
                        ? 'outline-1 -outline-offset-1 outline-[#C82820] dark:outline-[#F0524A]'
                        : ''
                    }`}
                  >
                    <span className={`text-xs leading-none ${numClass}`}>{cell.day}</span>
                    <span className={`mt-0.5 text-[9px] leading-none ${markerClass}`}>
                      {cell.isToday ? '今' : marker || '\u00A0'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
