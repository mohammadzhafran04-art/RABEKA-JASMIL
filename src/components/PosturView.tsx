import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Copy,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  evaluatePostur,
  getHeightWeightRefTable,
} from '../data/posturScoring';
import { GarjasInput, Gender, PosturInput } from '../types/garjas';

interface PosturViewProps {
  postur: PosturInput;
  garjasInput: GarjasInput;
  onChangePostur: (next: PosturInput) => void;
  onChangeGender: (gender: Gender) => void;
  onResetPostur: () => void;
  onGoToCalculator: () => void;
}

export const PosturView: React.FC<PosturViewProps> = ({
  postur,
  garjasInput,
  onChangePostur,
  onChangeGender,
  onResetPostur,
  onGoToCalculator,
}) => {
  const [copiedWa, setCopiedWa] = useState(false);

  const evaluation = useMemo(
    () => evaluatePostur(postur, garjasInput.gender),
    [postur, garjasInput.gender],
  );

  const refTable = useMemo(
    () => getHeightWeightRefTable(garjasInput.gender),
    [garjasInput.gender],
  );

  const surfaceClass =
    'bg-[#09130C]/78 backdrop-blur-[3px] border border-[#223527] hover:border-[#32513A] rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.045)] transition-colors';

  const inputWellClass =
    'bg-[#080D0A] border border-[#212E26] rounded-xl font-mono-tabular text-base text-[#F3F6F4] placeholder:text-[#4B5951] focus:outline-none focus:border-[#8DB550] focus:ring-2 focus:ring-[#8DB550]/20 transition-all';

  const updateTinggi = (nextHeight: number) => {
    const clamped = Math.min(210, Math.max(140, Math.round(nextHeight)));
    onChangePostur({ ...postur, tinggiCm: clamped });
  };

  const updateBerat = (nextWeight: number) => {
    const clamped = Math.min(150, Math.max(35, Math.round(nextWeight * 10) / 10));
    onChangePostur({ ...postur, beratKg: clamped });
  };

  // Petakan IMT 14..34 ke 0%..100% pada spektrum visual
  const imtPercent = Math.min(
    100,
    Math.max(0, ((evaluation.imt - 14) / (34 - 14)) * 100),
  );

  const toneStyle = {
    emerald: {
      accentText: 'text-[#8FD47E]',
      borderClass: 'border-[#335F3A]',
      bgSoft: 'bg-[#102415]/85',
      barColor: '#6FD486',
    },
    gold: {
      accentText: 'text-[#E6B82E]',
      borderClass: 'border-[#5D4C1D]',
      bgSoft: 'bg-[#1D190C]/85',
      barColor: '#E6B82E',
    },
    amber: {
      accentText: 'text-[#F2A65A]',
      borderClass: 'border-[#5E3C1C]',
      bgSoft: 'bg-[#1E140B]/85',
      barColor: '#F2A65A',
    },
    rose: {
      accentText: 'text-[#EE7D72]',
      borderClass: 'border-[#612826]',
      bgSoft: 'bg-[#210E0E]/85',
      barColor: '#EE7D72',
    },
  }[evaluation.tone];

  const handleCopyWaReport = async () => {
    const todayStr = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    const identityLines = [
      garjasInput.nama.trim() ? `Nama          : ${garjasInput.nama.trim()}` : '',
      garjasInput.pangkat.trim()
        ? `Pangkat       : ${garjasInput.pangkat.trim()}`
        : '',
      garjasInput.nrp.trim() ? `NRP           : ${garjasInput.nrp.trim()}` : '',
      garjasInput.satuanKompi.trim()
        ? `Kompi/Peleton : ${garjasInput.satuanKompi.trim()}`
        : '',
    ].filter(Boolean);

    const lines = [
      '*LAPORAN PEMERIKSAAN POSTUR & IMT TNI AD*',
      `Satuan        : Yonif TP 859/RBK`,
      `Tanggal       : ${todayStr}`,
      ...identityLines,
      `Kategori      : ${garjasInput.gender === 'pria' ? 'Pria' : 'Wanita'} · ${garjasInput.age} Thn`,
      '',
      `Tinggi Badan  : ${evaluation.tinggiCm} cm`,
      `Berat Badan   : ${evaluation.beratKg.toFixed(1)} kg`,
      evaluation.lingkarPerutCm !== null
        ? `Lingkar Perut : ${evaluation.lingkarPerutCm.toFixed(1)} cm (Batas ≤ ${evaluation.lingkarPerutMaxCm} cm)`
        : '',
      `Indeks IMT    : ${evaluation.imt.toFixed(1)} kg/m²`,
      `BBI (Broca)   : ${evaluation.bbiBrocaKg.toFixed(1)} kg`,
      `Rentang Sehat : ${evaluation.idealMinKg.toFixed(1)} – ${evaluation.idealMaxKg.toFixed(1)} kg`,
      '',
      `Klasifikasi   : *${evaluation.categoryLabel}*`,
      `Status Stakes : ${evaluation.stakesLabel}`,
      `Kesiapan Uji  : ${evaluation.readinessLabel}`,
    ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedWa(true);
      window.setTimeout(() => setCopiedWa(false), 2200);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Input Antropometri */}
        <section className={`lg:col-span-5 ${surfaceClass} p-5 sm:p-6 space-y-5`}>
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#1E3022]">
            <div>
              <p className="text-[11px] font-semibold text-[#8EA694] uppercase tracking-wider">
                Data Antropometri
              </p>
              <h2 className="font-display text-xl font-bold tracking-wide text-[#F3F6F0]">
                Pengukuran Postur Tubuh
              </h2>
            </div>

            <button
              type="button"
              onClick={onResetPostur}
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#9BB09F] hover:text-[#F3F6F0] bg-[#0B150E] hover:bg-[#132318] border border-[#223527] rounded-xl transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Atur Ulang</span>
            </button>
          </div>

          {/* Jenis Kelamin (sinkron dengan profil Kalkulator) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#B4C4B8]">
              Kategori Prajurit
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#070E09] border border-[#1E2E22] rounded-xl">
              {(
                [
                  { id: 'pria', label: 'Pria' },
                  { id: 'wanita', label: 'Wanita (Kowad)' },
                ] as const
              ).map((g) => {
                const active = garjasInput.gender === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onChangeGender(g.id)}
                    className={`min-h-[44px] px-3 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#567A2C] text-[#F7FAF5] shadow-sm border border-[#7DA844]/60'
                        : 'text-[#899C8E] hover:text-[#EEF2EB]'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tinggi Badan (cm) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="postur-tinggi"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8D5CB]"
              >
                <Ruler className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Tinggi Badan</span>
              </label>
              <span className="font-mono-tabular text-xs font-semibold text-[#94A899]">
                {postur.tinggiCm} cm ({(postur.tinggiCm / 100).toFixed(2)} m)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Kurangi tinggi badan 1 cm"
                onClick={() => updateTinggi(postur.tinggiCm - 1)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#0B160E] hover:bg-[#132418] border border-[#223527] text-[#D7E4DA] transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="relative flex-1">
                <input
                  id="postur-tinggi"
                  type="number"
                  min={140}
                  max={210}
                  step={1}
                  value={postur.tinggiCm}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) {
                      onChangePostur({ ...postur, tinggiCm: v });
                    }
                  }}
                  onBlur={() => updateTinggi(postur.tinggiCm)}
                  className={`${inputWellClass} w-full h-[44px] px-3.5 pr-11 text-center font-bold`}
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#7C8F82]">
                  cm
                </span>
              </div>

              <button
                type="button"
                aria-label="Tambah tinggi badan 1 cm"
                onClick={() => updateTinggi(postur.tinggiCm + 1)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#0B160E] hover:bg-[#132418] border border-[#223527] text-[#D7E4DA] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <input
              type="range"
              aria-label="Geser tinggi badan"
              min={145}
              max={200}
              step={1}
              value={Math.min(200, Math.max(145, postur.tinggiCm))}
              onChange={(e) => updateTinggi(Number(e.target.value))}
              className="tactical-range w-full"
            />
          </div>

          {/* Berat Badan (kg) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="postur-berat"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8D5CB]"
              >
                <Scale className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Berat Badan</span>
              </label>
              <span className="font-mono-tabular text-xs font-semibold text-[#E2C15A]">
                {postur.beratKg.toFixed(1)} kg
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Kurangi berat badan 0.5 kg"
                onClick={() => updateBerat(postur.beratKg - 0.5)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#0B160E] hover:bg-[#132418] border border-[#223527] text-[#D7E4DA] transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="relative flex-1">
                <input
                  id="postur-berat"
                  type="number"
                  min={35}
                  max={150}
                  step={0.5}
                  value={postur.beratKg}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) {
                      onChangePostur({ ...postur, beratKg: v });
                    }
                  }}
                  onBlur={() => updateBerat(postur.beratKg)}
                  className={`${inputWellClass} w-full h-[44px] px-3.5 pr-11 text-center font-bold`}
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#7C8F82]">
                  kg
                </span>
              </div>

              <button
                type="button"
                aria-label="Tambah berat badan 0.5 kg"
                onClick={() => updateBerat(postur.beratKg + 0.5)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#0B160E] hover:bg-[#132418] border border-[#223527] text-[#D7E4DA] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <input
              type="range"
              aria-label="Geser berat badan"
              min={40}
              max={120}
              step={0.5}
              value={Math.min(120, Math.max(40, postur.beratKg))}
              onChange={(e) => updateBerat(Number(e.target.value))}
              className="tactical-range w-full"
            />
          </div>

          {/* Lingkar Perut (Opsional) */}
          <div className="space-y-2 pt-1 border-t border-[#1C2C20]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="postur-perut"
                className="text-xs font-semibold text-[#C8D5CB]"
              >
                Lingkar Perut (Opsional)
              </label>
              <span className="font-mono-tabular text-[11px] text-[#839A89]">
                Ideal ≤ {evaluation.lingkarPerutMaxCm} cm
              </span>
            </div>
            <div className="relative">
              <input
                id="postur-perut"
                type="number"
                inputMode="decimal"
                placeholder={`Contoh: ${garjasInput.gender === 'pria' ? '82' : '74'}`}
                value={postur.lingkarPerutCm}
                onChange={(e) =>
                  onChangePostur({ ...postur, lingkarPerutCm: e.target.value })
                }
                className={`${inputWellClass} w-full h-[44px] px-3.5 pr-12 text-sm`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#7C8F82]">
                cm
              </span>
            </div>
            {evaluation.lingkarPerutCm !== null && (
              <p
                className={`text-xs font-medium ${
                  evaluation.isLingkarPerutAman
                    ? 'text-[#8FD47E]'
                    : 'text-[#F2A65A]'
                }`}
              >
                {evaluation.isLingkarPerutAman
                  ? `Lingkar perut ${evaluation.lingkarPerutCm.toFixed(1)} cm berada dalam batas kebugaran sentral.`
                  : `Lingkar perut ${evaluation.lingkarPerutCm.toFixed(1)} cm melebihi batas anjuran (${evaluation.lingkarPerutMaxCm} cm) · tingkatkan latihan kardio & perut.`}
              </p>
            )}
          </div>
        </section>

        {/* Kolom Kanan: Evaluasi IMT, Berat Badan Ideal & Kesiapan Garjas */}
        <section className="lg:col-span-7 space-y-5">
          {/* Kartu Skor IMT Utama */}
          <div className={`${surfaceClass} p-5 sm:p-6 space-y-5`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1E3022]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#90A696]">
                  Indeks Massa Tubuh (IMT)
                </p>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <span
                    className={`font-mono-tabular text-4xl sm:text-5xl font-extrabold tracking-tight ${toneStyle.accentText}`}
                  >
                    {evaluation.imt.toFixed(1)}
                  </span>
                  <span className="text-xs font-medium text-[#8B9E90]">
                    kg/m²
                  </span>
                </div>
              </div>

              <div
                className={`px-4 py-3 rounded-xl border ${toneStyle.borderClass} ${toneStyle.bgSoft} space-y-0.5`}
              >
                <p className={`text-sm font-bold ${toneStyle.accentText}`}>
                  {evaluation.categoryLabel}
                </p>
                <p className="text-xs text-[#C6D5CA]">
                  {evaluation.stakesLabel}
                </p>
              </div>
            </div>

            {/* Spektrum Bar IMT TNI AD */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-[#8FA595]">
                <span>Spektrum Klasifikasi IMT TNI AD</span>
                <span className="font-mono-tabular text-[#D4AF37]">
                  Zona Ideal: 18.5 – 24.9
                </span>
              </div>

              <div className="relative pt-1 pb-5">
                <div className="h-3 w-full rounded-full overflow-hidden grid grid-cols-10 bg-[#0A130C] border border-[#1E3022]">
                  {/* 14-18.5 (~22.5%) */}
                  <div className="col-span-2 bg-[#F2A65A]/45" />
                  {/* 18.5-24.9 (~32.5%) */}
                  <div className="col-span-4 bg-[#6FD486]/65" />
                  {/* 25.0-26.9 (~10%) */}
                  <div className="col-span-1 bg-[#E6B82E]/70" />
                  {/* 27.0-34+ (~35%) */}
                  <div className="col-span-3 bg-[#EE7D72]/60" />
                </div>

                {/* Jarum Indikator IMT */}
                <div
                  className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-200"
                  style={{ left: `${imtPercent}%` }}
                >
                  <div
                    className="w-3.5 h-5 rounded-sm border-2 border-[#070D09] shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                    style={{ backgroundColor: toneStyle.barColor }}
                  />
                  <span className="font-mono-tabular text-[10px] font-bold text-[#F3F6F0] mt-1 whitespace-nowrap">
                    {evaluation.imt.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-[10.5px] text-[#95A89A] pt-1">
                <div>
                  <p className="font-semibold text-[#F2A65A]">Kurus</p>
                  <p className="font-mono-tabular">&lt; 18.5</p>
                </div>
                <div>
                  <p className="font-semibold text-[#8FD47E]">Ideal</p>
                  <p className="font-mono-tabular">18.5 – 24.9</p>
                </div>
                <div>
                  <p className="font-semibold text-[#E6B82E]">Lebih</p>
                  <p className="font-mono-tabular">25.0 – 26.9</p>
                </div>
                <div>
                  <p className="font-semibold text-[#EE7D72]">Obesitas</p>
                  <p className="font-mono-tabular">≥ 27.0</p>
                </div>
              </div>
            </div>

            {/* 3 Metrik Berat Ideal & Batas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-[#070E09]/85 border border-[#1E3022]">
                <p className="text-[11px] text-[#869B8B]">
                  Berat Ideal (Broca TNI)
                </p>
                <p className="font-mono-tabular text-lg font-bold text-[#E6B82E] mt-0.5">
                  {evaluation.bbiBrocaKg.toFixed(1)} kg
                </p>
                <p className="font-mono-tabular text-[11px] text-[#95A89A] mt-0.5">
                  Selisih:{' '}
                  {evaluation.deltaFromBrocaKg > 0
                    ? `+${evaluation.deltaFromBrocaKg.toFixed(1)}`
                    : evaluation.deltaFromBrocaKg.toFixed(1)}{' '}
                  kg
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#070E09]/85 border border-[#1E3022]">
                <p className="text-[11px] text-[#869B8B]">
                  Rentang Berat Normal
                </p>
                <p className="font-mono-tabular text-lg font-bold text-[#8FD47E] mt-0.5">
                  {evaluation.idealMinKg.toFixed(1)} –{' '}
                  {evaluation.idealMaxKg.toFixed(1)}
                </p>
                <p className="text-[11px] text-[#95A89A] mt-0.5">
                  Satuan kilogram (IMT 18.5–24.9)
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#070E09]/85 border border-[#1E3022]">
                <p className="text-[11px] text-[#869B8B]">
                  Ambang Non-Gemuk (TB-100)
                </p>
                <p className="font-mono-tabular text-lg font-bold text-[#EEF2EB] mt-0.5">
                  ≤ {evaluation.tbMinus100Kg.toFixed(1)} kg
                </p>
                <p className="text-[11px] text-[#95A89A] mt-0.5">
                  {evaluation.meetsHeightMinRekrutmen
                    ? `Tinggi ≥ ${evaluation.heightMinRekrutmenCm} cm (Memenuhi)`
                    : `Min. seleksi ${evaluation.heightMinRekrutmenCm} cm`}
                </p>
              </div>
            </div>
          </div>

          {/* Kartu Kesiapan Garjas & Rekomendasi Pembinaan */}
          <div className={`${surfaceClass} p-5 sm:p-6 space-y-4`}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F2416] border border-[#2D5737] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#E6B82E]" />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                  Kesiapan &amp; Dampak Pada Tes Garjas
                </p>
                <h3 className="text-base font-bold text-[#F3F6F0]">
                  {evaluation.readinessLabel}
                </h3>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-[#B7C7BB] leading-relaxed">
              <p>{evaluation.garjasImpactAdvice}</p>
              <p className="text-[#DCE8DF] font-medium">
                {evaluation.programSummary}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyWaReport}
                className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 bg-[#122618] hover:bg-[#193521] border border-[#2C5637] text-xs sm:text-sm font-semibold text-[#EEF2EB] rounded-xl transition-colors whitespace-nowrap"
              >
                {copiedWa ? (
                  <>
                    <Check className="w-4 h-4 text-[#8FD47E]" />
                    <span>Laporan Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#D4AF37]" />
                    <span>Salin Laporan Postur (WA)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onGoToCalculator}
                className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 bg-[#E6B82E] hover:bg-[#F0C643] text-[#08110A] text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap"
              >
                <Calculator className="w-4 h-4" />
                <span>Lanjut Hitung Nilai Garjas</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Tabel Referensi Cepat Tinggi vs Berat Badan Ideal TNI AD */}
      <section className={`${surfaceClass} p-5 sm:p-6 space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1E3022]">
          <div>
            <h3 className="font-display text-lg font-bold tracking-wide text-[#F3F6F0]">
              Tabel Referensi Tinggi &amp; Berat Badan Ideal (
              {garjasInput.gender === 'pria' ? 'Pria' : 'Wanita / Kowad'})
            </h3>
            <p className="text-xs text-[#8FA595]">
              Klik salah satu baris tinggi badan untuk langsung menerapkan ke
              pengukuran di atas.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-[#D4AF37]">
            Norma IMT 18.5 – 24.9 · Obesitas ≥ 27.0
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#223527] text-[11px] uppercase tracking-wider text-[#8FA595]">
                <th className="py-2.5 px-3 font-semibold">Tinggi Badan</th>
                <th className="py-2.5 px-3 font-semibold">Batas Min (18.5)</th>
                <th className="py-2.5 px-3 font-semibold">BBI Broca</th>
                <th className="py-2.5 px-3 font-semibold">Batas Max (24.9)</th>
                <th className="py-2.5 px-3 font-semibold">Ambang Obesitas (27)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#18271C] font-mono-tabular">
              {refTable.map((row) => {
                const isClosest =
                  Math.abs(row.tinggiCm - postur.tinggiCm) <= 1;
                return (
                  <tr
                    key={row.tinggiCm}
                    onClick={() => updateTinggi(row.tinggiCm)}
                    className={`cursor-pointer transition-colors ${
                      isClosest
                        ? 'bg-[#152D1B]/85 text-[#F5F9F2]'
                        : 'hover:bg-[#101F14]/70 text-[#C2D2C6]'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold">
                      {row.tinggiCm} cm
                      {isClosest ? ' · Aktif' : ''}
                    </td>
                    <td className="py-2.5 px-3">{row.minNormalKg.toFixed(1)} kg</td>
                    <td className="py-2.5 px-3 font-bold text-[#E6B82E]">
                      {row.bbiBrocaKg.toFixed(1)} kg
                    </td>
                    <td className="py-2.5 px-3 text-[#8FD47E]">
                      {row.maxNormalKg.toFixed(1)} kg
                    </td>
                    <td className="py-2.5 px-3 text-[#EE7D72]">
                      ≥ {row.batasObesitasKg.toFixed(1)} kg
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
