/**
 * Canvas generator that renders a beautiful daily Vietnamese calendar card to PNG
 * for instant sharing on Zalo, Facebook, Messenger, etc.
 */
import type { DaySummary } from './types.ts';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
  }
  return currY + lineHeight;
}

export function generateCalendarCardBlob(
  day: DaySummary,
  quoteText: string,
  quoteAuthor: string
): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  // Background cream paper
  ctx.fillStyle = '#FFFBF2';
  ctx.fillRect(0, 0, 720, 960);

  // Outer golden-red border
  ctx.strokeStyle = '#9B1C1C';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 680, 920);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 656, 896);

  // Header band
  ctx.fillStyle = '#9B1C1C';
  ctx.fillRect(32, 32, 656, 120);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 28px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`THÁNG ${day.solar.month} NĂM ${day.solar.year}`, 360, 82);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText(day.weekdayLabel.toUpperCase(), 360, 124);

  // Big solar day
  ctx.fillStyle = day.weekday === 0 ? '#9B1C1C' : '#1E293B';
  ctx.font = '800 210px "Be Vietnam Pro", sans-serif';
  ctx.fillText(String(day.solar.day), 360, 390);

  // Status pill
  const statusColor = day.monthStatus === 'Hoàng đạo' ? '#15803D' : '#B45309';
  ctx.fillStyle = statusColor;
  ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`● Ngày ${day.monthStatus} • Trực ${day.truc.name}`, 360, 448);

  // Divider
  ctx.strokeStyle = '#E5D3B3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 480);
  ctx.lineTo(640, 480);
  ctx.stroke();

  // Lunar day box
  ctx.fillStyle = '#9B1C1C';
  ctx.font = '700 44px "Be Vietnam Pro", sans-serif';
  const leapLabel = day.lunar.leap ? ' (Nhuận)' : '';
  ctx.fillText(`${day.lunar.day} / ${day.lunar.month}${leapLabel} ÂM LỊCH`, 360, 545);

  ctx.fillStyle = '#475569';
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    `Năm ${day.yearCanChi.text} • Tháng ${day.monthCanChi.text} • Ngày ${day.dayCanChi.text}`,
    360,
    592
  );
  ctx.fillText(
    `Mệnh ngày: ${day.dayNapAm.name} (${day.dayNapAm.element}) • Tiết ${day.tietKhi}`,
    360,
    630
  );

  // Quote section
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(68, 675, 584, 175);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 675, 584, 175);

  ctx.fillStyle = '#78350F';
  ctx.font = 'italic 500 24px "Noto Serif", Georgia, serif';
  const nextY = wrapText(ctx, `“${quoteText}”`, 360, 730, 520, 34);
  ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
  ctx.fillStyle = '#92400E';
  ctx.fillText(`— ${quoteAuthor}`, 360, Math.min(nextY + 8, 830));

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Lịch Vạn Niên Việt • Offline & Không quảng cáo', 360, 895);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
