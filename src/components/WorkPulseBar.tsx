import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { computeWorkPulse, DayInfo, pad2 } from '../data/holidays';

export interface UserPreferences {
  offWorkTime: string; // "18:00"
  paydayDay: number; // 1-31
  annualLeaveBudget: number; // default 5
}

interface WorkPulseBarProps {
  prefs: UserPreferences;
  onUpdatePrefs: (next: UserPreferences) => void;
  statusMap: Map<string, DayInfo>;
}

function formatDurationClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (d > 0) {
    return `${d}天 ${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

export const WorkPulseBar: React.FC<WorkPulseBarProps> = ({
  prefs,
  onUpdatePrefs,
  statusMap,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pulse = computeWorkPulse(nowMs, prefs.offWorkTime, prefs.paydayDay, statusMap);

  return (
    <section
      aria-label="每日工作与休假脉搏"
      className="mt-6 border border-zinc-200/90 bg-white dark:border-zinc-800/90 dark:bg-[#13161B]"
    >
      <div className="grid grid-cols-1 divide-y divide-zinc-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-zinc-800/80">
        {/* KPI 1: 下班倒计时 */}
        <div className="p-5 sm:border-b sm:border-zinc-200/80 lg:border-b-0 dark:sm:border-zinc-800/80">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>下班倒计时</span>
            <span>{pulse.offWorkStatusLabel}</span>
          </div>
          <div className="font-mono-tabular mt-2.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {pulse.offWorkMsLeft !== null ? formatDurationClock(pulse.offWorkMsLeft) : '已进入自由时光'}
          </div>
        </div>

        {/* KPI 2: 下个休息日 */}
        <div className="p-5 sm:border-b sm:border-l sm:border-zinc-200/80 lg:border-b-0 lg:border-l-0 dark:sm:border-zinc-800/80">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>下个休息日</span>
            <span>{pulse.weekendStatusLabel}</span>
          </div>
          <div className="font-mono-tabular mt-2.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {pulse.weekendMsLeft !== null ? formatDurationClock(pulse.weekendMsLeft) : '休假 / 周末中'}
          </div>
        </div>

        {/* KPI 3: 发薪日倒计时 */}
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>发薪日</span>
            <span>每月 {prefs.paydayDay} 日 · {pulse.paydayDateLabel}</span>
          </div>
          <div className="font-mono-tabular mt-2.5 flex items-baseline gap-1.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {pulse.paydayDaysLeft === 0 ? (
              <span className="text-[#0F766E] dark:text-[#2DD4BF]">今日发薪</span>
            ) : (
              <>
                <span>{pulse.paydayDaysLeft}</span>
                <span className="text-sm font-normal text-zinc-500 dark:text-zinc-400">天</span>
              </>
            )}
          </div>
        </div>

        {/* KPI 4: 年度进度 + 偏好设置入口 */}
        <div className="flex flex-col justify-between p-5 sm:border-l sm:border-zinc-200/80 lg:border-l-0 dark:sm:border-zinc-800/80">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{pulse.currentBeijingYear} 年进度</span>
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1 text-zinc-600 transition-colors hover:text-[#C82820] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82820] dark:text-zinc-400 dark:hover:text-[#F0524A] whitespace-nowrap shrink-0 cursor-pointer"
              aria-expanded={editing}
            >
              {editing ? <X className="h-3.5 w-3.5" /> : <SlidersHorizontal className="h-3.5 w-3.5" />}
              <span>{editing ? '收起设置' : '自定义时间'}</span>
            </button>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-3">
            <span className="font-mono-tabular text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {pulse.yearProgressPercent.toFixed(2)}%
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              今年余假 {pulse.remainingHolidayDaysThisYear} 天
            </span>
          </div>
        </div>
      </div>

      {/* Inline Preferences Drawer (no popup modal clutter) */}
      {editing && (
        <div className="border-t border-zinc-200/80 bg-zinc-50/70 px-5 py-4 dark:border-zinc-800/80 dark:bg-[#0F1216]">
          <div className="flex flex-wrap items-end gap-6">
            <label className="flex flex-col gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <span>每日下班时间</span>
              <input
                type="time"
                value={prefs.offWorkTime}
                onChange={(e) =>
                  onUpdatePrefs({ ...prefs, offWorkTime: e.target.value || '18:00' })
                }
                className="font-mono-tabular h-10 border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-[#C82820] focus:outline-none dark:border-zinc-700 dark:bg-[#13161B] dark:text-zinc-100"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <span>每月发薪日（1–31日）</span>
              <input
                type="number"
                min={1}
                max={31}
                value={prefs.paydayDay}
                onChange={(e) => {
                  const v = Math.min(31, Math.max(1, Number(e.target.value) || 1));
                  onUpdatePrefs({ ...prefs, paydayDay: v });
                }}
                className="font-mono-tabular h-10 w-28 border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-[#C82820] focus:outline-none dark:border-zinc-700 dark:bg-[#13161B] dark:text-zinc-100"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <span>可用年假天数</span>
              <input
                type="number"
                min={0}
                max={30}
                value={prefs.annualLeaveBudget}
                onChange={(e) => {
                  const v = Math.min(30, Math.max(0, Number(e.target.value) || 0));
                  onUpdatePrefs({ ...prefs, annualLeaveBudget: v });
                }}
                className="font-mono-tabular h-10 w-28 border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-[#C82820] focus:outline-none dark:border-zinc-700 dark:bg-[#13161B] dark:text-zinc-100"
              />
            </label>

            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>快捷下班时间：</span>
              {['17:30', '18:00', '18:30', '19:00'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdatePrefs({ ...prefs, offWorkTime: t })}
                  className={`font-mono-tabular px-2.5 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    prefs.offWorkTime === t
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:bg-[#13161B] dark:text-zinc-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
