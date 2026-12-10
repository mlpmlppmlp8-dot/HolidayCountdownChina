import React, { useEffect, useRef, useState } from 'react';
import { pad2 } from '../data/holidays';

interface OdometerDigitProps {
  digit: number;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Single GPU-composited rolling odometer digit (translate3d only, zero layout reflow).
 */
const OdometerDigit = React.memo(function OdometerDigit({
  digit,
  className = '',
}: OdometerDigitProps) {
  const safeDigit = Number.isFinite(digit) ? Math.max(0, Math.min(9, digit)) : 0;

  return (
    <span
      className={`relative inline-block h-[1em] w-[0.64em] overflow-hidden align-top leading-none ${className}`}
      aria-hidden="true"
    >
      <span
        className="odometer-strip flex flex-col"
        style={{
          transform: `translate3d(0, -${safeDigit * 10}%, 0)`,
        }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1em] items-center justify-center leading-none select-none"
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
});

interface OdometerNumberProps {
  value: number;
  minDigits?: number;
  className?: string;
}

export const OdometerNumber = React.memo(function OdometerNumber({
  value,
  minDigits = 2,
  className = '',
}: OdometerNumberProps) {
  const clamped = Math.max(0, Math.floor(value));
  const str = String(clamped).padStart(minDigits, '0');

  return (
    <span className={`font-mono-tabular inline-flex items-center ${className}`} aria-label={str}>
      {str.split('').map((ch, idx) => (
        <OdometerDigit key={`${str.length}-${idx}`} digit={Number(ch)} />
      ))}
    </span>
  );
});

interface OdometerClockProps {
  targetMs: number;
  status: 'upcoming' | 'ongoing' | 'passed';
  showCentiseconds: boolean;
  size?: 'hero' | 'zen';
  onReachZero?: () => void;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function splitRemaining(diffMs: number): TimeParts {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

/**
 * High-performance rAF countdown clock:
 * - React state ONLY updates once per second boundary (zero per-frame React re-renders).
 * - Centiseconds (.00) & sub-second progress bar update directly via DOM refs inside rAF
 *   at native 60Hz / 120Hz ProMotion smoothness.
 */
export const OdometerClock: React.FC<OdometerClockProps> = ({
  targetMs,
  status,
  showCentiseconds,
  size = 'hero',
  onReachZero,
}) => {
  const [parts, setParts] = useState<TimeParts>(() => {
    const diff = status === 'passed' ? Date.now() - targetMs : targetMs - Date.now();
    return splitRemaining(Math.abs(diff));
  });

  const centiRef = useRef<HTMLSpanElement | null>(null);
  const secBarRef = useRef<HTMLDivElement | null>(null);
  const lastSecRef = useRef<number>(-1);
  const reachedRef = useRef<boolean>(false);

  useEffect(() => {
    reachedRef.current = false;
    lastSecRef.current = -1;

    let rafId = 0;

    const tick = () => {
      const now = Date.now();
      const rawDiff = status === 'passed' ? now - targetMs : targetMs - now;
      const diff = Math.max(0, rawDiff);

      if (status !== 'passed' && rawDiff <= 0 && !reachedRef.current) {
        reachedRef.current = true;
        onReachZero?.();
      }

      const wholeSec = Math.floor(diff / 1000);
      if (wholeSec !== lastSecRef.current) {
        lastSecRef.current = wholeSec;
        setParts(splitRemaining(diff));
      }

      const msInSec = diff % 1000;
      if (showCentiseconds && centiRef.current) {
        const cs = Math.floor(msInSec / 10);
        centiRef.current.textContent = `.${pad2(cs)}`;
      }
      if (secBarRef.current) {
        // Smoothly depletes (or fills for passed) every second with compositor scaleX
        const ratio = status === 'passed' ? msInSec / 1000 : 1 - msInSec / 1000;
        secBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetMs, status, showCentiseconds, onReachZero]);

  const digitSizeClass =
    size === 'zen'
      ? 'text-5xl sm:text-7xl lg:text-[6.5rem] font-bold tracking-tight'
      : 'text-4xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-tight';

  const unitLabelClass =
    size === 'zen'
      ? 'text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2.5'
      : 'text-xs text-zinc-500 dark:text-zinc-400 mt-2';

  const sepClass =
    size === 'zen'
      ? 'text-3xl sm:text-5xl lg:text-6xl text-zinc-300 dark:text-zinc-700 font-light self-start pt-1.5 select-none'
      : 'text-2xl sm:text-4xl lg:text-5xl text-zinc-300 dark:text-zinc-700 font-light self-start pt-1 select-none';

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-4 sm:gap-x-5">
        {/* Days */}
        <div className="flex flex-col">
          <OdometerNumber
            value={parts.days}
            minDigits={parts.days >= 100 ? 3 : 2}
            className={`${digitSizeClass} text-[#C82820] dark:text-[#F0524A]`}
          />
          <span className={unitLabelClass}>天 · Days</span>
        </div>

        <span className={sepClass} aria-hidden="true">
          :
        </span>

        {/* Hours */}
        <div className="flex flex-col">
          <OdometerNumber
            value={parts.hours}
            minDigits={2}
            className={`${digitSizeClass} text-zinc-900 dark:text-zinc-100`}
          />
          <span className={unitLabelClass}>时 · Hours</span>
        </div>

        <span className={sepClass} aria-hidden="true">
          :
        </span>

        {/* Minutes */}
        <div className="flex flex-col">
          <OdometerNumber
            value={parts.minutes}
            minDigits={2}
            className={`${digitSizeClass} text-zinc-900 dark:text-zinc-100`}
          />
          <span className={unitLabelClass}>分 · Mins</span>
        </div>

        <span className={sepClass} aria-hidden="true">
          :
        </span>

        {/* Seconds + optional rAF centiseconds */}
        <div className="flex flex-col">
          <div className="inline-flex items-baseline">
            <OdometerNumber
              value={parts.seconds}
              minDigits={2}
              className={`${digitSizeClass} text-zinc-900 dark:text-zinc-100`}
            />
            {showCentiseconds && (
              <span
                ref={centiRef}
                className={`font-mono-tabular ml-1 font-medium text-zinc-400 dark:text-zinc-500 ${
                  size === 'zen' ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-2xl'
                }`}
              >
                .00
              </span>
            )}
          </div>
          <span className={unitLabelClass}>秒 · Secs</span>
        </div>
      </div>

      {/* Compositor-accelerated 1-second sweep hairline */}
      <div className="mt-5 h-[2px] w-full max-w-xl overflow-hidden bg-zinc-200/80 dark:bg-zinc-800/80">
        <div
          ref={secBarRef}
          className="h-full w-full origin-left bg-[#C82820] dark:bg-[#F0524A]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  );
};
