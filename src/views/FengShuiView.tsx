import { useMemo, useState } from 'react';
import {
  Activity,
  Compass,
  HeartHandshake,
  Home,
  Sparkles,
  Star,
  UserPlus,
  Users
} from 'lucide-react';
import { BiorhythmChart } from '../components/BiorhythmChart.tsx';
import { CompassView } from '../components/CompassView.tsx';
import { computeBiorhythm } from '../core/biorhythm.ts';
import { getYearCanChi, getYearNapAm } from '../core/canchi.ts';
import {
  checkAgeCompatibility,
  checkHouseBuilding,
  getAnnualStar,
  getCungPhi
} from '../core/fengshui.ts';
import { getTodaySolar } from '../core/lunar.ts';
import type { Gender, UserProfile } from '../core/types.ts';
import { drawRandomFortune, type FortuneHexagram } from '../data/iching.ts';

type SubTab = 'compat' | 'house' | 'compass' | 'star' | 'bio' | 'fortune' | 'profiles';

interface FengShuiViewProps {
  profiles: UserProfile[];
  defaultProfileId?: string;
  onAddProfile: (profile: UserProfile) => void;
  onDeleteProfile: (id: string) => void;
  onSetDefaultProfile: (id: string) => void;
}

export function FengShuiView({
  profiles,
  defaultProfileId,
  onAddProfile,
  onDeleteProfile,
  onSetDefaultProfile
}: FengShuiViewProps) {
  const today = getTodaySolar();
  const defaultProfile = profiles.find((p) => p.id === defaultProfileId) ?? profiles[0];

  const [subTab, setSubTab] = useState<SubTab>('compat');
  const [yearA, setYearA] = useState(defaultProfile?.birthYear ?? 1995);
  const [yearB, setYearB] = useState(1997);
  const [gender, setGender] = useState<Gender>(defaultProfile?.gender ?? 'male');
  const [buildYear, setBuildYear] = useState(today.year);
  const [birthDateInput, setBirthDateInput] = useState(
    defaultProfile
      ? `${defaultProfile.birthYear}-${String(defaultProfile.birthMonth).padStart(2, '0')}-${String(defaultProfile.birthDay).padStart(2, '0')}`
      : '1995-05-15'
  );
  const [fortune, setFortune] = useState<FortuneHexagram | null>(null);

  // New profile form
  const [newName, setNewName] = useState('');
  const [newBirth, setNewBirth] = useState('1995-01-01');
  const [newGender, setNewGender] = useState<Gender>('male');

  const compat = useMemo(() => checkAgeCompatibility(yearA, yearB), [yearA, yearB]);
  const houseCheck = useMemo(() => checkHouseBuilding(yearA, buildYear), [yearA, buildYear]);
  const cungPhi = useMemo(() => getCungPhi(yearA, gender), [yearA, gender]);
  const annualStar = useMemo(() => getAnnualStar(yearA, today.year, gender), [yearA, today.year, gender]);

  const biorhythm = useMemo(() => {
    const [y, m, d] = birthDateInput.split('-').map(Number);
    if (!y || !m || !d) return null;
    return computeBiorhythm({ day: d, month: m, year: y }, today);
  }, [birthDateInput, today]);

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const [y, m, d] = newBirth.split('-').map(Number);
    if (!y || !m || !d) return;
    const profile: UserProfile = {
      id: `pf-${Date.now()}`,
      name: newName.trim(),
      birthYear: y,
      birthMonth: m,
      birthDay: d,
      gender: newGender,
      relation: 'family'
    };
    onAddProfile(profile);
    setNewName('');
  };

  const tabs: { key: SubTab; label: string; icon: typeof HeartHandshake }[] = [
    { key: 'compat', label: 'Hợp tuổi', icon: HeartHandshake },
    { key: 'house', label: 'Làm nhà', icon: Home },
    { key: 'compass', label: 'La bàn', icon: Compass },
    { key: 'star', label: 'Sao hạn', icon: Star },
    { key: 'bio', label: 'Sinh học', icon: Activity },
    { key: 'fortune', label: 'Gieo quẻ', icon: Sparkles },
    { key: 'profiles', label: 'Hồ sơ', icon: Users }
  ];

  return (
    <div className="space-y-4">
      {/* Sub-navigation pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setSubTab(t.key)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-white border-transparent'
                  : 'card-surface border-theme'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Quick year selector (shared across most sub-tabs) */}
      {subTab !== 'profiles' && subTab !== 'fortune' && (
        <div className="card-surface rounded-2xl p-3 flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[110px]">
            <label className="text-[10px] text-muted block">Năm sinh (người 1)</label>
            <input
              type="number"
              min={1920}
              max={2050}
              value={yearA}
              onChange={(e) => setYearA(Number(e.target.value) || 1990)}
              className="w-full font-bold text-sm bg-transparent border-b border-theme py-0.5 outline-none"
            />
          </div>
          <div className="text-[11px] font-semibold text-accent">
            {getYearCanChi(yearA).text} • {getYearNapAm(yearA).element}
          </div>
          <div className="flex gap-1 ml-auto">
            {(['male', 'female'] as Gender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                  gender === g ? 'bg-[var(--accent)] text-white' : 'card-alt text-muted'
                }`}
              >
                {g === 'male' ? 'Nam' : 'Nữ'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 1. Hợp tuổi hợp mệnh */}
      {subTab === 'compat' && (
        <div className="card-surface rounded-3xl p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] text-muted">Năm sinh người 1</span>
              <input
                type="number"
                value={yearA}
                onChange={(e) => setYearA(Number(e.target.value) || 1990)}
                className="mt-1 w-full rounded-xl border border-theme card-surface px-3 py-2 text-sm font-bold"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-muted">Năm sinh người 2</span>
              <input
                type="number"
                value={yearB}
                onChange={(e) => setYearB(Number(e.target.value) || 1992)}
                className="mt-1 w-full rounded-xl border border-theme card-surface px-3 py-2 text-sm font-bold"
              />
            </label>
          </div>

          <div className="rounded-2xl card-alt p-4 text-center space-y-1">
            <div className="text-xs text-muted font-semibold uppercase">Điểm tương hợp</div>
            <div className="text-4xl font-extrabold text-accent">{compat.totalScore}/100</div>
            <div className="text-sm font-bold">{compat.verdict}</div>
            <p className="text-xs text-muted pt-1 leading-relaxed">{compat.advice}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl p-2.5 border border-theme">
              <div className="font-bold text-accent">{compat.canChiA} ({yearA})</div>
              <div className="mt-0.5">{compat.napAmA.name}</div>
              <div className="text-[11px] text-muted">{compat.napAmA.meaning}</div>
            </div>
            <div className="rounded-xl p-2.5 border border-theme">
              <div className="font-bold text-accent">{compat.canChiB} ({yearB})</div>
              <div className="mt-0.5">{compat.napAmB.name}</div>
              <div className="text-[11px] text-muted">{compat.napAmB.meaning}</div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            {[
              { label: 'Ngũ hành Nạp Âm (40%)', res: compat.elementResult },
              { label: 'Thiên Can (30%)', res: compat.canResult },
              { label: 'Địa Chi (30%)', res: compat.chiResult }
            ].map((row) => (
              <div key={row.label} className="rounded-xl p-3 border border-theme flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold">{row.label}: {row.res.relation}</div>
                  <div className="text-[11px] text-muted mt-0.5">{row.res.detail}</div>
                </div>
                <span className="font-extrabold text-accent shrink-0">{row.res.score}đ</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Xem tuổi làm nhà */}
      {subTab === 'house' && (
        <div className="card-surface rounded-3xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold">Xem tuổi làm nhà (Tam Tai – Kim Lâu – Hoang Ốc)</h3>
              <p className="text-[11px] text-muted">Tuổi mụ: {houseCheck.tuoiMu}</p>
            </div>
            <label className="text-xs">
              <span className="text-muted mr-1">Năm xây:</span>
              <input
                type="number"
                value={buildYear}
                onChange={(e) => setBuildYear(Number(e.target.value) || today.year)}
                className="w-20 rounded-lg border border-theme card-surface px-2 py-1 font-bold text-xs"
              />
            </label>
          </div>

          <div
            className="rounded-2xl p-3.5 text-center"
            style={{
              backgroundColor: houseCheck.overallGood ? 'var(--good-bg)' : 'var(--warn-bg)',
              color: houseCheck.overallGood ? 'var(--good)' : 'var(--warn)'
            }}
          >
            <div className="text-base font-extrabold">
              {houseCheck.overallGood ? '✓ NĂM ĐẸP ĐỂ XÂY / MUA NHÀ' : '⚠ NÊN CÂN NHẮC / MƯỢN TUỔI'}
            </div>
            <p className="text-xs mt-1 opacity-90">{houseCheck.advice}</p>
          </div>

          <div className="space-y-2 text-xs">
            {[
              { title: 'Tam Tai', bad: houseCheck.tamTai.bad, detail: houseCheck.tamTai.detail },
              { title: 'Kim Lâu', bad: houseCheck.kimLau.bad, detail: houseCheck.kimLau.detail },
              { title: 'Hoang Ốc', bad: houseCheck.hoangOc.bad, detail: houseCheck.hoangOc.detail }
            ].map((item) => (
              <div key={item.title} className="rounded-xl p-3 border border-theme flex justify-between items-start gap-2">
                <div>
                  <div className="font-bold">{item.title}</div>
                  <div className="text-[11px] text-muted mt-0.5">{item.detail}</div>
                </div>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: item.bad ? 'var(--bad-bg)' : 'var(--good-bg)',
                    color: item.bad ? 'var(--bad)' : 'var(--good)'
                  }}
                >
                  {item.bad ? 'Phạm' : 'Không phạm'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. La bàn phong thủy & Cung phi */}
      {subTab === 'compass' && (
        <div className="card-surface rounded-3xl p-4 space-y-4">
          <CompassView cungPhi={cungPhi} />
          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-theme">
            <div>
              <div className="font-bold mb-1" style={{ color: 'var(--good)' }}>4 Hướng tốt</div>
              {cungPhi.goodDirections.map((d) => (
                <div key={d.direction} className="py-0.5">
                  <b>{d.direction}</b> ({d.star})
                </div>
              ))}
            </div>
            <div>
              <div className="font-bold mb-1" style={{ color: 'var(--bad)' }}>4 Hướng xấu</div>
              {cungPhi.badDirections.map((d) => (
                <div key={d.direction} className="py-0.5">
                  <b>{d.direction}</b> ({d.star})
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Sao hạn năm (Cửu Diệu) */}
      {subTab === 'star' && (
        <div className="card-surface rounded-3xl p-4 space-y-3 text-center">
          <div className="text-xs text-muted uppercase font-semibold">
            Sao chiếu mệnh năm {today.year} ({gender === 'male' ? 'Nam' : 'Nữ'} • {annualStar.tuoiMu} tuổi mụ)
          </div>
          <div className="text-3xl font-extrabold text-accent">Sao {annualStar.star}</div>
          <span
            className="inline-block text-xs font-bold px-3 py-1 rounded-full"
            style={{
              backgroundColor:
                annualStar.rating === 'Tốt'
                  ? 'var(--good-bg)'
                  : annualStar.rating === 'Xấu'
                  ? 'var(--bad-bg)'
                  : 'var(--warn-bg)',
              color:
                annualStar.rating === 'Tốt'
                  ? 'var(--good)'
                  : annualStar.rating === 'Xấu'
                  ? 'var(--bad)'
                  : 'var(--warn)'
            }}
          >
            Tính chất: {annualStar.rating}
          </span>
          <p className="text-sm leading-relaxed pt-1">{annualStar.meaning}</p>
          <div className="rounded-xl card-alt p-3 text-xs">
            Màu sắc hợp mệnh / may mắn: <b>{annualStar.luckyColor}</b>
          </div>
        </div>
      )}

      {/* 5. Nhịp sinh học */}
      {subTab === 'bio' && (
        <div className="card-surface rounded-3xl p-4 space-y-3">
          <label className="block">
            <span className="text-xs text-muted">Chọn ngày sinh dương lịch</span>
            <input
              type="date"
              value={birthDateInput}
              onChange={(e) => setBirthDateInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-theme card-surface px-3 py-2 text-sm font-bold"
            />
          </label>
          {biorhythm && <BiorhythmChart data={biorhythm} />}
        </div>
      )}

      {/* 6. Gieo quẻ đầu ngày */}
      {subTab === 'fortune' && (
        <div className="card-surface rounded-3xl p-5 text-center space-y-4">
          <h3 className="text-base font-bold">Gieo quẻ / Xâm đầu ngày</h3>
          <p className="text-xs text-muted">
            Tĩnh tâm suy nghĩ một điều tích cực, rồi nhấn nút bên dưới để nhận lời khuyên tham khảo.
          </p>
          <button
            type="button"
            onClick={() => setFortune(drawRandomFortune())}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--accent)] text-white font-bold text-sm shadow-md hover:opacity-90"
          >
            <Sparkles className="w-4 h-4" /> {fortune ? 'Gieo lại quẻ khác' : 'Gieo quẻ ngay'}
          </button>

          {fortune && (
            <div className="rounded-2xl card-alt p-4 text-left space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-sm text-accent">
                  Số {fortune.number}: {fortune.title}
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/70 text-[var(--accent)]">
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
      )}

      {/* 7. Hồ sơ bản thân & người thân */}
      {subTab === 'profiles' && (
        <div className="card-surface rounded-3xl p-4 space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-accent" /> Hồ sơ bản thân & người thân
          </h3>
          <p className="text-xs text-muted">
            Lưu 1 lần để trang <b>Hôm nay</b> tự động báo ngày này hợp hay xung với tuổi mặc định.
          </p>

          <form onSubmit={handleCreateProfile} className="space-y-2.5 p-3 rounded-2xl card-alt">
            <input
              type="text"
              placeholder="Tên gọi (vd: Tôi, Vợ, Bố...)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-xl border border-theme card-surface px-3 py-2 text-xs font-semibold"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={newBirth}
                onChange={(e) => setNewBirth(e.target.value)}
                className="rounded-xl border border-theme card-surface px-2.5 py-2 text-xs font-semibold"
              />
              <select
                value={newGender}
                onChange={(e) => setNewGender(e.target.value as Gender)}
                className="rounded-xl border border-theme card-surface px-2.5 py-2 text-xs font-semibold"
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
            >
              Thêm hồ sơ
            </button>
          </form>

          <div className="space-y-2">
            {profiles.length === 0 ? (
              <p className="text-xs text-muted text-center py-2">Chưa có hồ sơ nào.</p>
            ) : (
              profiles.map((p) => {
                const isDef = p.id === (defaultProfileId ?? profiles[0]?.id);
                const na = getYearNapAm(p.birthYear);
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                      isDef ? 'border-[var(--accent)] bg-[var(--surface-alt)]' : 'border-theme'
                    }`}
                  >
                    <div className="text-xs">
                      <div className="font-bold">
                        {p.name} ({p.birthYear}) {isDef && <span className="text-accent">• Mặc định</span>}
                      </div>
                      <div className="text-[11px] text-muted">
                        {getYearCanChi(p.birthYear).text} • {na.name} • {p.gender === 'male' ? 'Nam' : 'Nữ'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {!isDef && (
                        <button
                          type="button"
                          onClick={() => onSetDefaultProfile(p.id)}
                          className="text-[11px] font-semibold px-2 py-1 rounded-lg card-surface border border-theme"
                        >
                          Chọn
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(p.id)}
                        className="text-[11px] font-semibold px-2 py-1 rounded-lg text-rose-600"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
