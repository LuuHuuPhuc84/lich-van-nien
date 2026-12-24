import { useEffect, useState } from 'react';
import type { CungPhiInfo } from '../core/fengshui.ts';
import { Compass } from 'lucide-react';

interface CompassViewProps {
  cungPhi: CungPhiInfo;
}

const DIRECTIONS: { label: string; short: string; angle: number }[] = [
  { label: 'Bắc', short: 'B', angle: 0 },
  { label: 'Đông Bắc', short: 'ĐB', angle: 45 },
  { label: 'Đông', short: 'Đ', angle: 90 },
  { label: 'Đông Nam', short: 'ĐN', angle: 135 },
  { label: 'Nam', short: 'N', angle: 180 },
  { label: 'Tây Nam', short: 'TN', angle: 225 },
  { label: 'Tây', short: 'T', angle: 270 },
  { label: 'Tây Bắc', short: 'TB', angle: 315 }
];

function getDirectionFromHeading(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  const idx = Math.round(norm / 45) % 8;
  return DIRECTIONS[idx].label;
}

export function CompassView({ cungPhi }: CompassViewProps) {
  const [heading, setHeading] = useState(0);
  const [sensorActive, setSensorActive] = useState(false);

  useEffect(() => {
    if (!sensorActive) return;
    const handler = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setHeading(Math.round(webkitHeading));
      } else if (typeof event.alpha === 'number') {
        setHeading(Math.round((360 - event.alpha) % 360));
      }
    };
    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [sensorActive]);

  const enableSensor = async () => {
    const dev = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof dev?.requestPermission === 'function') {
      try {
        const res = await dev.requestPermission();
        if (res === 'granted') setSensorActive(true);
      } catch {
        setSensorActive(false);
      }
    } else {
      setSensorActive((prev) => !prev);
    }
  };

  const currentDir = getDirectionFromHeading(heading);
  const goodMatch = cungPhi.goodDirections.find((d) => d.direction === currentDir);
  const badMatch = cungPhi.badDirections.find((d) => d.direction === currentDir);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">
            Cung {cungPhi.cung} ({cungPhi.element})
          </p>
          <p className="text-xs text-muted">{cungPhi.group}</p>
        </div>
        <button
          type="button"
          onClick={enableSensor}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full card-alt text-accent"
        >
          <Compass className="w-4 h-4" />
          {sensorActive ? 'Đang dùng cảm biến' : 'Bật la bàn cảm biến'}
        </button>
      </div>

      {/* Interactive SVG Compass */}
      <div className="flex flex-col items-center">
        <div className="relative w-64 h-64">
          {/* Fixed top pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10 w-0 h-0 border-l-[8px] border-r-[8px] border-b-[14px] border-l-transparent border-r-transparent border-b-[var(--accent)]" />

          <svg
            viewBox="0 0 240 240"
            className="w-full h-full transition-transform duration-150"
            style={{ transform: `rotate(${-heading}deg)` }}
          >
            <circle cx="120" cy="120" r="108" fill="var(--surface)" stroke="var(--border)" strokeWidth="3" />
            <circle cx="120" cy="120" r="78" fill="none" stroke="var(--border)" strokeDasharray="4 4" strokeWidth="1.5" />

            {DIRECTIONS.map((d) => {
              const rad = ((d.angle - 90) * Math.PI) / 180;
              const x = 120 + Math.cos(rad) * 90;
              const y = 120 + Math.sin(rad) * 90;
              const isGood = cungPhi.goodDirections.some((g) => g.direction === d.label);
              return (
                <g key={d.label}>
                  <circle
                    cx={x}
                    cy={y}
                    r="14"
                    fill={isGood ? 'var(--good-bg)' : 'var(--bad-bg)'}
                    stroke={isGood ? 'var(--good)' : 'var(--bad)'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={isGood ? 'var(--good)' : 'var(--bad)'}
                  >
                    {d.short}
                  </text>
                </g>
              );
            })}

            {/* Center needle */}
            <polygon points="120,66 112,120 128,120" fill="var(--accent)" />
            <polygon points="120,174 112,120 128,120" fill="var(--muted)" />
            <circle cx="120" cy="120" r="7" fill="var(--surface)" stroke="var(--text)" strokeWidth="2" />
          </svg>
        </div>

        <div className="w-full mt-3 px-2">
          <label className="flex justify-between text-xs text-muted mb-1">
            <span>Xoay thủ công để xem hướng</span>
            <span className="font-semibold text-[var(--text)]">
              {heading}° — {currentDir}
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={359}
            value={heading}
            onChange={(e) => setHeading(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>
      </div>

      {/* Current heading interpretation */}
      <div
        className="rounded-xl p-3 text-sm"
        style={{
          backgroundColor: goodMatch ? 'var(--good-bg)' : 'var(--bad-bg)',
          color: goodMatch ? 'var(--good)' : 'var(--bad)'
        }}
      >
        <p className="font-bold">
          Hướng {currentDir}: {goodMatch ? `TỐT — ${goodMatch.star}` : `XẤU — ${badMatch?.star}`}
        </p>
        <p className="text-xs opacity-90 mt-0.5">
          {goodMatch ? goodMatch.meaning : badMatch?.meaning}
        </p>
      </div>
    </div>
  );
}
