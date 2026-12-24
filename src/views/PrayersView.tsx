import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { PRAYERS } from '../data/prayers.ts';

export function PrayersView() {
  const [query, setQuery] = useState('');
  const [openPrayerId, setOpenPrayerId] = useState<string | null>(null);
  const [fontScale, setFontScale] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRAYERS;
    return PRAYERS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    );
  }, [query]);

  const active = PRAYERS.find((p) => p.id === openPrayerId) ?? null;

  return (
    <div className="space-y-3 -mx-3.5 -mt-3.5">
      <div className="accent-header px-4 py-3.5 text-center shadow-sm">
        <h2 className="text-base font-extrabold text-amber-200 flex items-center justify-center gap-1.5">
          <BookOpen className="w-5 h-5" /> Kho Văn Khấn Cổ Truyền
        </h2>
      </div>

      <div className="px-3.5 pb-4 space-y-3">
        {!active ? (
          <>
            <div className="relative">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm bài văn khấn (rằm, giỗ, khai trương...)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-2xl border border-theme card-surface pl-9 pr-3 py-2.5 text-xs"
              />
            </div>

            <div className="space-y-2.5">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setOpenPrayerId(p.id)}
                  className="w-full text-left card-surface rounded-2xl p-4 shadow-sm hover:bg-[var(--surface-alt)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{p.title}</span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full card-alt text-accent shrink-0">
                      {p.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-1">{p.summary}</p>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="card-surface rounded-3xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setOpenPrayerId(null)}
                className="text-xs font-bold text-accent"
              >
                ← Danh sách văn khấn
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFontScale((s) => Math.max(0.85, s - 0.15))}
                  className="px-2.5 py-1 rounded-lg card-alt text-xs font-bold"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontScale((s) => Math.min(1.6, s + 0.15))}
                  className="px-2.5 py-1 rounded-lg card-alt text-xs font-bold"
                >
                  A+
                </button>
              </div>
            </div>
            <h3 className="text-base font-bold text-accent">{active.title}</h3>
            <div
              className="font-serif whitespace-pre-line leading-relaxed pt-1"
              style={{ fontSize: `${fontScale * 0.95}rem` }}
            >
              {active.content}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
