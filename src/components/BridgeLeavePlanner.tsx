import React, { useMemo } from 'react';
import { Check, Plus, RotateCcw } from 'lucide-react';
import {
  enumerateDates,
  formatShortDateRange,
  getBeijingDateParts,
  HolidayItem,
  parseBeijingStartMs,
  SupportedYear,
} from '../data/holidays';

interface BridgeLeavePlannerProps {
  holidays: HolidayItem[];
  selectedYear: SupportedYear;
  selectedBridgeIds: string[];
  onToggleBridge: (holidayId: string) => void;
  onClearBridges: () => void;
  annualLeaveBudget: number;
  onUpdateBudget: (days: number) => void;
}

export const BridgeLeavePlanner: React.FC<BridgeLeavePlannerProps> = ({
  holidays,
  selectedYear,
  selectedBridgeIds,
  onToggleBridge,
  onClearBridges,
  annualLeaveBudget,
  onUpdateBudget,
}) => {
  const plannable = useMemo(
    () => holidays.filter((h) => h.year === selectedYear && h.bridgePlan !== null),
    [holidays, selectedYear]
  );

  const stats = useMemo(() => {
    let usedLeaveDays = 0;
    let totalConsecutiveDays = 0;
    let selectedCount = 0;

    for (const h of plannable) {
      if (h.bridgePlan && selectedBridgeIds.includes(h.id)) {
        usedLeaveDays += h.bridgePlan.leaveDays.length;
        totalConsecutiveDays += h.bridgePlan.totalConsecutiveDays;
        selectedCount += 1;
      }
    }
    return {
      usedLeaveDays,
      remainingBudget: annualLeaveBudget - usedLeaveDays,
      totalConsecutiveDays,
      selectedCount,
    };
  }, [plannable, selectedBridgeIds, annualLeaveBudget]);

  return (
    <section id="planner" className="scroll-mt-24 pt-16">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 lg:flex-row lg:items-end dark:border-zinc-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            {selectedYear} 拼假年假计算器
          </h2>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            勾选心仪的拼假方案，自动在下方全年日历标注「拼」字，并同步写入导出的 .ics 日历文件。
          </p>
        </div>

        {/* Budget Summary Strip */}
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">年假总额</span>
            <div className="inline-flex items-center border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#13161B]">
              {[5, 10, 15].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => onUpdateBudget(days)}
                  className={`font-mono-tabular px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    annualLeaveBudget === days
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {days}天
                </button>
              ))}
            </div>
          </div>

          <div className="font-mono-tabular flex items-center gap-4 text-xs">
            <span className="text-zinc-600 dark:text-zinc-300">
              已规划 <strong className="text-sm text-zinc-900 dark:text-zinc-100">{stats.usedLeaveDays}</strong> 天
            </span>
            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">/</span>
            <span
              className={
                stats.remainingBudget < 0
                  ? 'font-medium text-[#C82820] dark:text-[#F0524A]'
                  : 'text-[#0F766E] dark:text-[#2DD4BF]'
              }
            >
              {stats.remainingBudget < 0
                ? `超出预算 ${Math.abs(stats.remainingBudget)} 天`
                : `剩余年假 ${stats.remainingBudget} 天`}
            </span>
            {stats.selectedCount > 0 && (
              <>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <span className="text-zinc-700 dark:text-zinc-200">
                  共获 <strong className="text-sm text-[#C82820] dark:text-[#F0524A]">{stats.totalConsecutiveDays}</strong> 天连休
                </span>
                <button
                  type="button"
                  onClick={onClearBridges}
                  className="inline-flex items-center gap-1 text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>清空</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Grid of Bridge Strategies */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plannable.map((h) => {
          const plan = h.bridgePlan!;
          const isSelected = selectedBridgeIds.includes(h.id);
          const spanDates = enumerateDates(plan.startDate, plan.endDate);
          const holidaySet = new Set(enumerateDates(h.startDate, h.endDate));
          const leaveSet = new Set(plan.leaveDays);

          return (
            <div
              key={h.id}
              className={`flex flex-col justify-between border bg-white p-5 transition-colors dark:bg-[#13161B] ${
                isSelected
                  ? 'border-[#0F766E] dark:border-[#2DD4BF]'
                  : 'border-zinc-200/90 hover:border-zinc-400 dark:border-zinc-800/90 dark:hover:border-zinc-600'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                      {h.name} · 拼出 {plan.totalConsecutiveDays} 天长假
                    </h3>
                    <div className="font-mono-tabular mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span>请 {plan.leaveDays.length} 天年假</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        性价比 {plan.ratio.toFixed(1)}×
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleBridge(h.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-zinc-950'
                        : 'border border-zinc-200 text-zinc-700 hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-400'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>已加入</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>加入计划</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {plan.summary}
                </p>

                {/* Compact Day-by-Day Chain Strip */}
                <div className="mt-4">
                  <div className="font-mono-tabular mb-2 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
                    <span>{formatShortDateRange(plan.startDate, plan.endDate)}</span>
                    <span>休=法定 · 拼=年假 · 周=周末</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {spanDates.map((dk) => {
                      const dayNum = Number(dk.slice(8, 10));
                      const isHol = holidaySet.has(dk);
                      const isLeave = leaveSet.has(dk);
                      const wd = getBeijingDateParts(parseBeijingStartMs(dk)).weekday;
                      const isWknd = wd === 0 || wd === 6;

                      let cellStyle =
                        'bg-zinc-100 text-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-300';
                      let tag = isWknd ? '周' : '班';

                      if (isLeave) {
                        cellStyle =
                          'bg-[#0F766E]/12 text-[#0F766E] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]';
                        tag = '拼';
                      } else if (isHol) {
                        cellStyle =
                          'bg-[#C82820]/10 text-[#C82820] dark:bg-[#F0524A]/15 dark:text-[#F0524A]';
                        tag = '休';
                      }

                      return (
                        <div
                          key={dk}
                          title={`${dk} (${tag})`}
                          className={`font-mono-tabular flex h-10 w-8 flex-col items-center justify-center text-[11px] leading-tight ${cellStyle}`}
                        >
                          <span className="font-semibold">{dayNum}</span>
                          <span className="text-[9px] opacity-85">{tag}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
