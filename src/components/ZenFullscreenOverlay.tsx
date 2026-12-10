import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Sun, X } from 'lucide-react';
import {
  formatShortDateRange,
  getHolidayStatus,
  HolidayItem,
} from '../data/holidays';
import { OdometerClock } from './OdometerClock';

const LIGHT_BACKDROP = '/src/assets/images/ink_horizon_backdrop_1796881396978.jpg';
const DARK_BACKDROP = '/src/assets/images/night_horizon_backdrop_1796881398065.jpg';

interface ZenFullscreenOverlayProps {
  holiday: HolidayItem;
  theme: 'light' | 'dark';
  showCentiseconds: boolean;
  onToggleTheme: () => void;
  onPrevHoliday: () => void;
  onNextHoliday: () => void;
  onClose: () => void;
  onReachZero: () => void;
}

export const ZenFullscreenOverlay: React.FC<ZenFullscreenOverlayProps> = ({
  holiday,
  theme,
  showCentiseconds,
  onToggleTheme,
  onPrevHoliday,
  onNextHoliday,
  onClose,
  onReachZero,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        onClose();
      }
      if (e.key === 'ArrowLeft') onPrevHoliday();
      if (e.key === 'ArrowRight') onNextHoliday();
      if (e.key === 't' || e.key === 'T') onToggleTheme();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onPrevHoliday, onNextHoliday, onToggleTheme]);

  const status = getHolidayStatus(holiday, Date.now());
  const backdropUrl = theme === 'dark' ? DARK_BACKDROP : LIGHT_BACKDROP;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="沉浸全屏倒计时"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#F7F7F5] text-zinc-900 dark:bg-[#0B0D10] dark:text-zinc-100"
    >
      {/* Subtle architectural horizon artwork backdrop */}
      {!imgError && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={backdropUrl}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full scale-[1.12] object-cover object-bottom opacity-60 dark:opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F7F7F5]/90 via-[#F7F7F5]/65 to-[#F7F7F5]/35 dark:from-[#0B0D10]/90 dark:via-[#0B0D10]/70 dark:to-[#0B0D10]/40" />
        </div>
      )}

      {/* Top minimal controls */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-bold tracking-tight">假刻</span>
          <span className="text-zinc-400" aria-hidden="true">·</span>
          <span className="text-zinc-500 dark:text-zinc-400">沉浸时钟模式</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevHoliday}
            aria-label="上一个节假日"
            className="inline-flex h-10 w-10 items-center justify-center border border-zinc-300/80 bg-white/70 text-zinc-700 backdrop-blur-sm transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-400 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNextHoliday}
            aria-label="下一个节假日"
            className="inline-flex h-10 w-10 items-center justify-center border border-zinc-300/80 bg-white/70 text-zinc-700 backdrop-blur-sm transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-400 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="切换明暗主题"
            className="inline-flex h-10 w-10 items-center justify-center border border-zinc-300/80 bg-white/70 text-zinc-700 backdrop-blur-sm transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-400 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="退出沉浸模式"
            className="inline-flex h-10 items-center gap-1.5 border border-zinc-300/80 bg-white/80 px-4 text-xs font-medium text-zinc-800 backdrop-blur-sm transition-colors hover:border-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>退出</span>
          </button>
        </div>
      </div>

      {/* Center giant rolling countdown */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-6 sm:px-10">
        <div className="text-sm font-medium text-zinc-500 sm:text-base dark:text-zinc-400">
          {status.status === 'ongoing'
            ? `正在享受 ${holiday.year} 年 ${holiday.name} 假期，距离假期结束还有`
            : status.status === 'upcoming'
              ? `距离 ${holiday.year} 年 ${holiday.name} 放假还有`
              : `${holiday.year} 年 ${holiday.name} 已过去`}
        </div>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-100">
          {holiday.year} {holiday.name}
        </h1>

        <div className="mt-8 sm:mt-10">
          <OdometerClock
            targetMs={status.targetMs}
            status={status.status}
            showCentiseconds={showCentiseconds}
            size="zen"
            onReachZero={onReachZero}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-600 dark:text-zinc-400">
          <span className="font-mono-tabular">
            {formatShortDateRange(holiday.startDate, holiday.endDate)}
          </span>
          <span aria-hidden="true">·</span>
          <span>连休 {holiday.totalDays} 天</span>
          <span aria-hidden="true">·</span>
          <span>
            {holiday.makeupWorkdays.length === 0
              ? '免调休补班'
              : `需补班 ${holiday.makeupWorkdays.length} 天`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{holiday.lunarHint}</span>
        </div>
      </div>

      {/* Bottom quiet shortcut hint */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 text-xs text-zinc-500 sm:px-10 dark:text-zinc-400">
        <span>快捷键：← / → 切换节假日 · T 切换主题 · Esc 退出</span>
        <span className="font-mono-tabular">Asia/Shanghai (UTC+8)</span>
      </div>
    </div>
  );
};
