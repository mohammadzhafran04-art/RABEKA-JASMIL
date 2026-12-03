import React, { useEffect, useRef } from 'react';
import { ImagePlus, Printer, Trash2, X } from 'lucide-react';
import { GarjasEvaluation, GarjasInput } from '../types/garjas';

interface PrintBlangkoProps {
  input: GarjasInput;
  evaluation: GarjasEvaluation;
  soldierPhotoUrl?: string | null;
}

interface PrintBlangkoModalProps extends PrintBlangkoProps {
  isOpen: boolean;
  onClose: () => void;
  onChangePhoto?: (photoDataUrl: string | null) => void;
}

export const PrintBlangkoSheet: React.FC<PrintBlangkoProps> = ({
  input,
  evaluation,
  soldierPhotoUrl,
}) => {
  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const valOrBlank = (val: string, fallback = '....................................') =>
    val.trim() ? val.trim() : fallback;

  return (
    <div className="bg-white text-slate-900 p-6 sm:p-8 print:p-0 font-sans text-[12px] leading-snug">
      {/* Kop Blangko Resmi */}
      <div className="pb-3 border-b-[3px] border-[#1E3320] relative">
        <div
          className="h-[3px] w-full bg-gradient-to-r from-[#1E3320] via-[#C99E32] to-[#991B1B] mb-3 rounded-full"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-13 h-13 rounded-full overflow-hidden border-2 border-[#1E3320] bg-[#08100A] shrink-0 shadow-sm">
              <img
                src="/assets/aistudio/images_2815212d.jpg"
                alt="Logo Yonif TP 859/RBK"
                className="w-full h-full object-cover scale-[1.06]"
              />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider uppercase text-[#1E3320]">
                BATALYON INFANTERI TP 859/RBK · STAF JASMANI
              </p>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-950 uppercase leading-tight">
                Kartu Penilaian Kesamaptaan Jasmani TNI AD
              </h2>
              <p className="text-[11px] text-slate-600">
                Blangko Perorangan Garjas A, Garjas B, dan Ketangkasan Renang 50m
              </p>
            </div>
          </div>
          <div className="text-right shrink-0 border border-[#1E3320]/40 rounded-md px-3 py-1.5 bg-[#F4F7F2]">
            <p className="text-[10px] font-semibold uppercase text-[#375239]">
              Golongan Umur
            </p>
            <p className="text-sm font-bold text-slate-950">
              {evaluation.ageGroup.label}
            </p>
            <p className="text-[10px] font-mono-tabular text-slate-600">
              {evaluation.ageGroup.minAge}–{evaluation.ageGroup.maxAge} Thn
            </p>
          </div>
        </div>
      </div>

      {/* Identitas Prajurit */}
      <div className="mt-4 flex items-stretch gap-3 border border-slate-300 rounded-md p-3.5 bg-slate-50/70">
        {soldierPhotoUrl && (
          <div className="w-[76px] h-[100px] shrink-0 rounded border border-slate-400 overflow-hidden bg-slate-200 self-center">
            <img
              src={soldierPhotoUrl}
              alt="Pas Foto Prajurit"
              className="w-full h-full object-cover object-top"
            />
          </div>
        )}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-8 gap-y-1.5">
          <div className="flex items-baseline gap-2">
            <span className="w-28 shrink-0 text-slate-600 font-medium">
              Nama Lengkap
            </span>
            <span className="font-semibold text-slate-950">
              : {valOrBlank(input.nama)}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="w-28 shrink-0 text-slate-600 font-medium">
              Jenis Kelamin
            </span>
            <span className="font-semibold text-slate-950">
              : {input.gender === 'pria' ? 'Pria' : 'Wanita (Kowad)'}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="w-28 shrink-0 text-slate-600 font-medium">
              Pangkat / Korps
            </span>
            <span className="font-semibold text-slate-950">
              : {valOrBlank(input.pangkat)}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="w-28 shrink-0 text-slate-600 font-medium">
              Usia / Kategori
            </span>
            <span className="font-semibold text-slate-950 font-mono-tabular">
              : {input.age} Tahun ({evaluation.ageGroup.label})
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="w-28 shrink-0 text-slate-600 font-medium">
              NRP
            </span>
            <span className="font-semibold text-slate-950 font-mono-tabular">
              : {valOrBlank(input.nrp)}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="w-28 shrink-0 text-slate-600 font-medium">
              Tanggal Uji
            </span>
            <span className="font-semibold text-slate-950">
              : {todayFormatted}
            </span>
          </div>
          <div className="flex items-baseline gap-2 sm:col-span-2 print:col-span-2">
            <span className="w-28 shrink-0 text-slate-600 font-medium">
              Kompi / Peleton
            </span>
            <span className="font-semibold text-slate-950">
              : {valOrBlank(input.satuanKompi)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabel Nilai Materi */}
      <div className="mt-4 overflow-hidden border border-slate-400 rounded-md">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-900 text-white text-[11px] uppercase tracking-wide">
              <th className="py-2 px-3 border-r border-slate-700 w-10 text-center">
                No
              </th>
              <th className="py-2 px-3 border-r border-slate-700">
                Materi Kesamaptaan
              </th>
              <th className="py-2 px-3 border-r border-slate-700 text-right">
                Prestasi / Hasil
              </th>
              <th className="py-2 px-3 border-r border-slate-700 text-right">
                Nilai
              </th>
              <th className="py-2 px-3 text-center">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300">
            {evaluation.items.map((item, idx) => (
              <tr
                key={item.key}
                className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}
              >
                <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-tabular text-slate-600">
                  {idx + 1}
                </td>
                <td className="py-2 px-3 border-r border-slate-300 font-semibold text-slate-900">
                  {item.label}
                  <span className="block text-[10px] font-normal text-slate-500">
                    {item.key === 'lari'
                      ? 'Garjas A (Bobot 50%)'
                      : item.key === 'renang'
                        ? 'Ketangkasan Renang (Bobot 15%)'
                        : 'Garjas B (Dirata-ratakan, Bobot 50%)'}
                  </span>
                </td>
                <td className="py-2 px-3 border-r border-slate-300 text-right font-mono-tabular font-medium text-slate-900">
                  {item.rawDisplay}
                </td>
                <td
                  className={`py-2 px-3 border-r border-slate-300 text-right font-mono-tabular font-bold ${
                    item.isNilaiMati
                      ? 'text-red-700'
                      : item.score >= 61
                        ? 'text-emerald-800'
                        : 'text-amber-700'
                  }`}
                >
                  {item.rawDisplay === '—' ? '—' : item.score}
                </td>
                <td className="py-2 px-3 text-center text-[11px] font-semibold">
                  {item.rawDisplay === '—' ? (
                    <span className="text-slate-400">Belum Diisi</span>
                  ) : item.isNilaiMati ? (
                    <span className="text-red-700">Nilai Mati (&lt; 41)</span>
                  ) : item.score >= 81 ? (
                    <span className="text-emerald-800">Baik Sekali</span>
                  ) : item.score >= 61 ? (
                    <span className="text-emerald-700">Memenuhi (≥ 61)</span>
                  ) : (
                    <span className="text-amber-700">Di Bawah 61</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ringkasan Perhitungan & Status Akhir */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-4 items-stretch">
        <div className="sm:col-span-7 print:col-span-7 border border-slate-300 rounded-md p-3.5 space-y-1.5 bg-white">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-700 pb-1 border-b border-slate-200">
            Rekapitulasi Perhitungan Nilai
          </p>
          <div className="flex justify-between">
            <span className="text-slate-600">Nilai Garjas A (Lari 12 Menit)</span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {evaluation.nilaiA}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Nilai Rata-rata Garjas B</span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {evaluation.rataRataB.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">
              Nilai Dasar (50% A + 50% Rata B)
            </span>
            <span className="font-mono-tabular font-bold text-slate-900">
              {evaluation.nilaiDasar.toFixed(2)}
            </span>
          </div>
          {evaluation.useRenang && evaluation.nilaiRenang !== null && (
            <div className="flex justify-between">
              <span className="text-slate-600">
                Nilai Renang 50m (Bobot 15%)
              </span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {evaluation.nilaiRenang}
              </span>
            </div>
          )}
          <div className="flex justify-between pt-1.5 border-t border-slate-200 text-xs">
            <span className="font-bold text-slate-950">Catatan Sesi</span>
            <span className="text-slate-700 text-right max-w-[60%]">
              {input.catatan.trim() || '—'}
            </span>
          </div>
        </div>

        <div
          className={`sm:col-span-5 print:col-span-5 border-2 rounded-md p-3.5 flex flex-col justify-between ${
            evaluation.isLulus
              ? 'border-emerald-700 bg-emerald-50/70'
              : 'border-red-700 bg-red-50/70'
          }`}
        >
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-700">
              Nilai Akhir
            </span>
            <span className="text-[11px] font-semibold text-slate-700">
              Predikat: {evaluation.predikat.label} ({evaluation.predikat.code})
            </span>
          </div>
          <p className="font-mono-tabular text-3xl font-extrabold text-slate-950 my-1">
            {evaluation.nilaiAkhir.toFixed(2)}
          </p>
          <div className="pt-1.5 border-t border-slate-300/80">
            <p
              className={`text-sm font-extrabold tracking-wide ${
                evaluation.isLulus ? 'text-emerald-800' : 'text-red-800'
              }`}
            >
              STATUS: {evaluation.isLulus ? 'LULUS' : 'TIDAK LULUS'}
            </p>
            {!evaluation.isLulus && evaluation.hasNilaiMati && (
              <p className="text-[10px] text-red-700 mt-0.5">
                Nilai mati (&lt; 41): {evaluation.nilaiMatiItems.join(', ')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Kolom Tanda Tangan */}
      <div className="mt-7 grid grid-cols-3 gap-6 text-center text-[11px] text-slate-800">
        <div>
          <p>Mengetahui,</p>
          <p className="font-semibold">Komandan / Perwira Jasmani</p>
          <div className="h-14" />
          <p className="font-semibold border-t border-slate-400 pt-1 mx-3">
            (...............................................)
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">NRP.</p>
        </div>
        <div>
          <p>Penguji / Pencatat,</p>
          <p className="font-semibold">Tim Penguji Garjas</p>
          <div className="h-14" />
          <p className="font-semibold border-t border-slate-400 pt-1 mx-3">
            (...............................................)
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">NRP.</p>
        </div>
        <div>
          <p>Yang Diuji,</p>
          <p className="font-semibold">
            {input.pangkat.trim() ? input.pangkat.trim() : 'Prajurit Yonif TP 859/RBK'}
          </p>
          <div className="h-14" />
          <p className="font-semibold border-t border-slate-400 pt-1 mx-3">
            {input.nama.trim()
              ? input.nama.trim()
              : '(...............................................)'}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5 font-mono-tabular">
            {input.nrp.trim() ? `NRP. ${input.nrp.trim()}` : 'NRP.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export const PrintBlangkoModal: React.FC<PrintBlangkoModalProps> = ({
  isOpen,
  onClose,
  input,
  evaluation,
  soldierPhotoUrl,
  onChangePhoto,
}) => {
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onChangePhoto) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangePhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blangko-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-[#111814] border border-[#28362D] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#1F2B24] bg-[#0B100D]">
          <div>
            <h2
              id="blangko-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#F3F6F4]"
            >
              Pratinjau Blangko Resmi Perorangan
            </h2>
            <p className="text-xs text-[#8D9C92]">
              Tambahkan pas foto bila diperlukan, lalu cetak atau simpan PDF ukuran A4.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onChangePhoto && (
              <>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="min-h-[42px] px-3.5 inline-flex items-center gap-2 bg-[#16231A] hover:bg-[#1E3124] border border-[#2D4433] text-[#E6B82E] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>{soldierPhotoUrl ? 'Ganti Foto' : 'Tambah Foto'}</span>
                </button>
                {soldierPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => onChangePhoto(null)}
                    aria-label="Hapus foto dari blangko"
                    className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center bg-[#1F1515] hover:bg-[#2E1D1D] border border-[#3E2626] text-[#E58A8A] rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-4 inline-flex items-center gap-2 bg-[#6F8F3D] hover:bg-[#7D9F47] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau blangko"
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center bg-[#151E19] hover:bg-[#1E2A23] border border-[#233028] text-[#B4C0B8] hover:text-white rounded-xl transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-[#18211C]">
          <div className="max-w-[794px] mx-auto rounded-lg overflow-hidden shadow-2xl border border-slate-300">
            <PrintBlangkoSheet
              input={input}
              evaluation={evaluation}
              soldierPhotoUrl={soldierPhotoUrl}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
