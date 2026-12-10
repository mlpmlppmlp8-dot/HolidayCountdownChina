import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import {
  formatShortDateRange,
  getHolidayStatus,
  HolidayItem,
} from '../data/holidays';
import { renderCountdownPoster } from '../utils/posterGenerator';

interface SharePosterModalProps {
  holiday: HolidayItem;
  initialTheme: 'light' | 'dark';
  onClose: () => void;
}

export const SharePosterModal: React.FC<SharePosterModalProps> = ({
  holiday,
  initialTheme,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [posterTheme, setPosterTheme] = useState<'light' | 'dark'>(initialTheme);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (canvasRef.current) {
      renderCountdownPoster(canvasRef.current, {
        holiday,
        theme: posterTheme,
        nowMs: Date.now(),
      });
    }
  }, [holiday, posterTheme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `jiake-${holiday.id}-${posterTheme}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyText = async () => {
    const st = getHolidayStatus(holiday, Date.now());
    const range = formatShortDateRange(holiday.startDate, holiday.endDate);
    const makeup =
      holiday.makeupWorkdays.length === 0
        ? '免调休'
        : `需补班 ${holiday.makeupWorkdays.length} 天`;
    const line =
      st.status === 'ongoing'
        ? `【假刻】正在享受 ${holiday.year} ${holiday.name}（${range}，共 ${holiday.totalDays} 天）！`
        : st.status === 'upcoming'
          ? `【假刻】距离 ${holiday.year} ${holiday.name} 还有 ${st.daysUntil} 天！放假 ${range}（连休 ${holiday.totalDays} 天，${makeup}）。`
          : `【假刻】${holiday.year} ${holiday.name}（${range}）已结束。`;

    try {
      await navigator.clipboard.writeText(line);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="生成分享海报"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#13161B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              倒计时高清分享图
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              1920 × 1080 高清 PNG，本地即时渲染，适合朋友圈、群聊或桌面壁纸
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="inline-flex h-9 w-9 items-center justify-center text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Retina Canvas Preview */}
        <div className="mt-5 overflow-hidden border border-zinc-200 dark:border-zinc-800">
          <canvas
            ref={canvasRef}
            className="block h-auto w-full aspect-video"
            aria-label={`${holiday.year} ${holiday.name} 倒计时分享海报预览`}
          />
        </div>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#0B0D10]">
            <button
              type="button"
              onClick={() => setPosterTheme('light')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                posterTheme === 'light'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
              }`}
            >
              宣纸明昼版
            </button>
            <button
              type="button"
              onClick={() => setPosterTheme('dark')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                posterTheme === 'dark'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
              }`}
            >
              墨砚静夜版
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#0F766E]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? '文案已复制' : '复制文字文案'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 bg-[#C82820] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#AE211A] dark:bg-[#F0524A] dark:text-zinc-950 dark:hover:bg-[#E0433B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>下载 PNG 海报</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
