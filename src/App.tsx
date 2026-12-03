import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  History,
  Home,
  MapPin,
  Scale,
  Timer,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { HomeView } from './components/HomeView';
import { IndonesiaMapBackdrop } from './components/IndonesiaMapBackdrop';
import { KalkulatorView } from './components/KalkulatorView';
import { NormaModal } from './components/NormaModal';
import {
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';
import { PosturView } from './components/PosturView';
import { RiwayatView } from './components/RiwayatView';
import { StravaRunView } from './components/StravaRunView';
import { TimerMode, TimerView } from './components/TimerView';
import { evaluateGarjas } from './data/garjasScoring';
import {
  AppPage,
  GarjasHistoryRecord,
  GarjasInput,
  PosturInput,
  StravaRunRecord,
} from './types/garjas';
import {
  DEFAULT_INPUT,
  DEFAULT_POSTUR_INPUT,
  loadDraftInput,
  loadHistory,
  loadPosturInput,
  loadRunHistory,
  saveDraftInput,
  saveHistory,
  savePosturInput,
  saveRunHistory,
} from './utils/storage';

const PAGE_HEADINGS: Record<
  Exclude<AppPage, 'home'>,
  { title: string; subtitle: string }
> = {
  kalkulator: {
    title: 'Kalkulator Nilai Garjas TNI AD',
    subtitle:
      'Konversi skor Garjas A, Garjas B, dan Renang 50m berdasarkan jenis kelamin serta Golongan I–VI (usia 18–47 tahun).',
  },
  lari: {
    title: 'RABEKA RUN',
    subtitle:
      'Pelacak lari GPS real-time dengan rute peta interaktif, jarak, pace, split, proyeksi nilai Garjas A, cetak kartu foto, dan ekspor GPX.',
  },
  postur: {
    title: 'Kalkulator Postur & IMT TNI AD',
    subtitle:
      'Evaluasi Indeks Massa Tubuh, Berat Badan Ideal (Broca), ambang batas non-gemuk, dan kesiapan postur sebelum tes Garjas.',
  },
  timer: {
    title: 'Penghitung Waktu & Latihan',
    subtitle:
      'Penghitung mundur 12 menit dan 1 menit dengan aba-aba peluit serta pencatat putaran dan repetisi.',
  },
  riwayat: {
    title: 'Riwayat Progres Kesamaptaan',
    subtitle:
      'Pantau perkembangan nilai Garjas, grafik tren kelulusan, dan ekspor catatan latihan.',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [timerMode, setTimerMode] = useState<TimerMode>('12min');
  const [input, setInput] = useState<GarjasInput>(() => loadDraftInput());
  const [posturInput, setPosturInput] = useState<PosturInput>(() =>
    loadPosturInput(),
  );
  const [history, setHistory] = useState<GarjasHistoryRecord[]>(() =>
    loadHistory(),
  );
  const [runHistory, setRunHistory] = useState<StravaRunRecord[]>(() =>
    loadRunHistory(),
  );
  const [isNormaOpen, setIsNormaOpen] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const evaluation = useMemo(() => evaluateGarjas(input), [input]);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  useEffect(() => {
    saveDraftInput(input);
  }, [input]);

  useEffect(() => {
    savePosturInput(posturInput);
  }, [posturInput]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveRunHistory(runHistory);
  }, [runHistory]);

  const handleSaveHistory = () => {
    if (!evaluation.isComplete) return;
    const newRecord: GarjasHistoryRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      input: { ...input },
      evaluation,
    };
    setHistory((prev) => [newRecord, ...prev]);
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setHistory([]);
  };

  const handleLoadToCalculator = (loadedInput: GarjasInput) => {
    setInput({ ...loadedInput });
    setActivePage('kalkulator');
  };

  const handleApplyFromTimer = (patch: Partial<GarjasInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
  };

  const handleGoToTimer = (mode: TimerMode) => {
    setTimerMode(mode);
    setActivePage('timer');
  };

  const handleSaveRun = (run: StravaRunRecord) => {
    setRunHistory((prev) => [run, ...prev]);
  };

  const handleDeleteRun = (id: string) => {
    setRunHistory((prev) => prev.filter((r) => r.id !== id));
  };

  const handleToggleRunKudos = (id: string) => {
    setRunHistory((prev) =>
      prev.map((r) => (r.id === id ? { ...r, kudos: r.kudos + 1 } : r)),
    );
  };

  const handleApplyRunToCalculator = (distanceMeters: number) => {
    setInput((prev) => ({
      ...prev,
      lariMeter: String(Math.round(distanceMeters)),
    }));
    setActivePage('kalkulator');
  };

  const heading =
    activePage === 'home' ? null : PAGE_HEADINGS[activePage];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen text-[#E6ECE8] flex flex-col">
        <IndonesiaMapBackdrop />

        {quotaExceeded && (
          <div className="no-print bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner,
              visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {/* Top Bar: 3-Zone Contract di Desktop, Compact Bar di Mobile */}
        <header className="no-print sticky top-0 z-30 h-[48px] md:h-16 bg-[#050C07]/84 backdrop-blur-md border-b border-[#1D3022]">
          <div
            className="h-[2.5px] w-full bg-gradient-to-r from-[#3A531E] via-[#D4AF37] to-[#3A531E]"
            aria-hidden="true"
          />
          <div className="max-w-7xl mx-auto h-[calc(100%-2.5px)] px-4 sm:px-6 flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => setActivePage('home')}
              className="font-display text-xl md:text-2xl font-bold tracking-wider text-[#F3F6F0] whitespace-nowrap shrink-0 text-left inline-flex items-center gap-2.5"
            >
              <span className="w-8 h-8 md:w-10 md:h-10 rounded-full overflow-hidden border border-[#D4AF37]/65 bg-[#08100A] shrink-0 shadow-[0_0_12px_rgba(212,175,55,0.2)]">
                <img
                  src="/assets/aistudio/images_2815212d.jpg"
                  alt="Logo Yonif TP 859/RBK"
                  className="w-full h-full object-cover scale-[1.06]"
                />
              </span>
              <span>RABEKA JASMIL</span>
            </button>

            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-5"
            >
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'kalkulator', label: 'Kalkulator' },
                  { id: 'lari', label: 'RABEKA RUN' },
                  { id: 'postur', label: 'Postur & IMT' },
                  { id: 'timer', label: 'Waktu Latihan' },
                  { id: 'riwayat', label: `Riwayat (${history.length})` },
                ] as const
              ).map((nav) => {
                const active = activePage === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => setActivePage(nav.id)}
                    className={`relative min-h-[42px] px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center ${
                      active
                        ? 'text-[#F3F6F0]'
                        : 'text-[#8E9F91] hover:text-[#EEF2EB]'
                    }`}
                  >
                    <span>{nav.label}</span>
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-underline"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#648C35] via-[#D4AF37] to-[#648C35] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => setIsNormaOpen(true)}
                className="min-h-[38px] md:min-h-[40px] px-3.5 md:px-4 inline-flex items-center gap-2 bg-[#101711] hover:bg-[#18231A] border border-[#2A3B2C] hover:border-[#D4AF37]/50 text-xs font-semibold text-[#E2C15A] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-[#D4AF37]" />
                <span>Tabel Norma</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12">
          {heading && (
            <div
              className={`${
                activePage === 'kalkulator' || activePage === 'lari'
                  ? 'no-print '
                  : ''
              }mb-6 pb-5 border-b border-[#1D281F] flex flex-col md:flex-row md:items-end justify-between gap-4`}
            >
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#D4AF37] uppercase mb-0.5">
                  Pembinaan Jasmani Militer · Yonif TP 859/RBK
                </p>
                <h1 className="font-display text-2xl sm:text-3xl md:text-[34px] font-bold tracking-wide text-[#F3F6F0] leading-tight">
                  {heading.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#92A394] mt-1 max-w-2xl leading-relaxed">
                  {heading.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-3 divide-x divide-[#223024] bg-[#09130C]/80 backdrop-blur-[3px] border border-[#223527] rounded-xl py-2.5 px-1 shrink-0 shadow-[inset_0_1px_0_rgba(212,175,55,0.08)]">
                <div className="px-3 text-left sm:text-center">
                  <p className="text-[10px] text-[#839485]">Golongan</p>
                  <p className="text-xs font-bold text-[#E2C15A] whitespace-nowrap mt-0.5">
                    {evaluation.ageGroup.label} ({evaluation.ageGroup.minAge}–
                    {evaluation.ageGroup.maxAge})
                  </p>
                </div>
                <div className="px-3 text-left sm:text-center">
                  <p className="text-[10px] text-[#839485]">Kategori</p>
                  <p className="text-xs font-semibold text-[#EEF2EB] whitespace-nowrap mt-0.5">
                    {input.gender === 'pria' ? 'Pria' : 'Wanita'} · {input.age}{' '}
                    Thn
                  </p>
                </div>
                <div className="px-3 text-left sm:text-center">
                  <p className="text-[10px] text-[#839485]">Syarat Lulus</p>
                  <p className="font-mono-tabular text-xs font-semibold text-[#9CC35B] whitespace-nowrap mt-0.5">
                    ≥ 61.00
                  </p>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activePage === 'home' && (
                <HomeView
                  onGoToCalculator={() => setActivePage('kalkulator')}
                  onGoToRunTracker={() => setActivePage('lari')}
                  onGoToPostur={() => setActivePage('postur')}
                  onGoToTimer={() => setActivePage('timer')}
                  onOpenNorma={() => setIsNormaOpen(true)}
                />
              )}

              {activePage === 'kalkulator' && (
                <KalkulatorView
                  input={input}
                  evaluation={evaluation}
                  onChange={setInput}
                  onReset={() =>
                    setInput({
                      ...DEFAULT_INPUT,
                      nama: input.nama,
                      pangkat: input.pangkat,
                      nrp: input.nrp,
                      satuanKompi: input.satuanKompi,
                      gender: input.gender,
                      age: input.age,
                    })
                  }
                  onSaveHistory={handleSaveHistory}
                  onOpenNorma={() => setIsNormaOpen(true)}
                  onGoToTimer={handleGoToTimer}
                />
              )}

              {activePage === 'lari' && (
                <StravaRunView
                  gender={input.gender}
                  age={input.age}
                  weightKg={posturInput.beratKg}
                  runnerName={[input.pangkat.trim(), input.nama.trim()]
                    .filter(Boolean)
                    .join(' ')}
                  runnerUnit={input.satuanKompi.trim() || 'Yonif TP 859/RBK'}
                  runs={runHistory}
                  onSaveRun={handleSaveRun}
                  onDeleteRun={handleDeleteRun}
                  onToggleKudos={handleToggleRunKudos}
                  onApplyToCalculator={handleApplyRunToCalculator}
                />
              )}

              {activePage === 'postur' && (
                <PosturView
                  postur={posturInput}
                  garjasInput={input}
                  onChangePostur={setPosturInput}
                  onChangeGender={(gender) =>
                    setInput((prev) => ({ ...prev, gender }))
                  }
                  onResetPostur={() => setPosturInput(DEFAULT_POSTUR_INPUT)}
                  onGoToCalculator={() => setActivePage('kalkulator')}
                />
              )}

              {activePage === 'timer' && (
                <TimerView
                  mode={timerMode}
                  onModeChange={setTimerMode}
                  gender={input.gender}
                  age={input.age}
                  onApplyToCalculator={handleApplyFromTimer}
                />
              )}

              {activePage === 'riwayat' && (
                <RiwayatView
                  records={history}
                  onDeleteRecord={handleDeleteRecord}
                  onClearAll={handleClearAll}
                  onLoadToCalculator={handleLoadToCalculator}
                  onGoToCalculator={() => setActivePage('kalkulator')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Unit Footer */}
        <footer className="no-print relative z-10 hidden md:block border-t border-[#161F19] py-5 text-center text-xs text-[#6B7A70]">
          Yonif TP 859/RBK · Kalkulator &amp; Pelacak Kesamaptaan Jasmani TNI AD
        </footer>

        {/* Bottom Tab Navigation (Mobile Only, compact 54px height) */}
        <nav
          aria-label="Navigasi bawah seluler"
          className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#080D09]/95 backdrop-blur-md border-t border-[#1E2B20] pb-safe"
        >
          <div className="grid grid-cols-6 h-[54px] items-center">
            {(
              [
                { id: 'home', label: 'Home', Icon: Home },
                { id: 'kalkulator', label: 'Nilai', Icon: Calculator },
                { id: 'lari', label: 'RABEKA RUN', Icon: MapPin },
                { id: 'postur', label: 'Postur', Icon: Scale },
                { id: 'timer', label: 'Waktu', Icon: Timer },
                {
                  id: 'riwayat',
                  label: `Riwayat (${history.length})`,
                  Icon: History,
                },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActivePage(id)}
                  className={`relative min-h-[44px] h-full px-0.5 flex flex-col items-center justify-center transition-colors ${
                    active
                      ? 'text-[#E2C15A]'
                      : 'text-[#819285] hover:text-[#EEF2EB]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-nav-indicator"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute top-0 inset-x-3 h-0.5 bg-gradient-to-r from-[#648C35] via-[#D4AF37] to-[#648C35] rounded-b"
                    />
                  )}
                  <Icon className="w-[18px] h-[18px]" />
                  <span className="text-[9.5px] leading-tight font-medium mt-0.5 whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        <NormaModal
          isOpen={isNormaOpen}
          onClose={() => setIsNormaOpen(false)}
          initialGender={input.gender}
          activeGolongan={evaluation.ageGroup.golongan}
        />

        <OfflineIndicator />
      </div>
    </MotionConfig>
  );
}
