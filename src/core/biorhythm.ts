/**
 * Biorhythm calculation engine (pure mathematical sine waves).
 * Physical: 23 days, Emotional: 28 days, Intellectual: 33 days.
 */
import { diffDaysSolar } from './lunar.ts';
import type { SolarDate } from './types.ts';

export interface BiorhythmPoint {
  dayOffset: number;
  physical: number; // -100..100
  emotional: number; // -100..100
  intellectual: number; // -100..100
  average: number;
}

export interface BiorhythmSummary {
  daysLived: number;
  today: BiorhythmPoint;
  series: BiorhythmPoint[];
  advice: string;
}

function wave(days: number, period: number): number {
  return Math.round(Math.sin((2 * Math.PI * days) / period) * 100);
}

export function computeBiorhythm(birthDate: SolarDate, targetDate: SolarDate): BiorhythmSummary {
  const daysLived = Math.max(0, diffDaysSolar(birthDate, targetDate));
  const series: BiorhythmPoint[] = [];

  for (let offset = -7; offset <= 7; offset++) {
    const d = daysLived + offset;
    const physical = wave(d, 23);
    const emotional = wave(d, 28);
    const intellectual = wave(d, 33);
    series.push({
      dayOffset: offset,
      physical,
      emotional,
      intellectual,
      average: Math.round((physical + emotional + intellectual) / 3)
    });
  }

  const today = series[7];
  let advice = 'Hôm nay các chỉ số ở mức cân bằng, thích hợp duy trì nhịp sinh hoạt điều độ.';
  if (today.average >= 40) {
    advice = 'Năng lượng dồi dào trên cả thể chất lẫn tinh thần, rất tốt cho công việc quan trọng.';
  } else if (today.average <= -40) {
    advice = 'Chu kỳ năng lượng đang xuống thấp, nên ưu tiên nghỉ ngơi, tránh quyết định vội vàng.';
  } else if (today.intellectual >= 50) {
    advice = 'Trí tuệ đang ở giai đoạn đỉnh cao, thuận lợi cho học tập, sáng tạo và phân tích.';
  } else if (today.emotional >= 50) {
    advice = 'Tinh thần phấn chấn và đồng cảm tốt, phù hợp giao tiếp và gắn kết tình cảm.';
  } else if (today.physical >= 50) {
    advice = 'Thể lực sung mãn, rất thích hợp rèn luyện sức khỏe hoặc hoàn thành việc đòi hỏi sức bền.';
  }

  return { daysLived, today, series, advice };
}
