import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Target,
  Timer,
  UserCheck,
} from 'lucide-react';
import {
  GOLONGAN_BUJUK,
  lariThresholdForScore,
  MAX_AGE,
  MIN_AGE,
  pullUpThresholdForScore,
  pushUpThresholdForScore,
  shuttleThresholdForScore,
  sitUpThresholdForScore,
} from '../data/garjasScoring';
import {
  GarjasEvaluation,
  GarjasInput,
  Gender,
  ItemScoreDetail,
} from '../types/garjas';
import { GarjasRadarChart } from './GarjasRadarChart';
import { PrintBlangkoModal, PrintBlangkoSheet } from './PrintBlangkoModal';
import { ScoreGauge } from './ScoreGauge';

interface KalkulatorViewProps {
  input: GarjasInput;
  evaluation: GarjasEvaluation;
  onChange: (next: GarjasInput) => void;
  onReset: () => void;
  onSaveHistory: () => void;
  onOpenNorma: () => void;
  onGoToTimer: (mode: '12min' | '1min' | 'stopwatch') => void;
}

const PREDIKAT_BANDS = [
  { code: 'KS', label: '0–20', min: 0, max: 20 },
  { code: 'K', label: '21–40', min: 21, max: 40 },
  { code: 'C', label: '41–60', min: 41, max: 60 },
  { code: 'B', label: '61–80', min: 61, max: 80 },
  { code: 'BS', label: '81–100', min: 81, max: 100 },
] as const;

const ScoreBar: React.FC<{
  hasValue: boolean;
  score: number;
  isNilaiMati: boolean;
}> = ({ hasValue, score, isNilaiMati }) => {
  const pct = hasValue ? Math.max(0, Math.min(100, score)) : 0;
  const barColor = !hasValue
    ? 'bg-transparent'
    : isNilaiMati
      ? 'bg-[#E27D5B]'
      : score >= 61
        ? 'bg-[#92BA52]'
        : 'bg-[#D6B36A]';

  return (
    <div
      className="relative h-1.5 w-full bg-[#17211B] rounded-full overflow-hidden mt-2.5"
      aria-hidden="true"
    >
      <div
        className={`h-full rounded-full transition-all duration-200 ease-out ${barColor}`}
        style={{ width: `${pct}%` }}
      />
      <span
        className="absolute top-0 bottom-0 w-px bg-[#E27D5B]/55"
        style={{ left: '41%' }}
      />
      <span
        className="absolute top-0 bottom-0 w-px bg-white/55"
        style={{ left: '61%' }}
      />
    </div>
  );
};

const ItemHintLine: React.FC<{
  detail?: ItemScoreDetail;
  compact?: boolean;
}> = ({ detail, compact = false }) => {
  if (!detail) return null;
  const marginClass = compact ? '' : 'mt-1.5';
  if (detail.gapHint) {
    const toneClass = detail.isNilaiMati
      ? 'text-[#E88468]'
      : detail.score >= 61
        ? 'text-[#9CC062]'
        : 'text-[#D6B36A]';
    return (
      <p className={`text-[11px] font-medium ${marginClass} ${toneClass}`}>
        {detail.gapHint}
      </p>
    );
  }
  return (
    <p className={`text-[11px] text-[#78877D] ${marginClass}`}>
      Lulus (61): {detail.target61} · Maks (100): {detail.target100}
    </p>
  );
};

const QuickSnapRow: React.FC<{
  detail?: ItemScoreDetail;
  onSnap: (targetScore: number) => void;
}> = ({ detail, onSnap }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
    <div className="min-w-0 flex-1">
      <ItemHintLine detail={detail} compact />
    </div>
    <div
      className="inline-flex items-center gap-1 shrink-0"
      role="group"
      aria-label="Target cepat skor"
    >
      {[61, 81, 100].map((target) => {
        const isMatched =
          detail && detail.rawDisplay !== '—' && detail.score === target;
        return (
          <button
            key={target}
            type="button"
            onClick={() => onSnap(target)}
            title={`Setel ke ambang skor ${target}`}
            className={`min-h-[32px] px-2 rounded-lg text-[11px] font-mono-tabular font-semibold border transition-colors whitespace-nowrap ${
              isMatched
                ? target === 100
                  ? 'bg-[#D4AF37]/18 border-[#D4AF37]/70 text-[#F4E3A2]'
                  : 'bg-[#567A2C]/30 border-[#8FB84C] text-[#E6F1CE]'
                : 'bg-[#070B08] border-[#1F2C21] text-[#8E9F91] hover:border-[#3A4E3C] hover:text-white'
            }`}
          >
            {target}
          </button>
        );
      })}
    </div>
  </div>
);

export const KalkulatorView: React.FC<KalkulatorViewProps> = ({
  input,
  evaluation,
  onChange,
  onReset,
  onSaveHistory,
  onOpenNorma,
  onGoToTimer,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [summaryTab, setSummaryTab] = useState<'radar' | 'bars'>('radar');
  const [isBlangkoOpen, setIsBlangkoOpen] = useState(false);
  const [soldierPhotoUrl, setSoldierPhotoUrl] = useState<string | null>(null);
  const [showIdentity, setShowIdentity] = useState(() =>
    Boolean(
      input.nama.trim() ||
        input.pangkat.trim() ||
        input.nrp.trim() ||
        input.satuanKompi.trim(),
    ),
  );

  const hasIdentity = Boolean(
    input.nama.trim() ||
      input.pangkat.trim() ||
      input.nrp.trim() ||
      input.satuanKompi.trim(),
  );

  const clearIdentity = () => {
    onChange({
      ...input,
      nama: '',
      pangkat: '',
      nrp: '',
      satuanKompi: '',
    });
  };

  const updateField = <K extends keyof GarjasInput>(
    key: K,
    value: GarjasInput[K],
  ) => {
    onChange({ ...input, [key]: value });
  };

  const handleAgeStep = (delta: number) => {
    const nextAge = Math.max(
      MIN_AGE,
      Math.min(MAX_AGE, (input.age || MIN_AGE) + delta),
    );
    updateField('age', nextAge);
  };

  const adjustNumericField = (
    key:
      | 'lariMeter'
      | 'pullUpReps'
      | 'sitUpReps'
      | 'pushUpReps'
      | 'shuttleDetik',
    delta: number,
    min: number,
    max: number,
    decimals = 0,
    fallbackDefault = 0,
  ) => {
    const current = Number(input[key].replace(',', '.'));
    const base =
      input[key].trim() !== '' && Number.isFinite(current)
        ? current
        : fallbackDefault;
    const next = Math.max(min, Math.min(max, base + delta));
    updateField(
      key,
      decimals > 0 ? next.toFixed(decimals) : String(Math.round(next)),
    );
  };

  const applyScorePreset = (targetScore: number, label: string) => {
    const g = input.gender;
    const a = input.age;
    onChange({
      ...input,
      lariMeter: String(lariThresholdForScore(targetScore, g, a)),
      pullUpReps: String(pullUpThresholdForScore(targetScore, g, a)),
      sitUpReps: String(sitUpThresholdForScore(targetScore, g, a)),
      pushUpReps: String(pushUpThresholdForScore(targetScore, g, a)),
      shuttleDetik: shuttleThresholdForScore(targetScore, g, a).toFixed(1),
      renangDetik: input.useRenang
        ? targetScore >= 85
          ? '01:04'
          : '01:28'
        : input.renangDetik,
      catatan: label,
    });
  };

  const handleSave = () => {
    if (!evaluation.isComplete) return;
    onSaveHistory();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleCopyReport = async () => {
    if (!evaluation.isComplete) return;
    const pullName = input.gender === 'pria' ? 'Pull Up' : 'Chinning';
    const tanggalUji = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    const identityLines: string[] = [];
    if (input.nama.trim()) identityLines.push(`Nama: *${input.nama.trim()}*`);
    if (input.pangkat.trim() || input.nrp.trim()) {
      const pangkatPart = input.pangkat.trim() || '-';
      const nrpPart = input.nrp.trim() ? `NRP ${input.nrp.trim()}` : '';
      identityLines.push(
        `Pangkat/NRP: ${[pangkatPart, nrpPart].filter(Boolean).join(' · ')}`,
      );
    }
    if (input.satuanKompi.trim()) {
      identityLines.push(`Kompi/Ton: ${input.satuanKompi.trim()}`);
    }

    const lines = [
      '*BLANGKO NILAI GARJAS — YONIF TP 859/RBK*',
      `Tanggal: ${tanggalUji}`,
      ...identityLines,
      `Kategori: ${input.gender === 'pria' ? 'Pria' : 'Wanita (Kowad)'} | Usia ${input.age} Thn (${evaluation.ageGroup.label})`,
      ...(input.catatan.trim() ? [`Kegiatan: ${input.catatan.trim()}`] : []),
      '',
      `1. Lari 12 Menit: ${input.lariMeter} m → Skor *${evaluation.nilaiA}*`,
      `2. ${pullName}: ${input.pullUpReps} rep → Skor *${evaluation.nilaiPullUp}*`,
      `3. Sit Up: ${input.sitUpReps} rep → Skor *${evaluation.nilaiSitUp}*`,
      `4. Push Up: ${input.pushUpReps} rep → Skor *${evaluation.nilaiPushUp}*`,
      `5. Shuttle Run: ${input.shuttleDetik} dtk → Skor *${evaluation.nilaiShuttle}*`,
      `Rata-rata B: ${evaluation.rataRataB.toFixed(2)} | Nilai Dasar: ${evaluation.nilaiDasar.toFixed(2)}`,
      ...(evaluation.useRenang && evaluation.nilaiRenang !== null
        ? [
            `6. Renang 50m: ${input.renangDetik} → Skor *${evaluation.nilaiRenang}*`,
          ]
        : []),
      '',
      `Nilai Akhir: *${evaluation.nilaiAkhir.toFixed(2)}* (${evaluation.predikat.label} / ${evaluation.predikat.code})`,
      `Status: *${evaluation.isLulus ? 'LULUS' : 'TIDAK LULUS'}*`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2400);
    } catch {
      // Clipboard fallback if restricted
    }
  };

  const getScoreDetail = (key: string) =>
    evaluation.items.find((i) => i.key === key);

  const lariDetail = getScoreDetail('lari');
  const pullDetail = getScoreDetail('pullUp');
  const sitDetail = getScoreDetail('sitUp');
  const pushDetail = getScoreDetail('pushUp');
  const shuttleDetail = getScoreDetail('shuttle');
  const renangDetail = getScoreDetail('renang');

  const coachingTip = useMemo(() => {
    const filled = evaluation.items.filter((item) => item.rawDisplay !== '—');
    if (filled.length === 0) return null;

    const weakest = [...filled].sort((a, b) => a.score - b.score)[0];
    if (weakest.isNilaiMati) {
      return `Prioritas utama: tingkatkan ${weakest.label} (skor ${weakest.score}) melewati batas aman 41 agar terhindar dari Nilai Mati.`;
    }
    if (weakest.score < 61) {
      return `Fokus latihan: ${weakest.label} masih di skor ${weakest.score}. Kejar target minimal ${weakest.target61} untuk mencapai standar lulus 61.`;
    }
    if (evaluation.nilaiAkhir < 81) {
      return `Seluruh item aman di atas 61. Dorong ${weakest.label} (skor ${weakest.score}) mendekati ${weakest.target100} untuk meraih predikat Baik Sekali.`;
    }
    return `Performa prima di seluruh materi Garjas dengan capaian rata-rata di atas 81 (Baik Sekali).`;
  }, [evaluation]);

  const renderScoreText = (
    hasValue: boolean,
    score: number,
    isNilaiMati: boolean,
  ) => {
    if (!hasValue) {
      return (
        <span className="text-xs font-mono-tabular text-[#5D6B62]">
          Skor —
        </span>
      );
    }
    if (isNilaiMati) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E88468]">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span className="font-mono-tabular">{score}</span>
          <span>· Nilai Mati</span>
        </span>
      );
    }
    return (
      <span
        className={`text-xs font-semibold font-mono-tabular ${
          score >= 61 ? 'text-[#A8C66C]' : 'text-[#D6B36A]'
        }`}
      >
        Skor {score} / 100
      </span>
    );
  };

  const surfaceClass =
    'bg-[#09130C]/78 backdrop-blur-[3px] border border-[#223527] hover:border-[#32513A] rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.045)] transition-colors';

  const inputWellClass =
    'bg-[#080D0A] border border-[#212E26] rounded-xl font-mono-tabular text-base text-[#F3F6F4] placeholder:text-[#4B5951] focus:outline-none focus:border-[#8DB550] focus:ring-2 focus:ring-[#8DB550]/20 transition-all';

  return (
    <>
      <div className="no-print space-y-5">
      {/* Mobile Live Score Strip: langsung terlihat tanpa scroll ke bawah */}
      <div className="lg:hidden bg-[#111814]/95 border border-[#233028] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#8D9C92] truncate">
            {evaluation.ageGroup.label} ·{' '}
            {input.gender === 'pria' ? 'Pria' : 'Wanita'}
          </p>
          <div className="flex items-baseline gap-2.5 mt-0.5">
            <span className="font-mono-tabular text-2xl font-bold text-[#F3F6F4]">
              {evaluation.nilaiAkhir.toFixed(2)}
            </span>
            <span
              className={`text-xs font-bold tracking-wide ${
                !evaluation.isComplete
                  ? 'text-[#8D9C92]'
                  : evaluation.isLulus
                    ? 'text-[#A8C66C]'
                    : 'text-[#E88468]'
              }`}
            >
              {!evaluation.isComplete
                ? 'Belum Lengkap'
                : evaluation.isLulus
                  ? 'LULUS'
                  : 'TIDAK LULUS'}
            </span>
          </div>
        </div>
        <a
          href="#evaluasi-garjas"
          className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 bg-[#080D0A] border border-[#233028] rounded-xl text-xs font-semibold text-[#A8C66C] whitespace-nowrap shrink-0"
        >
          <span>Detail</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Form Input Garjas */}
        <div className="lg:col-span-7 space-y-5">
          {/* Bagian 01: Profil Peserta */}
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1D2821]">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#F3F6F4] flex items-baseline gap-2">
                  <span className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                    01
                  </span>
                  <span>Profil Peserta</span>
                </h2>
                <p className="text-xs text-[#8D9C92] mt-0.5">
                  {evaluation.ageGroup.label} ({evaluation.ageGroup.minAge}–
                  {evaluation.ageGroup.maxAge} Thn) · Tabel{' '}
                  {evaluation.ageGroup.subBracket} Thn ·{' '}
                  {input.gender === 'pria' ? 'Pria' : 'Wanita (Kowad)'}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenNorma}
                className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#A8C66C] hover:text-white bg-[#080D0A] border border-[#212E26] hover:border-[#394B40] rounded-xl transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>Tabel Norma</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
              {/* Jenis Kelamin */}
              <div>
                <label className="block text-xs font-medium text-[#A6B5AB] mb-2">
                  Jenis Kelamin
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#080D0A] border border-[#212E26] rounded-xl">
                  {(['pria', 'wanita'] as Gender[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateField('gender', g)}
                      className={`min-h-[44px] px-3 py-2 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                        input.gender === g
                          ? 'bg-[#567A2C] text-white shadow-sm'
                          : 'text-[#8E9F91] hover:text-white'
                      }`}
                    >
                      {g === 'pria' ? 'Pria' : 'Wanita'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Usia (18 - 47 tahun) */}
              <div>
                <label
                  htmlFor="input-usia"
                  className="block text-xs font-medium text-[#A6B5AB] mb-2"
                >
                  Usia ({MIN_AGE}–{MAX_AGE} Tahun)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAgeStep(-1)}
                    disabled={input.age <= MIN_AGE}
                    aria-label="Kurangi usia"
                    className="min-h-[46px] min-w-[46px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] rounded-xl text-[#E6ECE8] hover:border-[#3E5245] disabled:opacity-35 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="input-usia"
                    type="number"
                    min={MIN_AGE}
                    max={MAX_AGE}
                    value={input.age}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (Number.isNaN(val)) {
                        updateField('age', MIN_AGE);
                      } else {
                        updateField(
                          'age',
                          Math.max(MIN_AGE, Math.min(MAX_AGE, val)),
                        );
                      }
                    }}
                    className={`w-full min-h-[46px] px-3 text-center font-semibold ${inputWellClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => handleAgeStep(1)}
                    disabled={input.age >= MAX_AGE}
                    aria-label="Tambah usia"
                    className="min-h-[46px] min-w-[46px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] rounded-xl text-[#E6ECE8] hover:border-[#3E5245] disabled:opacity-35 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Pilihan Cepat Golongan I - VI */}
            <div className="mt-5 pt-4 border-t border-[#1D2821]">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <label className="text-xs font-medium text-[#A6B5AB]">
                  Golongan Umur (Bujuk TNI AD)
                </label>
                <span className="text-[11px] font-mono-tabular text-[#7D8C82]">
                  Aktif: {evaluation.ageGroup.label}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-1 bg-[#080D0A] border border-[#212E26] rounded-xl">
                {GOLONGAN_BUJUK.map((gol) => {
                  const isActive = evaluation.ageGroup.golongan === gol.golongan;
                  return (
                    <button
                      key={gol.golongan}
                      type="button"
                      onClick={() => updateField('age', gol.defaultAge)}
                      className={`min-h-[46px] px-1.5 py-1.5 flex flex-col items-center justify-center rounded-lg transition-all ${
                        isActive
                          ? 'bg-[#567A2C] text-white shadow-sm ring-1 ring-[#D4AF37]/40'
                          : 'text-[#8E9F91] hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-bold leading-tight whitespace-nowrap">
                        Gol {gol.roman}
                      </span>
                      <span
                        className={`text-[10px] font-mono-tabular mt-0.5 whitespace-nowrap ${
                          isActive ? 'text-white/90' : 'text-[#6D7C72]'
                        }`}
                      >
                        {gol.minAge}–{gol.maxAge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slider cepat rentang usia 18–47 */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] text-[#78877D] mb-2">
                <span>{MIN_AGE} thn (Gol I)</span>
                <span>Geser usia detail</span>
                <span>{MAX_AGE} thn (Gol VI)</span>
              </div>
              <input
                type="range"
                min={MIN_AGE}
                max={MAX_AGE}
                value={input.age}
                aria-label="Geser usia"
                onChange={(e) => updateField('age', Number(e.target.value))}
                className="tactical-range w-full"
              />
            </div>

            {/* Identitas Prajurit (Opsional untuk Blangko & Laporan WA) */}
            <div className="mt-5 pt-4 border-t border-[#1D2821]">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowIdentity((v) => !v)}
                  aria-expanded={showIdentity}
                  className="min-h-[40px] flex-1 flex items-center justify-between gap-2 text-left group"
                >
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6ECE8] group-hover:text-white transition-colors">
                      <UserCheck className="w-3.5 h-3.5 text-[#92BA52] shrink-0" />
                      <span>Identitas Prajurit</span>
                      <span className="font-normal text-[#7D8C82]">
                        (Opsional Blangko &amp; WA)
                      </span>
                    </span>
                    {!showIdentity && hasIdentity && (
                      <p className="text-[11px] text-[#A8C66C] truncate mt-0.5">
                        {[
                          input.pangkat.trim(),
                          input.nama.trim(),
                          input.nrp.trim() ? `NRP ${input.nrp.trim()}` : '',
                          input.satuanKompi.trim(),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8D9C92] group-hover:text-[#A8C66C] shrink-0">
                    <span>{showIdentity ? 'Tutup' : 'Isi Data'}</span>
                    {showIdentity ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
              </div>

              {showIdentity && (
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="input-nama"
                        className="block text-[11px] font-medium text-[#95A49A] mb-1"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="input-nama"
                        type="text"
                        maxLength={60}
                        placeholder="Contoh: Budi Santoso"
                        value={input.nama}
                        onChange={(e) => updateField('nama', e.target.value)}
                        className="w-full min-h-[42px] px-3 bg-[#080D0A] border border-[#212E26] focus:border-[#8DB550] rounded-xl text-sm text-[#F3F6F4] placeholder:text-[#4B5951] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="input-pangkat"
                        className="block text-[11px] font-medium text-[#95A49A] mb-1"
                      >
                        Pangkat / Korps
                      </label>
                      <input
                        id="input-pangkat"
                        type="text"
                        list="pangkat-tniad-options"
                        maxLength={32}
                        placeholder="Contoh: Pratu / Inf"
                        value={input.pangkat}
                        onChange={(e) => updateField('pangkat', e.target.value)}
                        className="w-full min-h-[42px] px-3 bg-[#080D0A] border border-[#212E26] focus:border-[#8DB550] rounded-xl text-sm text-[#F3F6F4] placeholder:text-[#4B5951] focus:outline-none transition-colors"
                      />
                      <datalist id="pangkat-tniad-options">
                        <option value="Prada / Inf" />
                        <option value="Pratu / Inf" />
                        <option value="Praka / Inf" />
                        <option value="Kopda / Inf" />
                        <option value="Koptu / Inf" />
                        <option value="Kopka / Inf" />
                        <option value="Serda / Inf" />
                        <option value="Sertu / Inf" />
                        <option value="Serka / Inf" />
                        <option value="Serma / Inf" />
                        <option value="Pelda / Inf" />
                        <option value="Peltu / Inf" />
                        <option value="Letda / Inf" />
                        <option value="Lettu / Inf" />
                        <option value="Kapten / Inf" />
                        <option value="Mayor / Inf" />
                      </datalist>
                    </div>
                    <div>
                      <label
                        htmlFor="input-nrp"
                        className="block text-[11px] font-medium text-[#95A49A] mb-1"
                      >
                        NRP
                      </label>
                      <input
                        id="input-nrp"
                        type="text"
                        inputMode="numeric"
                        maxLength={24}
                        placeholder="Contoh: 31200123450500"
                        value={input.nrp}
                        onChange={(e) => updateField('nrp', e.target.value)}
                        className="w-full min-h-[42px] px-3 bg-[#080D0A] border border-[#212E26] focus:border-[#8DB550] rounded-xl font-mono-tabular text-sm text-[#F3F6F4] placeholder:text-[#4B5951] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="input-kompi"
                        className="block text-[11px] font-medium text-[#95A49A] mb-1"
                      >
                        Kompi / Peleton / Jabatan
                      </label>
                      <input
                        id="input-kompi"
                        type="text"
                        maxLength={48}
                        placeholder="Contoh: Kipan A / Ton 1"
                        value={input.satuanKompi}
                        onChange={(e) =>
                          updateField('satuanKompi', e.target.value)
                        }
                        className="w-full min-h-[42px] px-3 bg-[#080D0A] border border-[#212E26] focus:border-[#8DB550] rounded-xl text-sm text-[#F3F6F4] placeholder:text-[#4B5951] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  {hasIdentity && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={clearIdentity}
                        className="text-[11px] font-medium text-[#8D9C92] hover:text-[#E88468] transition-colors"
                      >
                        Kosongkan Identitas
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Simulasi Cepat Target Skor */}
            <div className="no-print mt-5 pt-4 border-t border-[#1D2821] flex flex-wrap items-center justify-between gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#8D9C92]">
                <Sparkles className="w-3.5 h-3.5 text-[#A8C66C]" />
                <span>Isi target norma cepat:</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { score: 61, label: '61 · Lulus', note: 'Simulasi Target Lulus (61)' },
                  { score: 75, label: '75 · Aman', note: 'Simulasi Target Aman (75)' },
                  { score: 85, label: '85 · BS', note: 'Simulasi Baik Sekali (85)' },
                  { score: 95, label: '95 · Prima', note: 'Simulasi Target Prima (95)' },
                ].map((preset) => (
                  <button
                    key={preset.score}
                    type="button"
                    onClick={() => applyScorePreset(preset.score, preset.note)}
                    className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold bg-[#080D0A] hover:bg-[#19231D] border border-[#212E26] text-[#C5D2C9] hover:text-[#A8C66C] rounded-lg transition-colors whitespace-nowrap"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Bagian 02: Garjas A */}
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1D2821]">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#F3F6F4] flex items-baseline gap-2">
                  <span className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                    02
                  </span>
                  <span>Garjas A — Daya Tahan</span>
                  <span className="font-sans text-xs font-medium text-[#7D8C82]">
                    (Bobot 50%)
                  </span>
                </h2>
                <p className="text-xs text-[#8D9C92] mt-0.5">
                  Lari 12 Menit · Lulus (61): {lariDetail?.target61} · Maks
                  (100): {lariDetail?.target100}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onGoToTimer('12min')}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#C5D2C9] hover:text-white bg-[#080D0A] border border-[#212E26] hover:border-[#394B40] rounded-xl transition-colors whitespace-nowrap"
              >
                <Timer className="w-4 h-4 text-[#92BA52]" />
                <span>Waktu 12m</span>
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="input-lari"
                  className="text-sm font-medium text-[#E6ECE8]"
                >
                  Jarak Tempuh Lari 12 Menit
                </label>
                {renderScoreText(
                  input.lariMeter.trim() !== '',
                  lariDetail?.score ?? 0,
                  lariDetail?.isNilaiMati ?? false,
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    adjustNumericField('lariMeter', -100, 0, 6000, 0, 2600)
                  }
                  aria-label="Kurangi jarak 100 meter"
                  className="min-h-[48px] px-3.5 bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-xs font-mono-tabular font-semibold text-[#A6B5AB] hover:text-white transition-colors shrink-0"
                >
                  -100
                </button>
                <div className="relative flex-1">
                  <input
                    id="input-lari"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={6000}
                    placeholder="Contoh: 3000"
                    value={input.lariMeter}
                    onChange={(e) => updateField('lariMeter', e.target.value)}
                    className={`w-full min-h-[48px] pl-4 pr-12 ${inputWellClass}`}
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#7C8B81]">
                    m
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    adjustNumericField('lariMeter', 100, 0, 6000, 0, 2600)
                  }
                  aria-label="Tambah jarak 100 meter"
                  className="min-h-[48px] px-3.5 bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-xs font-mono-tabular font-semibold text-[#A8C66C] hover:text-white transition-colors shrink-0"
                >
                  +100
                </button>
              </div>
              <ScoreBar
                hasValue={input.lariMeter.trim() !== ''}
                score={lariDetail?.score ?? 0}
                isNilaiMati={lariDetail?.isNilaiMati ?? false}
              />
              <QuickSnapRow
                detail={lariDetail}
                onSnap={(score) =>
                  updateField(
                    'lariMeter',
                    String(lariThresholdForScore(score, input.gender, input.age)),
                  )
                }
              />
            </div>
          </section>

          {/* Bagian 03: Garjas B */}
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1D2821]">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#F3F6F4] flex items-baseline gap-2">
                  <span className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                    03
                  </span>
                  <span>Garjas B — Kekuatan & Kelincahan</span>
                  <span className="font-sans text-xs font-medium text-[#7D8C82]">
                    (Bobot 50%)
                  </span>
                </h2>
                <p className="text-xs text-[#8D9C92] mt-0.5">
                  4 item dirata-ratakan · Garis bar: 41 (Nilai Mati) & 61
                  (Lulus)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onGoToTimer('1min')}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#C5D2C9] hover:text-white bg-[#080D0A] border border-[#212E26] hover:border-[#394B40] rounded-xl transition-colors whitespace-nowrap"
              >
                <Timer className="w-4 h-4 text-[#92BA52]" />
                <span>Waktu 1m</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 mt-5">
              {/* Pull Up / Chinning */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="input-pullup"
                    className="text-sm font-medium text-[#E6ECE8]"
                  >
                    {input.gender === 'pria'
                      ? 'Pull Up (1 Menit)'
                      : 'Chinning (1 Menit)'}
                  </label>
                  {renderScoreText(
                    input.pullUpReps.trim() !== '',
                    pullDetail?.score ?? 0,
                    pullDetail?.isNilaiMati ?? false,
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('pullUpReps', -1, 0, 120, 0, 10)
                    }
                    aria-label="Kurangi pull up"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A6B5AB] hover:text-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      id="input-pullup"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={120}
                      placeholder={input.gender === 'pria' ? '12' : '45'}
                      value={input.pullUpReps}
                      onChange={(e) => updateField('pullUpReps', e.target.value)}
                      className={`w-full min-h-[46px] pl-3.5 pr-10 ${inputWellClass}`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#7C8B81]">
                      rep
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('pullUpReps', 1, 0, 120, 0, 10)
                    }
                    aria-label="Tambah pull up"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A8C66C] hover:text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <ScoreBar
                  hasValue={input.pullUpReps.trim() !== ''}
                  score={pullDetail?.score ?? 0}
                  isNilaiMati={pullDetail?.isNilaiMati ?? false}
                />
                <QuickSnapRow
                  detail={pullDetail}
                  onSnap={(score) =>
                    updateField(
                      'pullUpReps',
                      String(
                        pullUpThresholdForScore(score, input.gender, input.age),
                      ),
                    )
                  }
                />
              </div>

              {/* Sit Up */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="input-situp"
                    className="text-sm font-medium text-[#E6ECE8]"
                  >
                    Sit Up (1 Menit)
                  </label>
                  {renderScoreText(
                    input.sitUpReps.trim() !== '',
                    sitDetail?.score ?? 0,
                    sitDetail?.isNilaiMati ?? false,
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('sitUpReps', -1, 0, 120, 0, 30)
                    }
                    aria-label="Kurangi sit up"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A6B5AB] hover:text-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      id="input-situp"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={120}
                      placeholder="40"
                      value={input.sitUpReps}
                      onChange={(e) => updateField('sitUpReps', e.target.value)}
                      className={`w-full min-h-[46px] pl-3.5 pr-10 ${inputWellClass}`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#7C8B81]">
                      rep
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('sitUpReps', 1, 0, 120, 0, 30)
                    }
                    aria-label="Tambah sit up"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A8C66C] hover:text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <ScoreBar
                  hasValue={input.sitUpReps.trim() !== ''}
                  score={sitDetail?.score ?? 0}
                  isNilaiMati={sitDetail?.isNilaiMati ?? false}
                />
                <QuickSnapRow
                  detail={sitDetail}
                  onSnap={(score) =>
                    updateField(
                      'sitUpReps',
                      String(
                        sitUpThresholdForScore(score, input.gender, input.age),
                      ),
                    )
                  }
                />
              </div>

              {/* Push Up */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="input-pushup"
                    className="text-sm font-medium text-[#E6ECE8]"
                  >
                    Push Up (1 Menit)
                  </label>
                  {renderScoreText(
                    input.pushUpReps.trim() !== '',
                    pushDetail?.score ?? 0,
                    pushDetail?.isNilaiMati ?? false,
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('pushUpReps', -1, 0, 120, 0, 30)
                    }
                    aria-label="Kurangi push up"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A6B5AB] hover:text-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      id="input-pushup"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={120}
                      placeholder="40"
                      value={input.pushUpReps}
                      onChange={(e) => updateField('pushUpReps', e.target.value)}
                      className={`w-full min-h-[46px] pl-3.5 pr-10 ${inputWellClass}`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#7C8B81]">
                      rep
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('pushUpReps', 1, 0, 120, 0, 30)
                    }
                    aria-label="Tambah push up"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A8C66C] hover:text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <ScoreBar
                  hasValue={input.pushUpReps.trim() !== ''}
                  score={pushDetail?.score ?? 0}
                  isNilaiMati={pushDetail?.isNilaiMati ?? false}
                />
                <QuickSnapRow
                  detail={pushDetail}
                  onSnap={(score) =>
                    updateField(
                      'pushUpReps',
                      String(
                        pushUpThresholdForScore(score, input.gender, input.age),
                      ),
                    )
                  }
                />
              </div>

              {/* Shuttle Run */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="input-shuttle"
                    className="text-sm font-medium text-[#E6ECE8]"
                  >
                    Shuttle Run (6×10m)
                  </label>
                  {renderScoreText(
                    input.shuttleDetik.trim() !== '',
                    shuttleDetail?.score ?? 0,
                    shuttleDetail?.isNilaiMati ?? false,
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('shuttleDetik', -0.2, 10, 40, 1, 18.0)
                    }
                    aria-label="Percepat shuttle run 0.2 detik"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A8C66C] hover:text-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      id="input-shuttle"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      min={10}
                      max={40}
                      placeholder="17.0"
                      value={input.shuttleDetik}
                      onChange={(e) =>
                        updateField('shuttleDetik', e.target.value)
                      }
                      className={`w-full min-h-[46px] pl-3.5 pr-10 ${inputWellClass}`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#7C8B81]">
                      dtk
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      adjustNumericField('shuttleDetik', 0.2, 10, 40, 1, 18.0)
                    }
                    aria-label="Perlambat shuttle run 0.2 detik"
                    className="min-h-[46px] min-w-[44px] flex items-center justify-center bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-[#A6B5AB] hover:text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <ScoreBar
                  hasValue={input.shuttleDetik.trim() !== ''}
                  score={shuttleDetail?.score ?? 0}
                  isNilaiMati={shuttleDetail?.isNilaiMati ?? false}
                />
                <QuickSnapRow
                  detail={shuttleDetail}
                  onSnap={(score) =>
                    updateField(
                      'shuttleDetik',
                      shuttleThresholdForScore(
                        score,
                        input.gender,
                        input.age,
                      ).toFixed(1),
                    )
                  }
                />
              </div>
            </div>
          </section>

          {/* Bagian 04: Renang 50m (Opsional) */}
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#F3F6F0] flex items-baseline gap-2">
                  <span className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                    04
                  </span>
                  <span>Renang 50m</span>
                  <span className="font-sans text-xs font-medium text-[#7D8C82]">
                    (Opsional 15%)
                  </span>
                </h2>
                <p className="text-xs text-[#8E9F91] mt-0.5">
                  Jika diisi: Nilai Akhir = (Nilai Dasar × 85%) + (Nilai Renang
                  × 15%)
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={input.useRenang}
                onClick={() => updateField('useRenang', !input.useRenang)}
                className={`min-h-[44px] min-w-[82px] px-4 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  input.useRenang
                    ? 'bg-[#567A2C] text-white shadow-sm'
                    : 'bg-[#070B08] text-[#8E9F91] border border-[#223024] hover:text-white'
                }`}
              >
                {input.useRenang ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            {input.useRenang && (
              <div className="mt-4 pt-4 border-t border-[#1D2821]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="input-renang"
                    className="text-sm font-medium text-[#E6ECE8]"
                  >
                    Waktu Tempuh Renang 50m (menit:detik atau detik)
                  </label>
                  {renderScoreText(
                    input.renangDetik.trim() !== '',
                    renangDetail?.score ?? 0,
                    renangDetail?.isNilaiMati ?? false,
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <input
                      id="input-renang"
                      type="text"
                      placeholder="Contoh: 00:55 atau 55"
                      value={input.renangDetik}
                      onChange={(e) =>
                        updateField('renangDetik', e.target.value)
                      }
                      className={`w-full min-h-[46px] pl-4 pr-24 ${inputWellClass}`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#7C8B81]">
                      mm:dd / dtk
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGoToTimer('stopwatch')}
                    className="min-h-[46px] px-4 inline-flex items-center justify-center gap-2 bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-xs font-semibold text-[#C5D2C9] hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Timer className="w-4 h-4 text-[#92BA52]" />
                    <span>Ukur Waktu</span>
                  </button>
                </div>
                <ScoreBar
                  hasValue={input.renangDetik.trim() !== ''}
                  score={renangDetail?.score ?? 0}
                  isNilaiMati={renangDetail?.isNilaiMati ?? false}
                />
                <ItemHintLine detail={renangDetail} />
              </div>
            )}
          </section>
        </div>

        {/* Kolom Kanan: 2 Kartu Terstruktur (Verdict + Simpan di atas, Analisis & Rumus di bawah) */}
        <div
          id="evaluasi-garjas"
          className="lg:col-span-5 lg:sticky lg:top-20 space-y-5 scroll-mt-20"
        >
          {/* Card 1: Hasil Evaluasi & Simpan Riwayat */}
          <section
            className={`${surfaceClass} relative overflow-hidden p-5 sm:p-6`}
          >
            <span
              className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#D4AF37]/45 rounded-tl-[2px]"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#D4AF37]/45 rounded-br-[2px]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl transition-colors duration-500"
              style={{
                background: !evaluation.isComplete
                  ? 'rgba(100, 140, 53, 0.08)'
                  : evaluation.isLulus
                    ? evaluation.nilaiAkhir >= 81
                      ? 'rgba(212, 175, 55, 0.16)'
                      : 'rgba(100, 140, 53, 0.16)'
                    : 'rgba(226, 125, 91, 0.16)',
              }}
              aria-hidden="true"
            />
            <div className="relative z-10">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#1D2821]">
              <div>
                <p className="text-xs font-medium text-[#8D9C92]">
                  Evaluasi Hasil Garjas
                </p>
                <h2
                  className={`font-display text-3xl sm:text-4xl font-bold tracking-wide mt-0.5 ${
                    !evaluation.isComplete
                      ? 'text-[#F3F6F4]'
                      : evaluation.isLulus
                        ? 'text-[#A8C66C]'
                        : 'text-[#E88468]'
                  }`}
                >
                  {!evaluation.isComplete
                    ? 'Lengkapi Data'
                    : evaluation.isLulus
                      ? 'LULUS'
                      : 'TIDAK LULUS'}
                </h2>
                <p className="text-xs text-[#A6B5AB] mt-1 leading-relaxed">
                  {!evaluation.isComplete
                    ? 'Isi seluruh item Garjas A dan B untuk menentukan kelulusan.'
                    : evaluation.isLulus
                      ? `Predikat ${evaluation.predikat.label} (${evaluation.predikat.code}) · Memenuhi ambang 61.`
                      : `Predikat ${evaluation.predikat.label} (${evaluation.predikat.code}) · Belum memenuhi syarat.`}
                </p>
              </div>
              <ScoreGauge
                score={evaluation.nilaiAkhir}
                isLulus={evaluation.isLulus}
                isComplete={evaluation.isComplete}
              />
            </div>

            {/* Strip Ringkas 4 Metrik Komponen */}
            <div className="grid grid-cols-4 divide-x divide-[#1D2821] py-3.5 border-b border-[#1D2821] text-center">
              <div className="px-1">
                <p className="text-[10px] text-[#7D8C82]">Garjas A</p>
                <p className="font-mono-tabular text-base font-bold text-[#F3F6F4] mt-0.5">
                  {evaluation.nilaiA}
                </p>
              </div>
              <div className="px-1">
                <p className="text-[10px] text-[#7D8C82]">Rata B</p>
                <p className="font-mono-tabular text-base font-bold text-[#F3F6F4] mt-0.5">
                  {evaluation.rataRataB.toFixed(1)}
                </p>
              </div>
              <div className="px-1">
                <p className="text-[10px] text-[#7D8C82]">Dasar</p>
                <p className="font-mono-tabular text-base font-bold text-[#E6ECE8] mt-0.5">
                  {evaluation.nilaiDasar.toFixed(1)}
                </p>
              </div>
              <div className="px-1">
                <p className="text-[10px] text-[#7D8C82]">
                  {evaluation.useRenang ? 'Renang' : 'Akhir'}
                </p>
                <p className="font-mono-tabular text-base font-bold text-[#A8C66C] mt-0.5">
                  {evaluation.useRenang && evaluation.nilaiRenang !== null
                    ? evaluation.nilaiRenang
                    : evaluation.nilaiAkhir.toFixed(1)}
                </p>
              </div>
            </div>

            {/* Pita Skala Predikat Resmi */}
            <div className="pt-4 pb-1">
              <div className="grid grid-cols-5 gap-1">
                {PREDIKAT_BANDS.map((band) => {
                  const isCurrent =
                    evaluation.isComplete &&
                    evaluation.predikat.code === band.code;
                  return (
                    <div
                      key={band.code}
                      className={`py-1.5 px-1 text-center rounded-lg border transition-colors ${
                        isCurrent
                          ? band.code === 'BS'
                            ? 'bg-[#D4AF37]/18 border-[#D4AF37]/65 text-[#F6E6A8]'
                            : band.min >= 61
                              ? 'bg-[#567A2C]/28 border-[#8FB84C]/65 text-[#E4F0CC]'
                              : 'bg-[#E27D5B]/18 border-[#E27D5B]/50 text-[#F7CEC0]'
                          : 'bg-[#070B08]/70 border-[#1C261D] text-[#68766D]'
                      }`}
                    >
                      <p className="text-[11px] font-bold leading-none">
                        {band.code}
                      </p>
                      <p className="text-[9px] font-mono-tabular mt-1 opacity-80">
                        {band.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Status Kelulusan Eksplisit */}
            {evaluation.isComplete && (
              <div
                className={`mt-4 p-3.5 rounded-xl border flex items-start gap-3 ${
                  evaluation.isLulus
                    ? 'bg-[#567A2C]/16 border-[#78A142]/40 text-[#D8E8BC]'
                    : 'bg-[#E27D5B]/12 border-[#E27D5B]/35 text-[#F5C5B6]'
                }`}
              >
                {evaluation.isLulus ? (
                  <CheckCircle2 className="w-5 h-5 text-[#A8C66C] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-[#E88468] shrink-0 mt-0.5" />
                )}
                <div className="text-xs leading-relaxed">
                  {evaluation.isLulus ? (
                    <>
                      <p className="font-semibold text-[#F3F6F4]">
                        Memenuhi Syarat Kelulusan Garjas TNI AD
                      </p>
                      <p className="mt-0.5 opacity-90">
                        Nilai akhir {evaluation.nilaiAkhir.toFixed(2)} ≥ 61 dan
                        bebas nilai mati pada seluruh item.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-[#F3F6F4]">
                        Tidak Memenuhi Syarat Kelulusan
                      </p>
                      <ul className="mt-1 space-y-0.5 list-disc list-inside opacity-95">
                        {evaluation.nilaiAkhir < 61 && (
                          <li>
                            Nilai akhir ({evaluation.nilaiAkhir.toFixed(2)}) di
                            bawah batas minimal 61,00.
                          </li>
                        )}
                        {evaluation.hasNilaiMati && (
                          <li>
                            Terdapat nilai mati (&lt; 41) pada:{' '}
                            {evaluation.nilaiMatiItems.join(', ')}.
                          </li>
                        )}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Catatan Latihan & Tombol Aksi */}
            <div className="mt-5 pt-4 border-t border-[#1D2821] space-y-3">
              <div>
                <label
                  htmlFor="input-catatan"
                  className="block text-xs font-medium text-[#8D9C92] mb-1.5"
                >
                  Catatan Sesi (Opsional)
                </label>
                <input
                  id="input-catatan"
                  type="text"
                  maxLength={80}
                  placeholder="Contoh: Uji Samapta Semester I"
                  value={input.catatan}
                  onChange={(e) => updateField('catatan', e.target.value)}
                  className="w-full min-h-[44px] px-3.5 bg-[#080D0A] border border-[#212E26] rounded-xl text-sm text-[#F3F6F4] placeholder:text-[#4B5951] focus:outline-none focus:border-[#8DB550]"
                />
              </div>

              {savedNotice && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#567A2C]/22 border border-[#78A142]/45 text-xs font-medium text-[#D8E8BC] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#98BE58] shrink-0" />
                  <span>Hasil Garjas berhasil disimpan ke Riwayat Progres.</span>
                </div>
              )}

              <div className="no-print flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!evaluation.isComplete}
                  className="flex-1 min-h-[48px] px-4 py-2.5 inline-flex items-center justify-center gap-2 bg-[#567A2C] hover:bg-[#648C35] active:scale-[0.99] disabled:bg-[#1A241E] disabled:text-[#5B6860] text-white text-sm font-semibold rounded-xl transition-all whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan ke Riwayat</span>
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  aria-label="Atur ulang kalkulator"
                  className="min-h-[48px] px-4 py-2.5 inline-flex items-center justify-center gap-1.5 bg-[#080D0A] hover:bg-white/5 border border-[#212E26] text-[#A6B5AB] hover:text-white text-sm font-medium rounded-xl transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Atur Ulang</span>
                </button>
              </div>

              <div className="no-print grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyReport}
                  disabled={!evaluation.isComplete}
                  className="min-h-[42px] px-3 inline-flex items-center justify-center gap-1.5 bg-[#080D0A] hover:bg-white/5 disabled:opacity-40 border border-[#212E26] text-xs font-semibold text-[#C5D2C9] hover:text-white rounded-xl transition-colors whitespace-nowrap"
                >
                  {copiedNotice ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#A8C66C]" />
                      <span className="text-[#A8C66C]">Laporan Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#A8C66C]" />
                      <span>Salin Laporan WA</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsBlangkoOpen(true)}
                  disabled={!evaluation.isComplete}
                  className="min-h-[42px] px-3 inline-flex items-center justify-center gap-1.5 bg-[#080D0A] hover:bg-white/5 disabled:opacity-40 border border-[#212E26] text-xs font-semibold text-[#C5D2C9] hover:text-white rounded-xl transition-colors whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 text-[#A8C66C]" />
                  <span>Blangko &amp; Cetak</span>
                </button>
              </div>
            </div>
            </div>
          </section>

          {/* Card 2: Analisis Keseimbangan & Rincian Rumus */}
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-lg font-bold tracking-wide text-[#F3F6F4]">
                Profil Keseimbangan & Rumus
              </h3>
              <div className="inline-flex p-0.5 bg-[#080D0A] border border-[#212E26] rounded-lg">
                <button
                  type="button"
                  onClick={() => setSummaryTab('radar')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                    summaryTab === 'radar'
                      ? 'bg-[#567A2C] text-white'
                      : 'text-[#8E9F91] hover:text-white'
                  }`}
                >
                  Jaring Skor
                </button>
                <button
                  type="button"
                  onClick={() => setSummaryTab('bars')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                    summaryTab === 'bars'
                      ? 'bg-[#567A2C] text-white'
                      : 'text-[#8E9F91] hover:text-white'
                  }`}
                >
                  Batang Skor
                </button>
              </div>
            </div>

            {summaryTab === 'radar' ? (
              <GarjasRadarChart items={evaluation.items} />
            ) : (
              <div className="space-y-2.5 py-2">
                {evaluation.items.map((item) => (
                  <div
                    key={item.key}
                    className="grid grid-cols-12 items-center gap-2 text-xs"
                  >
                    <span className="col-span-4 text-[#B4C0B8] truncate">
                      {item.label}
                    </span>
                    <div className="col-span-6 h-1.5 bg-[#080D0A] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          item.rawDisplay === '—'
                            ? 'bg-transparent'
                            : item.isNilaiMati
                              ? 'bg-[#E27D5B]'
                              : item.score >= 61
                                ? 'bg-[#92BA52]'
                                : 'bg-[#D6B36A]'
                        }`}
                        style={{
                          width:
                            item.rawDisplay === '—' ? '0%' : `${item.score}%`,
                        }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-mono-tabular font-semibold text-[#F3F6F4]">
                      {item.rawDisplay === '—' ? '—' : item.score}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {coachingTip && (
              <div className="mt-3 pt-3 border-t border-[#1A241E] flex items-start gap-2 text-xs text-[#B4C0B8] leading-relaxed">
                <Target className="w-4 h-4 text-[#A8C66C] shrink-0 mt-0.5" />
                <span>{coachingTip}</span>
              </div>
            )}

            {/* Rincian Rumus */}
            <div className="mt-4 pt-4 border-t border-[#1D2821] space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-1">
                <span className="text-[#8D9C92]">Nilai A (Lari 12m × 50%)</span>
                <span className="font-mono-tabular font-semibold text-[#E6ECE8]">
                  {evaluation.nilaiA} × 50% ={' '}
                  {(evaluation.nilaiA * 0.5).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[#8D9C92]">
                  Rata-rata B (4 Item × 50%)
                </span>
                <span className="font-mono-tabular font-semibold text-[#E6ECE8]">
                  {evaluation.rataRataB.toFixed(2)} × 50% ={' '}
                  {(evaluation.rataRataB * 0.5).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-t border-[#1A241E]">
                <span className="text-[#B4C0B8] font-medium">Nilai Dasar</span>
                <span className="font-mono-tabular font-bold text-[#F3F6F4]">
                  {evaluation.nilaiDasar.toFixed(2)}
                </span>
              </div>

              {evaluation.useRenang && evaluation.nilaiRenang !== null && (
                <>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-[#8D9C92]">Nilai Dasar × 85%</span>
                    <span className="font-mono-tabular font-semibold text-[#E6ECE8]">
                      {(evaluation.nilaiDasar * 0.85).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-[#8D9C92]">
                      Nilai Renang ({evaluation.nilaiRenang}) × 15%
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#E6ECE8]">
                      {(evaluation.nilaiRenang * 0.15).toFixed(2)}
                    </span>
                  </div>
                </>
              )}

              <div className="flex items-center justify-between pt-2.5 border-t border-[#1D2821]">
                <span className="font-semibold text-[#F3F6F4]">Nilai Akhir</span>
                <span className="font-mono-tabular text-2xl font-bold text-[#A8C66C]">
                  {evaluation.nilaiAkhir.toFixed(2)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
      </div>

      {/* Lembar Cetak A4 Resmi (Hanya muncul saat print) */}
      <div className="hidden print:block">
        <PrintBlangkoSheet
          input={input}
          evaluation={evaluation}
          soldierPhotoUrl={soldierPhotoUrl}
        />
      </div>

      {/* Pratinjau Modal Blangko Resmi */}
      <PrintBlangkoModal
        isOpen={isBlangkoOpen}
        onClose={() => setIsBlangkoOpen(false)}
        input={input}
        evaluation={evaluation}
        soldierPhotoUrl={soldierPhotoUrl}
        onChangePhoto={setSoldierPhotoUrl}
      />
    </>
  );
};
