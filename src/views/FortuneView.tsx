import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { drawRandomFortune, type FortuneHexagram } from '../data/iching.ts';

export function FortuneView() {
  const [fortune, setFortune] = useState<FortuneHexagram | null>(null);

  return (
    <div className="space-y-4 -mx-3.5 -mt-3.5">
      <div className="accent-header px-4 py-3.5 text-center shadow-sm">
        <h2 className="text-base font-extrabold text-amber-200 flex items-center justify-center gap-1.5">
          <Sparkles className="w-5 h-5" /> Gieo Quẻ / Xin Xăm
        </h2>
      </div>

      <div className="px-3.5 pb-4">
        <div className="card-surface rounded-3xl p-6 text-center space-y-4 shadow-sm">
          <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 to-rose-500 flex items-center justify-center shadow-lg">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-lg font-extrabold">Xin Xăm Đầu Ngày</h3>
          <p className="text-xs text-muted leading-relaxed">
            Hãy tĩnh tâm nghĩ về một điều tích cực, rồi bấm nút bên dưới để rút một quẻ tham khảo.
          </p>
          <button
            type="button"
            onClick={() => setFortune(drawRandomFortune())}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white font-bold text-sm shadow-md active:scale-95 transition-transform"
          >
            <Sparkles className="w-4 h-4" /> {fortune ? 'Xin lại quẻ khác' : 'Lắc ống xăm'}
          </button>

          {fortune && (
            <div className="rounded-2xl card-alt p-4 text-left space-y-2.5 mt-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-sm text-accent">
                  Số {fortune.number}: {fortune.title}
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[var(--accent)] shrink-0">
                  {fortune.level}
                </span>
              </div>
              <p className="font-serif italic text-sm whitespace-pre-line border-l-2 border-[var(--accent)] pl-3 py-0.5">
                {fortune.poem}
              </p>
              <p className="text-xs leading-relaxed">
                <b>Giải nghĩa:</b> {fortune.interpretation}
              </p>
              <p className="text-xs leading-relaxed">
                <b>Lời khuyên:</b> {fortune.advice}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
