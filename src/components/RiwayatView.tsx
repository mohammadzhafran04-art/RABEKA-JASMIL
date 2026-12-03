import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { GarjasHistoryRecord, GarjasInput } from '../types/garjas';

interface RiwayatViewProps {
  records: GarjasHistoryRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onLoadToCalculator: (input: GarjasInput) => void;
  onGoToCalculator: () => void;
}

type StatusFilter = 'semua' | 'lulus' | 'tidak_lulus';

function formatDateID(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return iso;
  }
}

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
    }).format(d);
  } catch {
    return '';
  }
}

export const RiwayatView: React.FC<RiwayatViewProps> = ({
  records,
  onDeleteRecord,
  onClearAll,
  onLoadToCalculator,
  onGoToCalculator,
}) => {
  const [filter, setFilter] = useState<StatusFilter>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedChartIdx, setSelectedChartIdx] = useState<number | null>(null);
  const [showAllLines, setShowAllLines] = useState(true);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (filter === 'lulus' && !r.evaluation.isLulus) return false;
      if (filter === 'tidak_lulus' && r.evaluation.isLulus) return false;
      if (!q) return true;
      const note = (r.input.catatan || '').toLowerCase();
      const nama = (r.input.nama || '').toLowerCase();
      const pangkat = (r.input.pangkat || '').toLowerCase();
      const nrp = (r.input.nrp || '').toLowerCase();
      const kompi = (r.input.satuanKompi || '').toLowerCase();
      const gol = r.evaluation.ageGroup.label.toLowerCase();
      const gender = r.input.gender === 'pria' ? 'pria' : 'wanita';
      return (
        note.includes(q) ||
        nama.includes(q) ||
        pangkat.includes(q) ||
        nrp.includes(q) ||
        kompi.includes(q) ||
        gol.includes(q) ||
        gender.includes(q)
      );
    });
  }, [records, filter, searchQuery]);

  const deltaByRecordId = useMemo(() => {
    const map = new Map<string, number>();
    for (let i = 0; i < records.length - 1; i++) {
      const curr = records[i];
      const prev = records[i + 1];
      map.set(curr.id, curr.evaluation.nilaiAkhir - prev.evaluation.nilaiAkhir);
    }
    return map;
  }, [records]);

  const stats = useMemo(() => {
    if (records.length === 0) {
      return {
        total: 0,
        best: 0,
        avg: 0,
        passRate: 0,
        passed: 0,
        prLari: 0,
        prPull: 0,
        prSit: 0,
        prPush: 0,
        prShuttle: 0,
      };
    }
    const scores = records.map((r) => r.evaluation.nilaiAkhir);
    const best = Math.max(...scores);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const passed = records.filter((r) => r.evaluation.isLulus).length;

    const prLari = Math.max(
      ...records.map((r) => Number(r.input.lariMeter) || 0),
    );
    const prPull = Math.max(
      ...records.map((r) => Number(r.input.pullUpReps) || 0),
    );
    const prSit = Math.max(
      ...records.map((r) => Number(r.input.sitUpReps) || 0),
    );
    const prPush = Math.max(
      ...records.map((r) => Number(r.input.pushUpReps) || 0),
    );
    const shuttleVals = records
      .map((r) => Number(r.input.shuttleDetik))
      .filter((v) => Number.isFinite(v) && v > 0);
    const prShuttle = shuttleVals.length > 0 ? Math.min(...shuttleVals) : 0;

    return {
      total: records.length,
      best,
      avg,
      passed,
      passRate: Math.round((passed / records.length) * 100),
      prLari,
      prPull,
      prSit,
      prPush,
      prShuttle,
    };
  }, [records]);

  const chartRecords = useMemo(() => {
    return [...records].reverse().slice(-15);
  }, [records]);

  const handleExportCSV = () => {
    if (records.length === 0) return;
    const headers = [
      'Tanggal',
      'Nama',
      'Pangkat',
      'NRP',
      'Kompi/Peleton',
      'Jenis Kelamin',
      'Usia',
      'Golongan',
      'Lari 12m (m)',
      'Skor A',
      'PullUp/Chinning',
      'Skor PullUp',
      'Sit Up',
      'Skor SitUp',
      'Push Up',
      'Skor PushUp',
      'Shuttle Run (dtk)',
      'Skor Shuttle',
      'Rata-rata B',
      'Renang 50m',
      'Skor Renang',
      'Nilai Akhir',
      'Status',
      'Catatan',
    ];
    const rows = records.map((r) => [
      formatDateID(r.timestamp),
      `"${(r.input.nama || '').replace(/"/g, '""')}"`,
      `"${(r.input.pangkat || '').replace(/"/g, '""')}"`,
      `"${(r.input.nrp || '').replace(/"/g, '""')}"`,
      `"${(r.input.satuanKompi || '').replace(/"/g, '""')}"`,
      r.input.gender,
      r.input.age,
      r.evaluation.ageGroup.roman,
      r.input.lariMeter,
      r.evaluation.nilaiA,
      r.input.pullUpReps,
      r.evaluation.nilaiPullUp,
      r.input.sitUpReps,
      r.evaluation.nilaiSitUp,
      r.input.pushUpReps,
      r.evaluation.nilaiPushUp,
      r.input.shuttleDetik,
      r.evaluation.nilaiShuttle,
      r.evaluation.rataRataB.toFixed(2),
      r.evaluation.useRenang ? r.input.renangDetik : '-',
      r.evaluation.nilaiRenang ?? '-',
      r.evaluation.nilaiAkhir.toFixed(2),
      r.evaluation.isLulus ? 'LULUS' : 'TIDAK LULUS',
      `"${(r.input.catatan || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join(
      '\n',
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `riwayat-garjas-tniad-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const surfaceClass =
    'bg-[#09130C]/78 backdrop-blur-[3px] border border-[#223527] hover:border-[#32513A] rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.045)] transition-colors';

  if (records.length === 0) {
    return (
      <div className={`${surfaceClass} p-8 sm:p-12 text-center max-w-2xl mx-auto`}>
        <div
          className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-[#080D0A] border border-[#212E26] flex items-center justify-center"
          aria-hidden="true"
        >
          <svg
            width="42"
            height="42"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polygon
              points="24,6 40,17 34,37 14,37 8,17"
              stroke="#2A3A30"
              strokeWidth="1.5"
              fill="none"
            />
            <polygon
              points="24,13 33,20 29.5,31 18.5,31 15,20"
              stroke="#92BA52"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="rgba(146,186,82,0.12)"
            />
            <circle cx="24" cy="23" r="3" fill="#92BA52" />
          </svg>
        </div>
        <h2 className="font-display text-2xl font-bold text-[#F3F6F4]">
          Belum Ada Riwayat Tes Garjas
        </h2>
        <p className="text-sm text-[#8D9C92] mt-2 max-w-md mx-auto leading-relaxed">
          Hitung hasil lari 12 menit, Garjas B, dan renang Anda di halaman
          Kalkulator, lalu simpan untuk memantau perkembangan nilai dan rekor
          pribadi dari waktu ke waktu.
        </p>
        <button
          type="button"
          onClick={onGoToCalculator}
          className="mt-6 min-h-[48px] px-6 inline-flex items-center justify-center gap-2 bg-[#567A2C] hover:bg-[#648C35] text-white text-sm font-semibold rounded-xl transition-colors"
        >
          <span>Mulai Hitung Garjas</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const chartW = 680;
  const chartH = 236;
  const padL = 36;
  const padR = 24;
  const padT = 24;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const getX = (idx: number, total: number) =>
    total <= 1 ? padL + plotW / 2 : padL + (idx / (total - 1)) * plotW;
  const getY = (score: number) =>
    padT + plotH - (Math.max(0, Math.min(100, score)) / 100) * plotH;

  const linePath = (vals: number[]) =>
    vals
      .map(
        (v, i) =>
          `${i === 0 ? 'M' : 'L'} ${getX(i, vals.length).toFixed(1)} ${getY(v).toFixed(1)}`,
      )
      .join(' ');

  const akhirVals = chartRecords.map((r) => r.evaluation.nilaiAkhir);
  const aVals = chartRecords.map((r) => r.evaluation.nilaiA);
  const bVals = chartRecords.map((r) => r.evaluation.rataRataB);

  const areaPath =
    chartRecords.length > 1
      ? `${linePath(akhirVals)} L ${getX(chartRecords.length - 1, chartRecords.length).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${getX(0, chartRecords.length).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const activeIdx =
    selectedChartIdx !== null && chartRecords[selectedChartIdx]
      ? selectedChartIdx
      : chartRecords.length - 1;
  const activePoint = chartRecords[activeIdx];
  const activeX = getX(activeIdx, chartRecords.length);
  const activeY = getY(activePoint.evaluation.nilaiAkhir);
  const tooltipX = Math.max(padL + 42, Math.min(chartW - padR - 42, activeX));
  const tooltipY = activeY > padT + 44 ? activeY - 26 : activeY + 26;

  return (
    <div className="space-y-6">
      {/* Strip Telemetry Ringkas (4 KPI Terpadu dalam satu permukaan hairline) */}
      <section className={`${surfaceClass} overflow-hidden`}>
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#1D2821]">
          <div className="p-4 sm:p-5 border-r border-[#1D2821] lg:border-r-0">
            <p className="text-xs text-[#8D9C92]">Jumlah Catatan</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F3F6F4] mt-1">
              {stats.total}
            </p>
            <p className="text-[11px] text-[#6D7C72] mt-1">Sesi tersimpan</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#8E9F91]">Nilai Tertinggi</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#E2C15A] mt-1">
              {stats.best.toFixed(2)}
            </p>
            <p className="text-[11px] text-[#6D7C72] mt-1">Rekor pribadi</p>
          </div>
          <div className="p-4 sm:p-5 border-r border-[#1D2821] lg:border-r-0">
            <p className="text-xs text-[#8D9C92]">Rata-rata Akhir</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F3F6F4] mt-1">
              {stats.avg.toFixed(2)}
            </p>
            <p className="text-[11px] text-[#6D7C72] mt-1">Batas lulus 61.00</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#8D9C92]">Tingkat Kelulusan</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F3F6F4] mt-1">
              {stats.passRate}%
            </p>
            <p className="text-[11px] text-[#6D7C72] mt-1">
              {stats.passed} dari {stats.total} sesi
            </p>
          </div>
        </div>
      </section>

      {/* Rekor Pribadi Terbaik per Item */}
      <section className={`${surfaceClass} p-4 sm:p-5`}>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1D2821]">
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#F3F6F4]">
            Rekor Capaian Terbaik
          </h2>
          <span className="text-[11px] text-[#7D8C82]">
            Dari {stats.total} catatan
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4">
          <div>
            <p className="text-[11px] text-[#8D9C92]">Lari 12 Menit</p>
            <p className="font-mono-tabular text-base font-bold text-[#F3F6F4] mt-0.5">
              {stats.prLari > 0 ? `${stats.prLari} m` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#8D9C92]">Pull Up / Chinning</p>
            <p className="font-mono-tabular text-base font-bold text-[#F3F6F4] mt-0.5">
              {stats.prPull > 0 ? `${stats.prPull} rep` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#8D9C92]">Sit Up</p>
            <p className="font-mono-tabular text-base font-bold text-[#F3F6F4] mt-0.5">
              {stats.prSit > 0 ? `${stats.prSit} rep` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#8D9C92]">Push Up</p>
            <p className="font-mono-tabular text-base font-bold text-[#F3F6F4] mt-0.5">
              {stats.prPush > 0 ? `${stats.prPush} rep` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#8D9C92]">Shuttle Run Tercepat</p>
            <p className="font-mono-tabular text-base font-bold text-[#A8C66C] mt-0.5">
              {stats.prShuttle > 0 ? `${stats.prShuttle.toFixed(1)} dtk` : '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Grafik Progres */}
      <section className={`${surfaceClass} p-4 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F3F6F4]">
              Tren Perkembangan Nilai
            </h2>
            <p className="text-xs text-[#8D9C92] mt-0.5">
              {formatDateID(activePoint.timestamp)} · Akhir:{' '}
              <span className="font-mono-tabular text-[#A8C66C] font-semibold">
                {activePoint.evaluation.nilaiAkhir.toFixed(2)}
              </span>{' '}
              · Garjas A:{' '}
              <span className="font-mono-tabular text-[#E6ECE8]">
                {activePoint.evaluation.nilaiA}
              </span>{' '}
              · Rata B:{' '}
              <span className="font-mono-tabular text-[#E6ECE8]">
                {activePoint.evaluation.rataRataB.toFixed(1)}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-[11px] text-[#8D9C92]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#92BA52] inline-block" />
                Akhir
              </span>
              {showAllLines && (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#6E8B8E] inline-block" />
                    A
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#C5A45B] inline-block" />
                    Rata B
                  </span>
                </>
              )}
            </div>
            <div className="inline-flex p-0.5 bg-[#070B08] border border-[#223024] rounded-lg">
              <button
                type="button"
                onClick={() => setShowAllLines(true)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  showAllLines
                    ? 'bg-[#567A2C] text-white'
                    : 'text-[#8E9F91] hover:text-white'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setShowAllLines(false)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  !showAllLines
                    ? 'bg-[#567A2C] text-white'
                    : 'text-[#8E9F91] hover:text-white'
                }`}
              >
                Akhir Saja
              </button>
            </div>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full min-w-[460px] h-60"
            role="img"
            aria-label="Grafik tren nilai Garjas"
          >
            <defs>
              <linearGradient id="akhirGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#92BA52" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#92BA52" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {[0, 41, 61, 81, 100].map((val) => {
              const y = getY(val);
              const isPass = val === 61;
              const isDead = val === 41;
              return (
                <g key={val}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke={
                      isPass ? '#92BA52' : isDead ? '#E27D5B' : '#212C25'
                    }
                    strokeOpacity={isPass ? 0.6 : isDead ? 0.35 : 1}
                    strokeDasharray={isPass || isDead ? '4 4' : undefined}
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className={`text-[10px] font-mono-tabular ${
                      isPass
                        ? 'fill-[#A8C66C]'
                        : isDead
                          ? 'fill-[#E88468]'
                          : 'fill-[#6D7C72]'
                    }`}
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            <line
              x1={activeX}
              y1={padT}
              x2={activeX}
              y2={padT + plotH}
              stroke="#3B4D42"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {areaPath && <path d={areaPath} fill="url(#akhirGrad)" />}

            {chartRecords.length > 1 && (
              <>
                {showAllLines && (
                  <>
                    <path
                      d={linePath(aVals)}
                      fill="none"
                      stroke="#6E8B8E"
                      strokeWidth="1.5"
                      strokeOpacity="0.65"
                    />
                    <path
                      d={linePath(bVals)}
                      fill="none"
                      stroke="#C5A45B"
                      strokeWidth="1.5"
                      strokeOpacity="0.65"
                    />
                  </>
                )}
                <path
                  d={linePath(akhirVals)}
                  fill="none"
                  stroke="#92BA52"
                  strokeWidth="2.5"
                />
              </>
            )}

            {chartRecords.map((rec, idx) => {
              const x = getX(idx, chartRecords.length);
              const y = getY(rec.evaluation.nilaiAkhir);
              const isSelected = idx === activeIdx;
              const showDateLabel =
                chartRecords.length <= 6 ||
                idx === 0 ||
                idx === chartRecords.length - 1 ||
                idx === activeIdx;
              return (
                <g
                  key={rec.id}
                  onMouseEnter={() => setSelectedChartIdx(idx)}
                  onClick={() => setSelectedChartIdx(idx)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 5.5 : 3.5}
                    fill={rec.evaluation.isLulus ? '#A8C66C' : '#E27D5B'}
                    stroke="#080D0A"
                    strokeWidth="2"
                  />
                  {showDateLabel && (
                    <text
                      x={x}
                      y={chartH - 6}
                      textAnchor="middle"
                      className="fill-[#6D7C72] text-[10px]"
                    >
                      {formatShortDate(rec.timestamp)}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Callout nilai aktif langsung di grafik */}
            <g transform={`translate(${tooltipX}, ${tooltipY})`}>
              <rect
                x="-40"
                y="-12"
                width="80"
                height="22"
                rx="6"
                fill="#080D0A"
                stroke={activePoint.evaluation.isLulus ? '#92BA52' : '#E27D5B'}
                strokeWidth="1"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                className="fill-[#F3F6F4] text-[10px] font-mono-tabular font-bold"
              >
                {activePoint.evaluation.nilaiAkhir.toFixed(1)} ·{' '}
                {activePoint.evaluation.isLulus ? 'LULUS' : 'TL'}
              </text>
            </g>
          </svg>
        </div>
      </section>

      {/* Toolbar Filter, Pencarian & Ekspor */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="inline-flex items-center p-1 bg-[#111814] border border-[#233028] rounded-xl">
            {(
              [
                { key: 'semua', label: 'Semua' },
                { key: 'lulus', label: 'Lulus' },
                { key: 'tidak_lulus', label: 'Tidak Lulus' },
              ] as const
            ).map((tab) => {
              const isActive = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`relative min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-white'
                      : 'text-[#8D9C92] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="riwayat-filter-bg"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 bg-[#567A2C] rounded-lg shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-[#6E7D73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NRP, kompi, atau catatan..."
              aria-label="Cari nama, NRP, kompi, atau catatan"
              className="w-full min-h-[42px] pl-9 pr-8 bg-[#111814] border border-[#233028] focus:border-[#8DB550] rounded-xl text-xs text-[#F3F6F4] placeholder:text-[#5B6860] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Bersihkan pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 inline-flex items-center justify-center rounded-md text-[#8D9C92] hover:text-white hover:bg-white/5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="min-h-[42px] px-3.5 inline-flex items-center gap-2 bg-[#111814] hover:bg-white/5 border border-[#233028] text-xs font-semibold text-[#E6ECE8] rounded-xl transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#A8C66C]" />
            <span>Ekspor CSV</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[42px] px-3.5 inline-flex items-center gap-1.5 bg-[#111814] hover:bg-white/5 border border-[#233028] text-xs font-semibold text-[#E88468] rounded-xl transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>Hapus Semua</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 bg-[#241614] border border-[#E27D5B]/40 rounded-xl p-1">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="min-h-[34px] px-3 text-xs font-semibold bg-[#E27D5B] text-white rounded-lg"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[34px] px-3 text-xs font-medium text-[#B4C0B8]"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Daftar Riwayat */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className={`${surfaceClass} p-6 text-center text-sm text-[#8D9C92]`}>
            Tidak ada catatan untuk filter yang dipilih.
          </div>
        ) : (
          filtered.map((rec) => {
            const delta = deltaByRecordId.get(rec.id);
            return (
              <article key={rec.id} className={`${surfaceClass} p-4 sm:p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#1D2821]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8D9C92]">
                      <span>{formatDateID(rec.timestamp)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {rec.input.gender === 'pria' ? 'Pria' : 'Wanita'} (
                        {rec.input.age} thn · {rec.evaluation.ageGroup.label})
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#F3F6F4] mt-1">
                      {rec.input.catatan.trim() || 'Sesi Latihan / Uji Garjas'}
                    </h3>
                    {(rec.input.nama?.trim() ||
                      rec.input.pangkat?.trim() ||
                      rec.input.nrp?.trim() ||
                      rec.input.satuanKompi?.trim()) && (
                      <p className="text-xs text-[#B4C0B8] mt-0.5 font-medium">
                        {[
                          rec.input.pangkat?.trim(),
                          rec.input.nama?.trim(),
                          rec.input.nrp?.trim()
                            ? `NRP ${rec.input.nrp.trim()}`
                            : '',
                          rec.input.satuanKompi?.trim(),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold">
                      {rec.evaluation.isLulus ? (
                        <span className="inline-flex items-center gap-1.5 text-[#A8C66C]">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            LULUS ({rec.evaluation.predikat.label})
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#E88468]">
                          <AlertTriangle className="w-4 h-4" />
                          <span>
                            TIDAK LULUS
                            {rec.evaluation.hasNilaiMati
                              ? ` · Nilai Mati (${rec.evaluation.nilaiMatiItems.join(', ')})`
                              : ' · Skor < 61'}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] text-[#8D9C92]">Nilai Akhir</p>
                    <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F3F6F4]">
                      {rec.evaluation.nilaiAkhir.toFixed(2)}
                    </p>
                    {delta !== undefined && Math.abs(delta) >= 0.01 && (
                      <p
                        className={`inline-flex items-center justify-end gap-1 text-[11px] font-mono-tabular font-semibold mt-0.5 ${
                          delta > 0 ? 'text-[#A8C66C]' : 'text-[#E88468]'
                        }`}
                      >
                        {delta > 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        <span>
                          {delta > 0 ? '+' : ''}
                          {delta.toFixed(2)} vs sesi lalu
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-3 mt-4">
                  {rec.evaluation.items.map((item) => (
                    <div key={item.key}>
                      <p className="text-[11px] text-[#8D9C92] truncate">
                        {item.label}
                      </p>
                      <div className="flex items-baseline justify-between gap-1 mt-0.5">
                        <span className="font-mono-tabular text-xs text-[#C5D0C8]">
                          {item.rawDisplay}
                        </span>
                        <span
                          className={`font-mono-tabular text-sm font-bold ${
                            item.isNilaiMati
                              ? 'text-[#E88468]'
                              : item.score >= 61
                                ? 'text-[#A8C66C]'
                                : 'text-[#D6B36A]'
                          }`}
                        >
                          {item.score}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-[#080D0A] rounded-full overflow-hidden mt-1.5">
                        <div
                          className={`h-full rounded-full ${
                            item.isNilaiMati
                              ? 'bg-[#E27D5B]'
                              : item.score >= 61
                                ? 'bg-[#92BA52]'
                                : 'bg-[#D6B36A]'
                          }`}
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 mt-4 pt-3 border-t border-[#1A241E]">
                  <button
                    type="button"
                    onClick={() => onLoadToCalculator(rec.input)}
                    className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8C66C] hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <span>Muat ke Kalkulator</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    aria-label="Hapus catatan ini"
                    className="min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#8D9C92] hover:text-[#E88468] hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
