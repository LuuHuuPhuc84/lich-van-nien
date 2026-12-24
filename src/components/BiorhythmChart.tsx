import type { BiorhythmSummary } from '../core/biorhythm.ts';

interface BiorhythmChartProps {
  data: BiorhythmSummary;
}

function buildPath(
  values: number[],
  width: number,
  height: number,
  padX: number,
  padY: number
): string {
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;
  return values
    .map((v, i) => {
      const x = padX + (i / (values.length - 1)) * usableW;
      const y = padY + ((100 - v) / 200) * usableH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export function BiorhythmChart({ data }: BiorhythmChartProps) {
  const W = 320;
  const H = 150;
  const padX = 12;
  const padY = 14;
  const midY = H / 2;
  const midX = W / 2;

  const physPath = buildPath(
    data.series.map((p) => p.physical),
    W,
    H,
    padX,
    padY
  );
  const emoPath = buildPath(
    data.series.map((p) => p.emotional),
    W,
    H,
    padX,
    padY
  );
  const intPath = buildPath(
    data.series.map((p) => p.intellectual),
    W,
    H,
    padX,
    padY
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl p-2 card-alt">
          <div className="text-[11px] text-muted">Thể chất</div>
          <div className="text-base font-bold text-rose-600">{data.today.physical}%</div>
        </div>
        <div className="rounded-xl p-2 card-alt">
          <div className="text-[11px] text-muted">Tinh thần</div>
          <div className="text-base font-bold text-sky-600">{data.today.emotional}%</div>
        </div>
        <div className="rounded-xl p-2 card-alt">
          <div className="text-[11px] text-muted">Trí tuệ</div>
          <div className="text-base font-bold text-emerald-600">{data.today.intellectual}%</div>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-xl border border-theme card-surface">
        {/* Zero line */}
        <line x1={padX} y1={midY} x2={W - padX} y2={midY} stroke="var(--border)" strokeDasharray="4 4" />
        {/* Today vertical marker */}
        <line x1={midX} y1={padY} x2={midX} y2={H - padY} stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x={midX} y={11} textAnchor="middle" fontSize="9" fill="var(--accent)" fontWeight="700">
          Hôm nay
        </text>

        <path d={physPath} fill="none" stroke="#e11d48" strokeWidth="2.2" />
        <path d={emoPath} fill="none" stroke="#0284c7" strokeWidth="2.2" />
        <path d={intPath} fill="none" stroke="#059669" strokeWidth="2.2" />
      </svg>

      <div className="flex justify-center gap-4 text-[11px] text-muted">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" /> Thể chất (23n)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" /> Tinh thần (28n)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> Trí tuệ (33n)
        </span>
      </div>

      <p className="text-xs leading-relaxed text-muted bg-[var(--surface-alt)] rounded-xl p-2.5">
        {data.advice}
      </p>
    </div>
  );
}
