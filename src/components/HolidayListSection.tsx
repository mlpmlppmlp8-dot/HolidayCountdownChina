import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Search } from 'lucide-react';
import {
  formatShortDate,
  formatShortDateRange,
  getHolidayStatus,
  HolidayItem,
  SUPPORTED_YEARS,
  SupportedYear,
} from '../data/holidays';

type FilterMode = 'all' | 'upcoming' | 'no-makeup' | 'has-makeup';

interface HolidayListSectionProps {
  holidays: HolidayItem[];
  selectedYear: SupportedYear;
  onSelectYear: (year: SupportedYear) => void;
  activeHolidayId: string;
  onFocusHoliday: (holiday: HolidayItem) => void;
  nowMs: number;
}

export const HolidayListSection: React.FC<HolidayListSectionProps> = ({
  holidays,
  selectedYear,
  onSelectYear,
  activeHolidayId,
  onFocusHoliday,
  nowMs,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');

  const yearHolidays = useMemo(
    () => holidays.filter((h) => h.year === selectedYear),
    [holidays, selectedYear]
  );

  const summaryStats = useMemo(() => {
    const totalHolidayDays = yearHolidays.reduce((acc, h) => acc + h.totalDays, 0);
    const totalStatutoryDays = yearHolidays.reduce((acc, h) => acc + h.statutoryDays, 0);
    const totalMakeupDays = yearHolidays.reduce((acc, h) => acc + h.makeupWorkdays.length, 0);
    const isOfficial = yearHolidays.every((h) => h.official);
    return { totalHolidayDays, totalStatutoryDays, totalMakeupDays, isOfficial };
  }, [yearHolidays]);

  const filteredHolidays = useMemo(() => {
    const q = query.trim().toLowerCase();
    return yearHolidays.filter((h) => {
      const st = getHolidayStatus(h, nowMs);
      if (filter === 'upcoming' && st.status === 'passed') return false;
      if (filter === 'no-makeup' && h.makeupWorkdays.length > 0) return false;
      if (filter === 'has-makeup' && h.makeupWorkdays.length === 0) return false;
      if (q) {
        const hay = `${h.name} ${h.enName} ${h.lunarHint} ${h.startDate} ${h.endDate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [yearHolidays, filter, query, nowMs]);

  return (
    <section id="schedule" className="scroll-mt-24 pt-14">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 md:flex-row md:items-end dark:border-zinc-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            {selectedYear} 法定节假日全览
          </h2>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            <span>{summaryStats.isOfficial ? '国务院办公厅正式通知' : '按法定新规与农历推演'}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="tabular-nums-strict">连休总计 {summaryStats.totalHolidayDays} 天</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="tabular-nums-strict">法定 {summaryStats.totalStatutoryDays} 天</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="tabular-nums-strict">调休补班 {summaryStats.totalMakeupDays} 天</span>
          </p>
        </div>

        {/* Interactive Year Segmented Tabs */}
        <div
          className="inline-flex items-center border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#13161B]"
          role="tablist"
          aria-label="选择年份"
        >
          {SUPPORTED_YEARS.map((yr) => {
            const active = yr === selectedYear;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectYear(yr)}
                className={`font-mono-tabular px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {yr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex flex-wrap items-center gap-1 border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#13161B]">
          {(
            [
              ['all', '全部节日'],
              ['upcoming', '尚未结束'],
              ['no-makeup', '免调休'],
              ['has-makeup', '含调休补班'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === key
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索节日名称或月份…"
            aria-label="搜索节日"
            className="h-10 w-full border border-zinc-200 bg-white pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#C82820] focus:outline-none sm:w-64 dark:border-zinc-800 dark:bg-[#13161B] dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </label>
      </div>

      {/* Clean Architectural Table / List */}
      <div className="mt-5 overflow-x-auto border border-zinc-200/90 bg-white dark:border-zinc-800/90 dark:bg-[#13161B]">
        {filteredHolidays.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              当前筛选条件下没有匹配的节假日
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              可以切换年份或重置筛选条件查看全部法定放假安排。
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setQuery('');
              }}
              className="mt-4 bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              重置筛选
            </button>
          </div>
        ) : (
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="py-3.5 pr-4 pl-5 font-medium">节假日</th>
                <th className="px-4 py-3.5 font-medium">放假日期</th>
                <th className="px-4 py-3.5 text-right font-medium">连休天数</th>
                <th className="px-4 py-3.5 font-medium">调休补班</th>
                <th className="px-4 py-3.5 text-right font-medium">倒计时状态</th>
                <th className="py-3.5 pr-5 pl-4 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800/70">
              {filteredHolidays.map((h) => {
                const st = getHolidayStatus(h, nowMs);
                const isPinned = h.id === activeHolidayId;
                const isPassed = st.status === 'passed';

                return (
                  <tr
                    key={h.id}
                    onClick={() => onFocusHoliday(h)}
                    className={`group transition-colors cursor-pointer ${
                      isPinned
                        ? 'bg-[#C82820]/[0.04] dark:bg-[#F0524A]/[0.08]'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                    }`}
                  >
                    <td className="py-4 pr-4 pl-5">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`font-semibold ${
                            isPassed
                              ? 'text-zinc-400 dark:text-zinc-500'
                              : 'text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {h.name}
                        </span>
                        <span className="text-xs text-zinc-400 dark:text-zinc-500">
                          {h.enName}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {h.lunarHint}
                      </div>
                    </td>

                    <td className="font-mono-tabular px-4 py-4 text-zinc-800 dark:text-zinc-200">
                      <div>{formatShortDateRange(h.startDate, h.endDate)}</div>
                      <div className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
                        {h.startDate} ~ {h.endDate}
                      </div>
                    </td>

                    <td className="font-mono-tabular px-4 py-4 text-right">
                      <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        {h.totalDays}
                      </span>
                      <span className="ml-1 text-xs text-zinc-500 dark:text-zinc-400">天</span>
                      <div className="text-xs text-zinc-400 dark:text-zinc-500">
                        法定 {h.statutoryDays} 天
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {h.makeupWorkdays.length === 0 ? (
                        <span className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                          免调休补班
                        </span>
                      ) : (
                        <div className="space-y-0.5">
                          <div className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                            需补班 {h.makeupWorkdays.length} 天
                          </div>
                          <div className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400">
                            {h.makeupWorkdays.map(formatShortDate).join('、')}
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="font-mono-tabular px-4 py-4 text-right">
                      {st.status === 'ongoing' && (
                        <span className="font-semibold text-[#C82820] dark:text-[#F0524A]">
                          正在放假中
                        </span>
                      )}
                      {st.status === 'upcoming' && (
                        <div>
                          <span className="text-lg font-bold text-[#C82820] dark:text-[#F0524A]">
                            {st.daysUntil}
                          </span>
                          <span className="ml-1 text-xs text-zinc-500 dark:text-zinc-400">
                            天后
                          </span>
                        </div>
                      )}
                      {st.status === 'passed' && (
                        <span className="text-xs text-zinc-400 dark:text-zinc-500">
                          已过 {Math.abs(st.daysUntil)} 天
                        </span>
                      )}
                    </td>

                    <td className="py-4 pr-5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFocusHoliday(h);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isPinned
                            ? 'bg-[#C82820] text-white dark:bg-[#F0524A] dark:text-zinc-950'
                            : 'border border-zinc-200 text-zinc-700 hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-400 dark:hover:text-white'
                        }`}
                      >
                        {isPinned ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>已锁定</span>
                          </>
                        ) : (
                          <>
                            <span>倒计时</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
