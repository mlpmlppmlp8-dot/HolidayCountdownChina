import {
  formatShortDateRange,
  getBeijingDateParts,
  getHolidayStatus,
  HolidayItem,
} from '../data/holidays';

export interface PosterOptions {
  holiday: HolidayItem;
  theme: 'light' | 'dark';
  nowMs?: number;
}

/**
 * Renders a crisp 2x Retina (1920x1080) Swiss-editorial holiday countdown poster
 * directly on an HTML5 Canvas for instant zero-dependency PNG export.
 */
export function renderCountdownPoster(
  canvas: HTMLCanvasElement,
  options: PosterOptions
): void {
  const { holiday, theme, nowMs = Date.now() } = options;
  const W = 1920;
  const H = 1080;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = theme === 'dark';
  const bg = isDark ? '#0B0D10' : '#F7F7F5';
  const surface = isDark ? '#13161B' : '#FFFFFF';
  const border = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(17,19,21,0.10)';
  const ink = isDark ? '#F2F3F5' : '#111315';
  const muted = isDark ? '#9CA3AF' : '#64748B';
  const accent = isDark ? '#F0524A' : '#C82820';

  // Canvas Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural outer card frame
  const pad = 76;
  ctx.fillStyle = surface;
  ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

  // Minimalist ink horizon mountain ridge along bottom of card
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, W - pad * 2, H - pad * 2);
  ctx.clip();

  // Soft far ridge
  ctx.beginPath();
  ctx.moveTo(pad, H - pad);
  ctx.lineTo(pad, H - 230);
  ctx.bezierCurveTo(460, H - 310, 620, H - 210, 880, H - 275);
  ctx.bezierCurveTo(1160, H - 340, 1420, H - 200, W - pad, H - 255);
  ctx.lineTo(W - pad, H - pad);
  ctx.closePath();
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(17,19,21,0.035)';
  ctx.fill();

  // Closer subtle ridge
  ctx.beginPath();
  ctx.moveTo(pad, H - pad);
  ctx.lineTo(pad, H - 175);
  ctx.bezierCurveTo(520, H - 220, 840, H - 150, 1180, H - 210);
  ctx.bezierCurveTo(1480, H - 260, 1660, H - 170, W - pad, H - 190);
  ctx.lineTo(W - pad, H - pad);
  ctx.closePath();
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(17,19,21,0.045)';
  ctx.fill();

  // Understated red seal sun circle
  ctx.beginPath();
  ctx.arc(W - 260, 260, 34, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.globalAlpha = isDark ? 0.85 : 0.9;
  ctx.fill();
  ctx.restore();

  const state = getHolidayStatus(holiday, nowMs);
  const bj = getBeijingDateParts(nowMs);
  const sans = '"Plus Jakarta Sans", "Noto Sans SC", "PingFang SC", sans-serif';
  const mono = '"JetBrains Mono", monospace';

  // Top left wordmark
  ctx.fillStyle = ink;
  ctx.font = `700 34px ${sans}`;
  ctx.fillText('假刻', pad + 72, pad + 92);

  ctx.fillStyle = muted;
  ctx.font = `400 22px ${sans}`;
  ctx.fillText(`中国法定节假日倒计时 · 北京时间 ${bj.year}.${String(bj.month).padStart(2, '0')}.${String(bj.day).padStart(2, '0')}`, pad + 162, pad + 90);

  // Thin divider
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + 72, pad + 130);
  ctx.lineTo(W - pad - 72, pad + 130);
  ctx.stroke();

  // Holiday Heading
  const statusHeadline =
    state.status === 'ongoing'
      ? `正在享受 ${holiday.year} ${holiday.name}`
      : state.status === 'upcoming'
        ? `距离 ${holiday.year} ${holiday.name} 还有`
        : `${holiday.year} ${holiday.name} 已结束`;

  ctx.fillStyle = muted;
  ctx.font = `500 36px ${sans}`;
  ctx.fillText(statusHeadline, pad + 72, pad + 260);

  // Giant Countdown Metric
  const bigValue =
    state.status === 'ongoing'
      ? '休假中'
      : `${Math.abs(state.daysUntil)}`;

  ctx.fillStyle = accent;
  ctx.font = `700 220px ${state.status === 'ongoing' ? sans : mono}`;
  ctx.fillText(bigValue, pad + 66, pad + 510);

  if (state.status !== 'ongoing') {
    const numWidth = ctx.measureText(bigValue).width;
    ctx.fillStyle = ink;
    ctx.font = `600 58px ${sans}`;
    ctx.fillText('天', pad + 88 + numWidth, pad + 502);
  }

  // Details block
  const rangeStr = formatShortDateRange(holiday.startDate, holiday.endDate);
  const makeupStr =
    holiday.makeupWorkdays.length === 0
      ? '免调休补班'
      : `需补班 ${holiday.makeupWorkdays.length} 天（${holiday.makeupWorkdays.map((d) => d.slice(5).replace('-', '/')).join('、')}）`;

  ctx.fillStyle = ink;
  ctx.font = `600 34px ${sans}`;
  ctx.fillText(
    `${holiday.year}年 ${rangeStr}  ·  连休 ${holiday.totalDays} 天  ·  ${makeupStr}`,
    pad + 72,
    pad + 635
  );

  ctx.fillStyle = muted;
  ctx.font = `400 26px ${sans}`;
  const subText = holiday.bridgePlan
    ? `拼假攻略：${holiday.bridgePlan.summary}`
    : holiday.lunarHint;
  ctx.fillText(subText, pad + 72, pad + 695);

  // Footer note
  ctx.fillStyle = muted;
  ctx.font = `400 22px ${mono}`;
  ctx.fillText(`${holiday.enName} · ${holiday.sourceNote}`, pad + 72, H - pad - 56);
}
