import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  MapPin,
  Scale,
  Timer,
} from 'lucide-react';

interface HomeViewProps {
  onGoToCalculator: () => void;
  onGoToRunTracker: () => void;
  onGoToPostur: () => void;
  onGoToTimer: () => void;
  onOpenNorma: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onGoToCalculator,
  onGoToRunTracker,
  onGoToPostur,
  onGoToTimer,
  onOpenNorma,
}) => {
  return (
    <div className="pt-4 sm:pt-8 md:pt-12 pb-8">
      {/* Hero Section bersih dengan fokus pada peta komando Indonesia */}
      <section className="max-w-3xl space-y-5">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#0A1D11]/90 border border-[#265635] text-[11px] font-semibold tracking-wider text-[#8ED49B] uppercase">
          <span>Portal Kesamaptaan Jasmani · Yonif TP 859/RBK</span>
        </div>

        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] text-[#D7E4DA] uppercase">
            Selamat Datang Prajurit Yonif TP 859/RBK
          </p>
          <div className="flex items-center gap-3 text-[11px] italic text-[#7EA086]">
            <span className="h-px w-8 bg-[#2E5739]" />
            <span>pada</span>
            <span className="h-px w-16 bg-[#2E5739]" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl md:text-[56px] font-extrabold tracking-wide leading-[1.03] uppercase">
            <span className="text-[#E6B82E] drop-shadow-[0_2px_16px_rgba(226,184,46,0.22)]">
              Kalkulator Nilai
            </span>
            <br />
            <span className="text-[#F3F6F0]">Garjas TNI AD</span>
          </h1>
        </div>

        <p className="text-sm sm:text-[15px] text-[#B4C4B8] max-w-xl leading-relaxed">
          Hitung nilai{' '}
          <strong className="text-[#EEF2EB] font-semibold">
            Garjas A (Lari 12 Menit)
          </strong>
          ,{' '}
          <strong className="text-[#EEF2EB] font-semibold">
            Garjas B (Pull Up, Sit Up, Push Up, Shuttle Run)
          </strong>
          ,{' '}
          <strong className="text-[#EEF2EB] font-semibold">
            Renang Dasar 50 Meter
          </strong>
          , rekam rute{' '}
          <strong className="text-[#EEF2EB] font-semibold">RABEKA RUN</strong>,
          serta cek{' '}
          <strong className="text-[#EEF2EB] font-semibold">
            Postur &amp; IMT TNI AD
          </strong>{' '}
          berdasarkan norma Golongan Umur I–VI dan cetak langsung ke blangko
          resmi perorangan.
        </p>

        {/* CTA Utama */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onGoToCalculator}
            className="min-h-[46px] px-5 sm:px-6 inline-flex items-center justify-center gap-2.5 bg-[#E6B82E] hover:bg-[#F0C643] active:scale-[0.99] text-[#08110A] text-sm font-bold rounded-xl shadow-[0_6px_22px_rgba(230,184,46,0.28)] transition-all whitespace-nowrap"
          >
            <Calculator className="w-4 h-4" />
            <span>Buka Kalkulator</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onGoToRunTracker}
            className="min-h-[46px] px-5 inline-flex items-center justify-center gap-2 bg-[#FC4C02] hover:bg-[#FF5E1A] active:scale-[0.99] text-white text-sm font-bold rounded-xl shadow-[0_6px_20px_rgba(252,76,2,0.28)] transition-all whitespace-nowrap"
          >
            <MapPin className="w-4 h-4" />
            <span>RABEKA RUN</span>
          </button>

          <button
            type="button"
            onClick={onGoToPostur}
            className="min-h-[46px] px-5 inline-flex items-center justify-center gap-2 bg-[#F3F6F4] hover:bg-white active:scale-[0.99] text-[#08110A] text-sm font-bold rounded-xl shadow-sm transition-all whitespace-nowrap"
          >
            <Scale className="w-4 h-4" />
            <span>Postur &amp; IMT</span>
          </button>

          <button
            type="button"
            onClick={onGoToTimer}
            className="min-h-[46px] px-4 inline-flex items-center justify-center gap-2 bg-[#09150D]/85 hover:bg-[#112417] border border-[#284730] hover:border-[#D4AF37]/60 text-[#DCE8DF] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
          >
            <Timer className="w-4 h-4 text-[#8FD47E]" />
            <span>Waktu Latihan</span>
          </button>

          <button
            type="button"
            onClick={onOpenNorma}
            className="min-h-[46px] px-4 inline-flex items-center justify-center gap-2 bg-[#09150D]/85 hover:bg-[#112417] border border-[#284730] hover:border-[#D4AF37]/60 text-[#E2C15A] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#D4AF37]" />
            <span>Tabel Norma I–VI</span>
          </button>
        </div>
      </section>
    </div>
  );
};
