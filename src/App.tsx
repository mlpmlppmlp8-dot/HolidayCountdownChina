/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  Image as ImageIcon,
  Maximize2,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { BridgeLeavePlanner } from './components/BridgeLeavePlanner';
import { HolidayListSection } from './components/HolidayListSection';
import { OdometerClock } from './components/OdometerClock';
import { SharePosterModal } from './components/SharePosterModal';
import { UserPreferences, WorkPulseBar } from './components/WorkPulseBar';
import { YearlyCalendar } from './components/YearlyCalendar';
import { ZenFullscreenOverlay } from './components/ZenFullscreenOverlay';
import {
  buildDateStatusMap,
  formatShortDate,
  formatShortDateRange,
  getBeijingDateParts,
  getDefaultViewYear,
  getHolidayStatus,
  getPrimaryHoliday,
  getWeekdayCn,
  HOLIDAYS,
  HolidayItem,
  pad2,
  SupportedYear,
} from './data/holidays';
import { downloadHolidaysICS } from './utils/icsExport';

const LIGHT_BACKDROP = '/src/assets/images/ink_horizon_backdrop_1796881396978.jpg';
const DARK_BACKDROP = '/src/assets/images/night_horizon_backdrop_1796881398065.jpg';

const STORAGE_KEYS = {
  theme: 'jiake-theme',
  prefs: 'jiake-prefs-v1',
  bridges: 'jiake-bridges-v1',
  centi: 'jiake-centiseconds-v1',
};

const DEFAULT_PREFS: UserPreferences = {
  offWorkTime: '18:00',
  paydayDay: 15,
  annualLeaveBudget: 5,
};

function readInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }
  return 'light';
}

function readInitialPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.prefs);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return {
        offWorkTime: typeof parsed.offWorkTime === 'string' ? parsed.offWorkTime : '18:00',
        paydayDay: typeof parsed.paydayDay === 'number' ? parsed.paydayDay : 15,
        annualLeaveBudget:
          typeof parsed.annualLeaveBudget === 'number' ? parsed.annualLeaveBudget : 5,
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PREFS;
}

function readInitialBridges(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bridges);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
    }
  } catch {
    // ignore
  }
  return [];
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(readInitialTheme);
  const [prefs, setPrefs] = useState<UserPreferences>(readInitialPrefs);
  const [selectedBridgeIds, setSelectedBridgeIds] = useState<string[]>(readInitialBridges);
  const [showCentiseconds, setShowCentiseconds] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.centi);
      return raw === null ? true : raw === '1';
    } catch {
      return true;
    }
  });

  // Coarse 60s tick for date headers/tables (clock itself ticks via isolated rAF at 60/120fps)
  const [coarseNowMs, setCoarseNowMs] = useState<number>(() => Date.now());
  const [selectedYear, setSelectedYear] = useState<SupportedYear>(() =>
    getDefaultViewYear(Date.now())
  );
  const [pinnedHolidayId, setPinnedHolidayId] = useState<string | null>(null);
  const [zenOpen, setZenOpen] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [exportToast, setExportToast] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
    setHeroImgError(false);
  }, [theme]);

  // Persist user preferences
  const handleUpdatePrefs = useCallback((next: UserPreferences) => {
    setPrefs(next);
    try {
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  // Persist selected bridge plans
  const handleToggleBridge = useCallback((holidayId: string) => {
    setSelectedBridgeIds((prev) => {
      const next = prev.includes(holidayId)
        ? prev.filter((id) => id !== holidayId)
        : [...prev, holidayId];
      try {
        localStorage.setItem(STORAGE_KEYS.bridges, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleClearBridges = useCallback(() => {
    setSelectedBridgeIds([]);
    try {
      localStorage.setItem(STORAGE_KEYS.bridges, JSON.stringify([]));
    } catch {
      // ignore
    }
  }, []);

  const handleToggleCentiseconds = useCallback(() => {
    setShowCentiseconds((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.centi, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Coarse 60s refresh for date labels & list status
  useEffect(() => {
    const id = window.setInterval(() => {
      setCoarseNowMs(Date.now());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const statusMap = useMemo(
    () => buildDateStatusMap(selectedBridgeIds),
    [selectedBridgeIds]
  );

  const primaryHoliday = useMemo(() => getPrimaryHoliday(coarseNowMs), [coarseNowMs]);

  const activeHoliday = useMemo(() => {
    if (pinnedHolidayId) {
      const found = HOLIDAYS.find((h) => h.id === pinnedHolidayId);
      if (found) return found;
    }
    return primaryHoliday;
  }, [pinnedHolidayId, primaryHoliday]);

  const activeIndex = useMemo(
    () => HOLIDAYS.findIndex((h) => h.id === activeHoliday.id),
    [activeHoliday.id]
  );

  const handlePrevHoliday = useCallback(() => {
    const prevIdx = (activeIndex - 1 + HOLIDAYS.length) % HOLIDAYS.length;
    const h = HOLIDAYS[prevIdx];
    setPinnedHolidayId(h.id);
    setSelectedYear(h.year as SupportedYear);
  }, [activeIndex]);

  const handleNextHoliday = useCallback(() => {
    const nextIdx = (activeIndex + 1) % HOLIDAYS.length;
    const h = HOLIDAYS[nextIdx];
    setPinnedHolidayId(h.id);
    setSelectedYear(h.year as SupportedYear);
  }, [activeIndex]);

  const handleFocusHoliday = useCallback((holiday: HolidayItem) => {
    setPinnedHolidayId(holiday.id);
    setSelectedYear(holiday.year as SupportedYear);
  }, []);

  const handleResetToPrimary = useCallback(() => {
    setPinnedHolidayId(null);
    setSelectedYear(primaryHoliday.year as SupportedYear);
  }, [primaryHoliday.year]);

  const handleToggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleExportICS = useCallback(() => {
    downloadHolidaysICS(selectedYear, HOLIDAYS, selectedBridgeIds);
    setExportToast(`已导出 ${selectedYear} 年法定节假日与调休日历（china-holidays-${selectedYear}.ics）`);
    window.setTimeout(() => setExportToast(null), 3500);
  }, [selectedYear, selectedBridgeIds]);

  // Global keyboard shortcuts when no modal/input is focused
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (zenOpen || posterOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setZenOpen(true);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        handleToggleTheme();
      } else if (e.key === 'ArrowLeft') {
        handlePrevHoliday();
      } else if (e.key === 'ArrowRight') {
        handleNextHoliday();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zenOpen, posterOpen, handleToggleTheme, handlePrevHoliday, handleNextHoliday]);

  const activeStatus = getHolidayStatus(activeHoliday, coarseNowMs);
  const bjToday = getBeijingDateParts(coarseNowMs);
  const isCustomPinned = pinnedHolidayId !== null && pinnedHolidayId !== primaryHoliday.id;
  const upcomingQuickList = useMemo(() => {
    const idx = HOLIDAYS.findIndex((h) => h.id === primaryHoliday.id);
    return HOLIDAYS.slice(Math.max(0, idx), Math.min(HOLIDAYS.length, idx + 5));
  }, [primaryHoliday.id]);

  const backdropSrc = theme === 'dark' ? DARK_BACKDROP : LIGHT_BACKDROP;

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111315] transition-colors duration-200 dark:bg-[#0B0D10] dark:text-[#F2F3F5]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#F7F7F5]/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0B0D10]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#countdown"
            className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0"
          >
            假刻
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="主导航"
            className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex dark:text-zinc-400"
          >
            <a
              href="#countdown"
              className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
            >
              倒计时
            </a>
            <a
              href="#schedule"
              className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
            >
              节假日表
            </a>
            <a
              href="#planner"
              className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
            >
              拼假攻略
            </a>
            <a
              href="#calendar"
              className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
            >
              调休日历
            </a>
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportICS}
              className="inline-flex items-center gap-1.5 bg-[#C82820] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#AE211A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82820] dark:bg-[#F0524A] dark:text-zinc-950 dark:hover:bg-[#E0433B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>导出日历 .ics</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-20 sm:px-8">
        {/* Export Confirmation Banner (transient, user-triggered only) */}
        {exportToast && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between border border-[#0F766E]/30 bg-[#0F766E]/8 px-4 py-2.5 text-xs font-medium text-[#0F766E] dark:border-[#2DD4BF]/30 dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF]"
          >
            <span>{exportToast}</span>
            <button
              type="button"
              onClick={() => setExportToast(null)}
              className="ml-4 underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              知道了
            </button>
          </div>
        )}

        {/* Workspace Utility Toolbar (below header, keeping top bar pristine) */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="font-mono-tabular flex flex-wrap items-center gap-2">
            <span>
              北京时间 {bjToday.year}年{pad2(bjToday.month)}月{pad2(bjToday.day)}日
            </span>
            <span aria-hidden="true">·</span>
            <span>{getWeekdayCn(bjToday.weekday)}</span>
            <span aria-hidden="true">·</span>
            <span>中国法定节假日倒计时</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleCentiseconds}
              aria-pressed={showCentiseconds}
              className={`border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showCentiseconds
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-200 dark:bg-zinc-200 dark:text-zinc-900'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#13161B] dark:text-zinc-400'
              }`}
            >
              毫秒精度 {showCentiseconds ? '开' : '关'}
            </button>

            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="inline-flex items-center gap-1.5 border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-800 dark:bg-[#13161B] dark:text-zinc-300 dark:hover:border-zinc-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>分享海报</span>
            </button>

            <button
              type="button"
              onClick={() => setZenOpen(true)}
              className="inline-flex items-center gap-1.5 border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-800 dark:bg-[#13161B] dark:text-zinc-300 dark:hover:border-zinc-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>沉浸全屏</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="切换浅色或深色模式"
              className="inline-flex items-center gap-1.5 border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-800 dark:bg-[#13161B] dark:text-zinc-300 dark:hover:border-zinc-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>明昼</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>静夜</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* HERO STAGE: Dominant Single Visual Anchor */}
        <section
          id="countdown"
          className="relative overflow-hidden border border-zinc-200/90 bg-white dark:border-zinc-800/90 dark:bg-[#13161B]"
        >
          {/* Subtle architectural ink-horizon illustration backdrop */}
          {!heroImgError && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <img
                src={backdropSrc}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="h-full w-full scale-[1.12] object-cover object-bottom opacity-35 dark:opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/40 dark:from-[#13161B]/95 dark:via-[#13161B]/80 dark:to-[#13161B]/45" />
            </div>
          )}

          <div className="relative z-10 grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-stretch">
            {/* Left 8 cols: Dominant Countdown Engine */}
            <div className="flex flex-col justify-between lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    {activeStatus.status === 'ongoing'
                      ? `正在享受 ${activeHoliday.year} 年法定假期 · 距离假期结束`
                      : activeStatus.status === 'upcoming'
                        ? isCustomPinned
                          ? `已锁定目标 · 距离 ${activeHoliday.year} 年 ${activeHoliday.name} 放假`
                          : `距离下一个法定节假日 · ${activeHoliday.year} 年 ${activeHoliday.name}`
                        : `往期回顾 · ${activeHoliday.year} 年 ${activeHoliday.name} 已过去`}
                  </p>

                  {isCustomPinned && (
                    <button
                      type="button"
                      onClick={handleResetToPrimary}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#C82820] hover:underline underline-offset-4 dark:text-[#F0524A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>回到最近假期</span>
                    </button>
                  )}
                </div>

                <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-balance text-zinc-900 sm:text-5xl dark:text-zinc-100">
                  {activeHoliday.year} {activeHoliday.name}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                  <span className="font-mono-tabular font-medium">
                    {formatShortDateRange(activeHoliday.startDate, activeHoliday.endDate)}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
                  <span>连休 {activeHoliday.totalDays} 天（法定 {activeHoliday.statutoryDays} 天）</span>
                  <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
                  <span
                    className={
                      activeHoliday.makeupWorkdays.length === 0
                        ? 'font-medium text-[#0F766E] dark:text-[#2DD4BF]'
                        : 'font-medium text-[#B45309] dark:text-[#FBBF24]'
                    }
                  >
                    {activeHoliday.makeupWorkdays.length === 0
                      ? '免调休补班'
                      : `调休补班：${activeHoliday.makeupWorkdays.map(formatShortDate).join('、')}`}
                  </span>
                </div>

                {/* Live Rolling Odometer */}
                <div className="mt-8">
                  <OdometerClock
                    targetMs={activeStatus.targetMs}
                    status={activeStatus.status}
                    showCentiseconds={showCentiseconds}
                    size="hero"
                    onReachZero={() => setCoarseNowMs(Date.now())}
                  />
                </div>
              </div>

              {/* Holiday Switcher Footer inside Hero */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/70 pt-4 text-xs dark:border-zinc-800/80">
                <span className="text-zinc-500 dark:text-zinc-400">
                  {activeHoliday.lunarHint} · {activeHoliday.sourceNote}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevHoliday}
                    className="inline-flex items-center gap-1 border border-zinc-200 bg-white/80 px-3 py-1.5 font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-400 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>上一个</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextHoliday}
                    className="inline-flex items-center gap-1 border border-zinc-200 bg-white/80 px-3 py-1.5 font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-400 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>下一个</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right 4 cols: Upcoming Holiday Queue (flat separated list, no nested cards) */}
            <aside className="flex flex-col justify-between border-t border-zinc-200/80 pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 dark:border-zinc-800/80">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
                    近期节假日队列
                  </h2>
                  <a
                    href="#schedule"
                    className="text-xs text-zinc-500 transition-colors hover:text-[#C82820] dark:text-zinc-400 dark:hover:text-[#F0524A]"
                  >
                    全部日程 →
                  </a>
                </div>

                <ul className="mt-4 divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                  {upcomingQuickList.map((item) => {
                    const st = getHolidayStatus(item, coarseNowMs);
                    const isActive = item.id === activeHoliday.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleFocusHoliday(item)}
                          className={`flex w-full items-center justify-between gap-3 py-3 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'text-[#C82820] dark:text-[#F0524A]'
                              : 'text-zinc-800 hover:text-[#C82820] dark:text-zinc-200 dark:hover:text-[#F0524A]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="truncate text-sm font-semibold">
                                {item.year} {item.name}
                              </span>
                              <span className="text-xs text-zinc-400 dark:text-zinc-500 shrink-0">
                                {item.totalDays}天
                              </span>
                            </div>
                            <div className="font-mono-tabular mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                              {formatShortDateRange(item.startDate, item.endDate)}
                            </div>
                          </div>

                          <div className="font-mono-tabular text-right shrink-0">
                            {st.status === 'ongoing' ? (
                              <span className="text-xs font-semibold text-[#C82820] dark:text-[#F0524A]">
                                休假中
                              </span>
                            ) : (
                              <>
                                <span className="text-lg font-bold">{st.daysUntil}</span>
                                <span className="ml-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                  天
                                </span>
                              </>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {activeHoliday.bridgePlan && (
                <div className="mt-5 border-t border-zinc-200/70 pt-4 text-xs dark:border-zinc-800/80">
                  <div className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    本假拼假推荐 · 性价比 {activeHoliday.bridgePlan.ratio.toFixed(1)}×
                  </div>
                  <p className="mt-1 leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {activeHoliday.bridgePlan.summary}
                  </p>
                </div>
              )}
            </aside>
          </div>
        </section>

        {/* Full-Width 4-Column KPI Pulse Bar */}
        <WorkPulseBar
          prefs={prefs}
          onUpdatePrefs={handleUpdatePrefs}
          statusMap={statusMap}
        />

        {/* Statutory Holiday Table & Filter */}
        <HolidayListSection
          holidays={HOLIDAYS}
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
          activeHolidayId={activeHoliday.id}
          onFocusHoliday={handleFocusHoliday}
          nowMs={coarseNowMs}
        />

        {/* Smart Annual Leave Bridge Planner */}
        <BridgeLeavePlanner
          holidays={HOLIDAYS}
          selectedYear={selectedYear}
          selectedBridgeIds={selectedBridgeIds}
          onToggleBridge={handleToggleBridge}
          onClearBridges={handleClearBridges}
          annualLeaveBudget={prefs.annualLeaveBudget}
          onUpdateBudget={(days) => handleUpdatePrefs({ ...prefs, annualLeaveBudget: days })}
        />

        {/* Interactive Full-Year Holiday & Makeup Calendar */}
        <YearlyCalendar
          year={selectedYear}
          statusMap={statusMap}
          todayKey={bjToday.dateKey}
          onFocusHoliday={handleFocusHoliday}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-zinc-200/80 py-8 text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">假刻</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>
              2025–2026 数据依据国务院办公厅放假安排，2027–2028 依据国家法定新规与农历推演。
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleExportICS}
              className="inline-flex items-center gap-1 text-zinc-600 transition-colors hover:text-[#C82820] dark:text-zinc-400 dark:hover:text-[#F0524A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>下载 {selectedYear} .ics</span>
            </button>
            <button
              type="button"
              onClick={() => setZenOpen(true)}
              className="text-zinc-600 transition-colors hover:text-[#C82820] dark:text-zinc-400 dark:hover:text-[#F0524A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              沉浸时钟
            </button>
          </div>
        </div>
      </footer>

      {/* Zen Fullscreen Clock Overlay */}
      {zenOpen && (
        <ZenFullscreenOverlay
          holiday={activeHoliday}
          theme={theme}
          showCentiseconds={showCentiseconds}
          onToggleTheme={handleToggleTheme}
          onPrevHoliday={handlePrevHoliday}
          onNextHoliday={handleNextHoliday}
          onClose={() => setZenOpen(false)}
          onReachZero={() => setCoarseNowMs(Date.now())}
        />
      )}

      {/* High-DPI Share Poster Modal */}
      {posterOpen && (
        <SharePosterModal
          holiday={activeHoliday}
          initialTheme={theme}
          onClose={() => setPosterOpen(false)}
        />
      )}
    </div>
  );
}
