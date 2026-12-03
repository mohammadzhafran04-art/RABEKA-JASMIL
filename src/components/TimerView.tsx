import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Flag,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatSecondsToMMSS,
  getAgeGroup,
  lariThresholdForScore,
  pullUpThresholdForScore,
  pushUpThresholdForScore,
  scoreLari,
  scorePullUp,
  scorePushUp,
  scoreRenang,
  scoreShuttle,
  scoreSitUp,
  sitUpThresholdForScore,
} from '../data/garjasScoring';
import { Gender } from '../types/garjas';
import { playToneCue } from '../utils/audioCue';

export type TimerMode = '12min' | '1min' | 'stopwatch';
type Exercise1Min = 'pullUpReps' | 'sitUpReps' | 'pushUpReps';

interface TimerViewProps {
  mode: TimerMode;
  onModeChange: (mode: TimerMode) => void;
  gender: Gender;
  age: number;
  onApplyToCalculator: (
    patch: Partial<{
      lariMeter: string;
      pullUpReps: string;
      sitUpReps: string;
      pushUpReps: string;
      shuttleDetik: string;
      useRenang: boolean;
      renangDetik: string;
    }>,
  ) => void;
}

interface LapEntry {
  id: number;
  elapsedMs: number;
  splitMs: number;
}

const DURATION_12MIN = 12 * 60 * 1000;
const DURATION_1MIN = 60 * 1000;

function formatClock(ms: number): string {
  const safe = Math.max(0, ms);
  const totalSeconds = Math.floor(safe / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const centis = Math.floor((safe % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

export const TimerView: React.FC<TimerViewProps> = ({
  mode,
  onModeChange,
  gender,
  age,
  onApplyToCalculator,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [prepRemainingSec, setPrepRemainingSec] = useState<number | null>(null);
  const [usePrep5s, setUsePrep5s] = useState(false);
  const [muted, setMuted] = useState(false);

  const [trackMeters, setTrackMeters] = useState<100 | 200 | 400>(400);
  const [laps, setLaps] = useState<LapEntry[]>([]);

  const [exercise1Min, setExercise1Min] = useState<Exercise1Min>('pushUpReps');
  const [repCount, setRepCount] = useState(0);

  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const cuesFiredRef = useRef<Set<string>>(new Set());

  const ageGroup = getAgeGroup(age);

  const targetDuration =
    mode === '12min' ? DURATION_12MIN : mode === '1min' ? DURATION_1MIN : 0;

  const handleSwitchMode = (nextMode: TimerMode) => {
    if (nextMode === mode) return;
    setIsRunning(false);
    setElapsedMs(0);
    setPrepRemainingSec(null);
    setLaps([]);
    setRepCount(0);
    cuesFiredRef.current.clear();
    onModeChange(nextMode);
  };

  useEffect(() => {
    if (!isRunning) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      if (prepRemainingSec !== null) {
        setPrepRemainingSec((prev) => {
          if (prev === null) return null;
          const next = prev - delta / 1000;
          const ceilPrev = Math.ceil(prev);
          const ceilNext = Math.ceil(next);
          if (ceilNext < ceilPrev && ceilNext > 0 && ceilNext <= 3) {
            playToneCue('tick', muted);
          }
          if (next <= 0) {
            playToneCue('start', muted);
            return null;
          }
          return next;
        });
      } else {
        setElapsedMs((prev) => {
          const next = prev + delta;

          if (mode === '12min' || mode === '1min') {
            const remMs = targetDuration - next;
            const remSec = Math.ceil(remMs / 1000);

            if (
              mode === '12min' &&
              remSec === 360 &&
              !cuesFiredRef.current.has('half12')
            ) {
              cuesFiredRef.current.add('half12');
              playToneCue('halfway', muted);
            }
            if (
              mode === '12min' &&
              remSec === 60 &&
              !cuesFiredRef.current.has('1minleft')
            ) {
              cuesFiredRef.current.add('1minleft');
              playToneCue('halfway', muted);
            }
            if (
              mode === '1min' &&
              remSec === 30 &&
              !cuesFiredRef.current.has('half1')
            ) {
              cuesFiredRef.current.add('half1');
              playToneCue('halfway', muted);
            }
            if (
              remSec <= 5 &&
              remSec >= 1 &&
              !cuesFiredRef.current.has(`tick-${remSec}`)
            ) {
              cuesFiredRef.current.add(`tick-${remSec}`);
              playToneCue('tick', muted);
            }

            if (next >= targetDuration) {
              playToneCue('finish', muted);
              setIsRunning(false);
              return targetDuration;
            }
          }
          return next;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isRunning, mode, targetDuration, muted, prepRemainingSec]);

  const handleStartPause = () => {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (mode !== 'stopwatch' && elapsedMs >= targetDuration) {
      setElapsedMs(0);
      cuesFiredRef.current.clear();
    }
    if (elapsedMs === 0 && prepRemainingSec === null) {
      if (mode === '1min' && usePrep5s) {
        setPrepRemainingSec(5);
        playToneCue('tick', muted);
      } else {
        playToneCue('start', muted);
      }
    }
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedMs(0);
    setPrepRemainingSec(null);
    setLaps([]);
    setRepCount(0);
    cuesFiredRef.current.clear();
  };

  const handleRecordLap = () => {
    const prevElapsed = laps.length > 0 ? laps[0].elapsedMs : 0;
    const split = Math.max(0, elapsedMs - prevElapsed);
    setLaps((prev) => [
      { id: prev.length + 1, elapsedMs, splitMs: split },
      ...prev,
    ]);
    playToneCue('tap', muted);
  };

  const handleTapRep = () => {
    setRepCount((c) => c + 1);
    playToneCue('tap', muted);
  };

  // Pintasan keyboard (Spasi: Mulai/Jeda, L: Catat Putaran atau +1 Rep)
  const actionsRef = useRef({
    handleStartPause,
    handleRecordLap,
    handleTapRep,
    mode,
    isRunning,
    elapsedMs,
  });
  actionsRef.current = {
    handleStartPause,
    handleRecordLap,
    handleTapRep,
    mode,
    isRunning,
    elapsedMs,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        actionsRef.current.handleStartPause();
      } else if (e.code === 'KeyL') {
        e.preventDefault();
        if (actionsRef.current.mode === '1min') {
          actionsRef.current.handleTapRep();
        } else if (
          actionsRef.current.isRunning ||
          actionsRef.current.elapsedMs > 0
        ) {
          actionsRef.current.handleRecordLap();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerSentFeedback = (label: string) => {
    setSentNotice(label);
    setTimeout(() => setSentNotice(null), 2600);
  };

  const displayMs =
    mode === 'stopwatch'
      ? elapsedMs
      : Math.max(0, targetDuration - elapsedMs);

  const progressRatio =
    mode === 'stopwatch'
      ? (elapsedMs % 60000) / 60000
      : Math.min(1, Math.max(0, elapsedMs / targetDuration));

  const totalMeters = laps.length * trackMeters;
  const elapsedMinutes = elapsedMs / 60000;
  const estimated12MinMeters =
    totalMeters > 0 && elapsedMs > 5000
      ? Math.round((totalMeters / elapsedMs) * DURATION_12MIN)
      : totalMeters;
  const paceMinPerKm =
    totalMeters > 0 && elapsedMinutes > 0
      ? (elapsedMinutes / (totalMeters / 1000)).toFixed(2)
      : '—';

  const targetLari61 = lariThresholdForScore(61, gender, age);
  const targetLapSec61 =
    targetLari61 > 0 ? Math.round((720 / targetLari61) * trackMeters) : 0;

  const target1Min61 =
    exercise1Min === 'pullUpReps'
      ? pullUpThresholdForScore(61, gender, age)
      : exercise1Min === 'sitUpReps'
        ? sitUpThresholdForScore(61, gender, age)
        : pushUpThresholdForScore(61, gender, age);

  const target1Min100 =
    exercise1Min === 'pullUpReps'
      ? pullUpThresholdForScore(100, gender, age)
      : exercise1Min === 'sitUpReps'
        ? sitUpThresholdForScore(100, gender, age)
        : pushUpThresholdForScore(100, gender, age);

  const liveLariScore =
    totalMeters > 0 ? scoreLari(estimated12MinMeters, gender, age) : null;
  const live1MinScore =
    repCount > 0
      ? exercise1Min === 'pullUpReps'
        ? scorePullUp(repCount, gender, age)
        : exercise1Min === 'sitUpReps'
          ? scoreSitUp(repCount, gender, age)
          : scorePushUp(repCount, gender, age)
      : null;
  const liveShuttleScore =
    elapsedMs > 0 ? scoreShuttle(elapsedMs / 1000, gender, age) : null;
  const liveRenangScore =
    elapsedMs > 0 ? scoreRenang(elapsedMs / 1000, gender, age) : null;

  const dialSize = 276;
  const cx = dialSize / 2;
  const cy = dialSize / 2;
  const ringRadius = 114;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    mode === 'stopwatch' ? 0 : ringCircumference * (1 - progressRatio);

  // Koordinat penanda jarum / sweep dot di ring
  const sweepAngleRad = (progressRatio * 360 - 90) * (Math.PI / 180);
  const sweepX = cx + ringRadius * Math.cos(sweepAngleRad);
  const sweepY = cy + ringRadius * Math.sin(sweepAngleRad);

  const bezelTicks = Array.from({ length: 60 }, (_, i) => {
    const angle = (i / 60) * 360 - 90;
    const rad = (angle * Math.PI) / 180;
    const isMajor = i % 5 === 0;
    const r1 = ringRadius - 14;
    const r2 = ringRadius - (isMajor ? 22 : 18);
    return {
      x1: cx + r1 * Math.cos(rad),
      y1: cy + r1 * Math.sin(rad),
      x2: cx + r2 * Math.cos(rad),
      y2: cy + r2 * Math.sin(rad),
      isMajor,
    };
  });

  const dialGlowColor =
    prepRemainingSec !== null
      ? 'rgba(214, 179, 106, 0.14)'
      : mode !== 'stopwatch' && elapsedMs >= targetDuration
        ? 'rgba(226, 125, 91, 0.16)'
        : isRunning
          ? 'rgba(146, 186, 82, 0.16)'
          : 'rgba(146, 186, 82, 0.05)';

  const surfaceClass =
    'bg-[#09130C]/78 backdrop-blur-[3px] border border-[#223527] hover:border-[#32513A] rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.045)] transition-colors';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Kolom Kiri / Utama: Dial Kronograf & Kontrol */}
      <div className={`lg:col-span-7 ${surfaceClass} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#070B08] border border-[#223024] rounded-xl flex-1 min-w-[260px]">
            <button
              type="button"
              onClick={() => handleSwitchMode('12min')}
              className={`min-h-[44px] px-2.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                mode === '12min'
                  ? 'bg-[#567A2C] text-white shadow-sm'
                  : 'text-[#8E9F91] hover:text-white'
              }`}
            >
              12 Menit
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('1min')}
              className={`min-h-[44px] px-2.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                mode === '1min'
                  ? 'bg-[#567A2C] text-white shadow-sm'
                  : 'text-[#8E9F91] hover:text-white'
              }`}
            >
              1 Menit
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('stopwatch')}
              className={`min-h-[44px] px-2.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                mode === 'stopwatch'
                  ? 'bg-[#567A2C] text-white shadow-sm'
                  : 'text-[#8E9F91] hover:text-white'
              }`}
            >
              Hitung Maju
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Aktifkan suara peluit' : 'Matikan suara peluit'}
            className="min-h-[44px] px-3.5 inline-flex items-center gap-2 bg-[#080D0A] border border-[#212E26] hover:border-[#3E5245] rounded-xl text-xs font-medium text-[#C5D2C9] hover:text-white transition-colors whitespace-nowrap"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#E27D5B]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#A8C66C]" />
            )}
            <span>{muted ? 'Senyap' : 'Peluit Aktif'}</span>
          </button>
        </div>

        {/* Visual Dial Kronograf */}
        <div className="flex flex-col items-center justify-center py-2">
          <div className="relative flex items-center justify-center w-[276px] h-[276px]">
            <div
              className="absolute inset-8 rounded-full blur-2xl transition-colors duration-300 pointer-events-none"
              style={{ backgroundColor: dialGlowColor }}
              aria-hidden="true"
            />
            <svg
              width={dialSize}
              height={dialSize}
              viewBox={`0 0 ${dialSize} ${dialSize}`}
              className="relative"
              aria-hidden="true"
            >
              <circle
                cx={cx}
                cy={cy}
                r={ringRadius + 15}
                fill="#080D0A"
                stroke="#1E2922"
                strokeWidth="1"
              />
              {bezelTicks.map((t, idx) => (
                <line
                  key={idx}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={t.isMajor ? '#475B4F' : '#212C25'}
                  strokeWidth={t.isMajor ? '1.5' : '1'}
                />
              ))}
              <circle
                cx={cx}
                cy={cy}
                r={ringRadius}
                fill="none"
                stroke="#19231D"
                strokeWidth="9"
              />
              {mode !== 'stopwatch' ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={ringRadius}
                  fill="none"
                  stroke={
                    prepRemainingSec !== null
                      ? '#E2C15A'
                      : elapsedMs >= targetDuration
                        ? '#E27D5B'
                        : '#8FB84C'
                  }
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform={`rotate(-90 ${cx} ${cy})`}
                  className="transition-[stroke-dashoffset] duration-75 ease-linear"
                />
              ) : (
                <circle
                  cx={cx}
                  cy={cy}
                  r={ringRadius}
                  fill="none"
                  stroke={isRunning ? '#8FB84C' : '#35453B'}
                  strokeWidth="3"
                  strokeDasharray="6 6"
                  transform={`rotate(${(progressRatio * 360).toFixed(1)} ${cx} ${cy})`}
                />
              )}
              {(isRunning || elapsedMs > 0) && prepRemainingSec === null && (
                <circle
                  cx={sweepX}
                  cy={sweepY}
                  r="5.5"
                  fill="#F3F6F0"
                  stroke={
                    mode !== 'stopwatch' && elapsedMs >= targetDuration
                      ? '#E27D5B'
                      : '#D4AF37'
                  }
                  strokeWidth="2.5"
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              {prepRemainingSec !== null ? (
                <>
                  <span className="text-xs font-semibold text-[#D6B36A]">
                    Bersiap...
                  </span>
                  <span className="font-mono-tabular text-5xl font-bold text-[#F3F6F4] mt-1">
                    {Math.ceil(prepRemainingSec)}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[11px] font-medium text-[#8D9C92]">
                    {mode === '12min'
                      ? 'Lari 12 Menit'
                      : mode === '1min'
                        ? 'Tes 1 Menit'
                        : 'Pencatat Waktu Presisi'}
                  </span>
                  <span className="font-mono-tabular text-[40px] sm:text-[44px] leading-none font-bold tracking-tight text-[#F3F6F4] mt-2">
                    {formatClock(displayMs)}
                  </span>
                  {mode !== 'stopwatch' && elapsedMs >= targetDuration && (
                    <span className="text-xs font-semibold text-[#E88468] mt-2">
                      Waktu Habis
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 w-full max-w-md">
            <button
              type="button"
              onClick={handleStartPause}
              className="flex-1 min-w-[140px] min-h-[52px] px-5 inline-flex items-center justify-center gap-2 bg-[#567A2C] hover:bg-[#648C35] active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all whitespace-nowrap shadow-sm"
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>{elapsedMs > 0 ? 'Lanjutkan' : 'Mulai'}</span>
                </>
              )}
            </button>

            {(mode === '12min' || mode === 'stopwatch') && (
              <button
                type="button"
                onClick={handleRecordLap}
                disabled={!isRunning && elapsedMs === 0}
                className="min-h-[52px] px-4 inline-flex items-center justify-center gap-2 bg-[#070B08] hover:bg-white/5 disabled:opacity-40 border border-[#253427] text-[#EEF2EB] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
              >
                <Flag className="w-4 h-4 text-[#D4AF37]" />
                <span>{mode === '12min' ? 'Catat Putaran' : 'Catat Sela'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              aria-label="Atur ulang waktu"
              className="min-h-[52px] min-w-[52px] px-3.5 inline-flex items-center justify-center bg-[#070B08] hover:bg-white/5 border border-[#253427] text-[#A3B2A5] hover:text-white rounded-xl transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>

          {mode === '1min' && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setUsePrep5s((v) => !v)}
                className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  usePrep5s
                    ? 'bg-[#567A2C]/20 border-[#78A142]/45 text-[#D8E8BC]'
                    : 'bg-[#070B08] border-[#253427] text-[#8E9F91] hover:text-white'
                }`}
              >
                {usePrep5s
                  ? 'Persiapan 5 Detik: Aktif'
                  : 'Aktifkan Persiapan 5 Detik'}
              </button>
            </div>
          )}

          <p className="hidden sm:block text-[11px] text-[#6D7C72] mt-4">
            Pintasan papan ketik: Spasi (Mulai / Jeda) · L (
            {mode === '1min' ? '+1 Repetisi' : 'Catat Putaran / Sela'})
          </p>
        </div>
      </div>

      {/* Kolom Kanan: Panel Pendukung + Proyeksi Skor Langsung */}
      <div className="lg:col-span-5 space-y-5">
        {sentNotice && (
          <div className="px-4 py-3 rounded-xl bg-[#567A2C]/22 border border-[#78A142]/45 text-xs font-medium text-[#D8E8BC]">
            {sentNotice}
          </div>
        )}

        {mode === '12min' && (
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#1D281F]">
              <div>
                <h2 className="font-display text-xl font-bold text-[#F3F6F0]">
                  Pelacak Putaran &amp; Kecepatan Lari
                </h2>
                <p className="text-xs text-[#8E9F91] mt-0.5">
                  {gender === 'pria' ? 'Pria' : 'Wanita'} · {ageGroup.label} ·
                  Target Lulus: {targetLari61} m (
                  {formatSecondsToMMSS(targetLapSec61)}/{trackMeters}m)
                </p>
              </div>
              {liveLariScore !== null && (
                <span
                  className={`font-mono-tabular text-xs font-bold whitespace-nowrap ${
                    liveLariScore >= 81
                      ? 'text-[#E2C15A]'
                      : liveLariScore >= 61
                        ? 'text-[#98BE58]'
                        : liveLariScore >= 41
                          ? 'text-[#D6B36A]'
                          : 'text-[#E88468]'
                  }`}
                >
                  Prakiraan Skor {liveLariScore}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#070B08] border border-[#223024] rounded-xl my-4">
              {([400, 200, 100] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setTrackMeters(len)}
                  className={`min-h-[40px] text-xs font-semibold rounded-lg transition-all ${
                    trackMeters === len
                      ? 'bg-[#567A2C] text-white shadow-sm'
                      : 'text-[#8E9F91] hover:text-white'
                  }`}
                >
                  {len} m / Putaran
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 divide-x divide-[#1D2821] py-3.5 bg-[#080D0A] border border-[#212E26] rounded-xl text-center mb-4">
              <div className="px-2">
                <p className="text-[11px] text-[#8D9C92]">Jumlah Jarak</p>
                <p className="font-mono-tabular text-lg font-bold text-[#F3F6F4] mt-0.5">
                  {totalMeters} m
                </p>
              </div>
              <div className="px-2">
                <p className="text-[11px] text-[#8D9C92]">Ritme (mnt/km)</p>
                <p className="font-mono-tabular text-lg font-bold text-[#F3F6F4] mt-0.5">
                  {paceMinPerKm}
                </p>
              </div>
              <div className="px-2">
                <p className="text-[11px] text-[#8D9C92]">Proyeksi 12m</p>
                <p className="font-mono-tabular text-lg font-bold text-[#A8C66C] mt-0.5">
                  {estimated12MinMeters} m
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={totalMeters <= 0}
              onClick={() => {
                const valueToSend =
                  elapsedMs >= DURATION_12MIN - 1000
                    ? totalMeters
                    : estimated12MinMeters;
                onApplyToCalculator({ lariMeter: String(valueToSend) });
                triggerSentFeedback(
                  `Jarak ${valueToSend} m dikirim ke Kalkulator Garjas.`,
                );
              }}
              className="w-full min-h-[46px] px-4 inline-flex items-center justify-center gap-2 bg-[#080D0A] hover:bg-white/5 disabled:opacity-40 border border-[#212E26] text-[#A8C66C] text-xs font-semibold rounded-xl transition-colors"
            >
              <span>Kirim Jarak ke Kalkulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Tabel Target Pace / Split per Lintasan */}
            <div className="mt-4 pt-4 border-t border-[#1D2821]">
              <p className="text-[11px] font-medium text-[#8D9C92] mb-2">
                Target Waktu per Putaran ({trackMeters} m) · {ageGroup.label}
              </p>
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {[61, 75, 85, 100].map((target) => {
                  const meters = lariThresholdForScore(target, gender, age);
                  const splitSec =
                    meters > 0 ? Math.round((720 / meters) * trackMeters) : 0;
                  return (
                    <div
                      key={target}
                      className="py-2 px-1.5 bg-[#080D0A] border border-[#1E2922] rounded-xl"
                    >
                      <p className="text-[10px] text-[#8D9C92]">
                        Skor {target}
                      </p>
                      <p className="font-mono-tabular text-xs font-bold text-[#A8C66C] mt-0.5">
                        {formatSecondsToMMSS(splitSec)}
                      </p>
                      <p className="font-mono-tabular text-[10px] text-[#6D7C72] mt-0.5">
                        {meters} m
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {laps.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[#1D2821] max-h-56 overflow-auto divide-y divide-[#1A241E]">
                {laps.map((lap) => (
                  <div
                    key={lap.id}
                    className="flex items-center justify-between text-xs py-2.5"
                  >
                    <span className="text-[#8D9C92]">
                      Putaran #{lap.id} ({lap.id * trackMeters} m)
                    </span>
                    <span className="font-mono-tabular text-[#E6ECE8]">
                      +{formatClock(lap.splitMs)} · {formatClock(lap.elapsedMs)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {mode === '1min' && (
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#1D2821]">
              <div>
                <h2 className="font-display text-xl font-bold text-[#F3F6F4]">
                  Penghitung Repetisi 1 Menit
                </h2>
                <p className="text-xs text-[#8D9C92] mt-0.5">
                  {gender === 'pria' ? 'Pria' : 'Wanita'} · {ageGroup.label} ·
                  Lulus 61: {target1Min61} rep · Maks: {target1Min100} rep
                </p>
              </div>
              {live1MinScore !== null && (
                <span
                  className={`font-mono-tabular text-xs font-bold whitespace-nowrap ${
                    live1MinScore >= 61
                      ? 'text-[#A8C66C]'
                      : live1MinScore >= 41
                        ? 'text-[#D6B36A]'
                        : 'text-[#E88468]'
                  }`}
                >
                  Skor {live1MinScore} / 100
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#080D0A] border border-[#212E26] rounded-xl my-4">
              {(
                [
                  {
                    key: 'pullUpReps',
                    label: gender === 'pria' ? 'Pull Up' : 'Chinning',
                  },
                  { key: 'sitUpReps', label: 'Sit Up' },
                  { key: 'pushUpReps', label: 'Push Up' },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setExercise1Min(item.key)}
                  className={`min-h-[40px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    exercise1Min === item.key
                      ? 'bg-[#567A2C] text-white shadow-sm'
                      : 'text-[#8E9F91] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 mb-4">
              <button
                type="button"
                onClick={() => setRepCount((c) => Math.max(0, c - 1))}
                aria-label="Kurangi 1 repetisi"
                className="min-h-[96px] min-w-[68px] flex items-center justify-center bg-[#070B08] border border-[#253427] rounded-2xl text-[#A3B2A5] hover:text-white active:scale-[0.97] transition-all"
              >
                <Minus className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleTapRep}
                className="flex-1 min-h-[96px] px-4 flex flex-col items-center justify-center bg-[#567A2C]/22 hover:bg-[#567A2C]/32 border border-[#78A142]/50 rounded-2xl active:scale-[0.97] transition-all"
              >
                <span className="font-mono-tabular text-4xl font-bold text-[#F3F6F0] leading-none">
                  {repCount}
                </span>
                <span className="text-xs font-semibold text-[#98BE58] flex items-center gap-1 mt-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ketuk +1 Repetisi</span>
                </span>
              </button>
            </div>

            <button
              type="button"
              disabled={repCount <= 0}
              onClick={() => {
                onApplyToCalculator({ [exercise1Min]: String(repCount) });
                const labelMap = {
                  pullUpReps: gender === 'pria' ? 'Pull Up' : 'Chinning',
                  sitUpReps: 'Sit Up',
                  pushUpReps: 'Push Up',
                };
                triggerSentFeedback(
                  `${repCount} repetisi ${labelMap[exercise1Min]} dikirim ke Kalkulator.`,
                );
              }}
              className="w-full min-h-[46px] px-4 inline-flex items-center justify-center gap-2 bg-[#080D0A] hover:bg-white/5 disabled:opacity-40 border border-[#212E26] text-[#A8C66C] text-xs font-semibold rounded-xl transition-colors"
            >
              <span>Kirim Hitungan ke Kalkulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        )}

        {mode === 'stopwatch' && (
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="pb-4 border-b border-[#1D2821] mb-4">
              <h2 className="font-display text-xl font-bold text-[#F3F6F4]">
                Kirim Waktu ke Kalkulator
              </h2>
              <p className="text-xs text-[#8D9C92] mt-0.5">
                Norma aktif: {gender === 'pria' ? 'Pria' : 'Wanita'} ·{' '}
                {ageGroup.label}
              </p>
            </div>

            <div className="space-y-2.5 mb-4">
              <button
                type="button"
                disabled={elapsedMs <= 0}
                onClick={() => {
                  const sec = (elapsedMs / 1000).toFixed(1);
                  onApplyToCalculator({ shuttleDetik: sec });
                  triggerSentFeedback(
                    `Waktu ${sec} detik dikirim ke Shuttle Run.`,
                  );
                }}
                className="w-full min-h-[48px] px-4 inline-flex items-center justify-between bg-[#080D0A] hover:bg-white/5 disabled:opacity-40 border border-[#212E26] text-xs font-semibold text-[#E6ECE8] rounded-xl transition-colors"
              >
                <span>
                  Shuttle Run ({(elapsedMs / 1000).toFixed(1)} dtk
                  {liveShuttleScore !== null
                    ? ` · Skor ${liveShuttleScore}`
                    : ''}
                  )
                </span>
                <ArrowRight className="w-4 h-4 text-[#A8C66C]" />
              </button>

              <button
                type="button"
                disabled={elapsedMs <= 0}
                onClick={() => {
                  const totalSec = Math.round(elapsedMs / 1000);
                  const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
                  const ss = String(totalSec % 60).padStart(2, '0');
                  const formatted = `${mm}:${ss}`;
                  onApplyToCalculator({
                    useRenang: true,
                    renangDetik: formatted,
                  });
                  triggerSentFeedback(
                    `Waktu ${formatted} dikirim ke Renang 50m (diaktifkan).`,
                  );
                }}
                className="w-full min-h-[48px] px-4 inline-flex items-center justify-between bg-[#080D0A] hover:bg-white/5 disabled:opacity-40 border border-[#212E26] text-xs font-semibold text-[#E6ECE8] rounded-xl transition-colors"
              >
                <span>
                  Renang 50m ({Math.round(elapsedMs / 1000)} dtk
                  {liveRenangScore !== null ? ` · Skor ${liveRenangScore}` : ''})
                </span>
                <ArrowRight className="w-4 h-4 text-[#A8C66C]" />
              </button>
            </div>

            {laps.length > 0 && (
              <div className="pt-4 border-t border-[#1D2821] max-h-56 overflow-auto divide-y divide-[#1A241E]">
                {laps.map((lap) => (
                  <div
                    key={lap.id}
                    className="flex items-center justify-between text-xs py-2.5"
                  >
                    <span className="text-[#8D9C92]">Catatan #{lap.id}</span>
                    <span className="font-mono-tabular text-[#E6ECE8]">
                      +{formatClock(lap.splitMs)} · Jumlah{' '}
                      {formatClock(lap.elapsedMs)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
