import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ImagePlus,
  Printer,
  Route,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildSvgRoutePath,
  formatDurationClock,
  formatPace,
} from '../data/runTracking';
import { StravaRunRecord } from '../types/garjas';

export interface RunCardCustomization {
  photoDataUrl: string | null;
  runnerName: string;
  runnerUnit: string;
  customTitle: string;
  photoPosition: 'top' | 'center' | 'bottom';
  overlayStrength: 'light' | 'medium' | 'dark';
  cardPaperTheme: 'tactical' | 'light';
  showRoute: boolean;
  showEmblem: boolean;
}

interface PrintRunCardSheetProps {
  run: StravaRunRecord;
  config: RunCardCustomization;
  forPrint?: boolean;
}

export const PrintRunCardSheet: React.FC<PrintRunCardSheetProps> = ({
  run,
  config,
  forPrint = false,
}) => {
  const svg = useMemo(
    () => buildSvgRoutePath(run.points, 220, 130, 14),
    [run.points],
  );

  const isLightNoPhoto =
    config.cardPaperTheme === 'light' && !config.photoDataUrl;

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(run.startedAt)),
    [run.startedAt],
  );

  const objectPosClass =
    config.photoPosition === 'top'
      ? 'object-top'
      : config.photoPosition === 'bottom'
        ? 'object-bottom'
        : 'object-center';

  const scrimClass =
    config.overlayStrength === 'light'
      ? 'from-black/55 via-black/15 to-black/80'
      : config.overlayStrength === 'dark'
        ? 'from-black/85 via-black/45 to-black/95'
        : 'from-black/72 via-black/28 to-black/90';

  const distDisplay =
    run.distanceM >= 1000
      ? `${(run.distanceM / 1000).toFixed(2)} km`
      : `${run.distanceM.toLocaleString('id-ID')} m`;

  return (
    <div
      className={`relative overflow-hidden select-none ${
        forPrint
          ? 'w-[520px] max-w-full aspect-[4/5] mx-auto rounded-2xl border border-slate-300 shadow-none'
          : 'w-full max-w-[440px] aspect-[4/5] mx-auto rounded-2xl border border-[#2B4431] shadow-2xl'
      } ${isLightNoPhoto ? 'bg-white text-slate-900' : 'bg-[#07110A] text-white'}`}
    >
      {/* Latar Belakang Foto Pengguna atau Latar Taktis */}
      {config.photoDataUrl ? (
        <>
          <img
            src={config.photoDataUrl}
            alt="Foto aktivitas lari pengguna"
            className={`absolute inset-0 w-full h-full object-cover ${objectPosClass}`}
          />
          <div
            className={`absolute inset-0 bg-gradient-to-b ${scrimClass}`}
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className={`absolute inset-0 ${
            isLightNoPhoto
              ? 'bg-gradient-to-br from-slate-50 via-white to-emerald-50'
              : 'bg-[radial-gradient(ellipse_at_top_right,rgba(252,76,2,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(212,175,55,0.16),transparent_60%),linear-gradient(160deg,#08140C_0%,#050B07_100%)]'
          }`}
          aria-hidden="true"
        />
      )}

      {/* Aksen Garis Atas Emas Kartika */}
      <div
        className="relative z-10 h-1.5 w-full bg-gradient-to-r from-[#FC4C02] via-[#E6B82E] to-[#3A531E]"
        aria-hidden="true"
      />

      {/* Konten Kartu */}
      <div className="relative z-10 h-[calc(100%-6px)] p-5 sm:p-6 flex flex-col justify-between">
        {/* Header Brand + Emblem */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {config.showEmblem && (
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#D4AF37] bg-[#08100A] shrink-0 shadow-md">
                <img
                  src="/assets/aistudio/images_2815212d.jpg"
                  alt="Logo Yonif TP 859/RBK"
                  className="w-full h-full object-cover scale-[1.06]"
                />
              </div>
            )}
            <div className="min-w-0">
              <p
                className={`font-display text-xl font-extrabold tracking-wider leading-none ${
                  isLightNoPhoto ? 'text-[#1E3320]' : 'text-white'
                }`}
              >
                RABEKA <span className="text-[#FC4C02]">RUN</span>
              </p>
              <p
                className={`text-[10px] font-semibold tracking-wider uppercase mt-1 truncate ${
                  isLightNoPhoto ? 'text-slate-600' : 'text-[#E6B82E]'
                }`}
              >
                RABEKA JASMIL · Yonif TP 859/RBK
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span
              className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide ${
                run.mode === 'garjas12'
                  ? 'bg-[#FC4C02] text-white'
                  : isLightNoPhoto
                    ? 'bg-emerald-900 text-white'
                    : 'bg-[#172C1D]/90 border border-[#D4AF37]/50 text-[#E6B82E]'
              }`}
            >
              {run.mode === 'garjas12' ? 'Garjas 12 Menit' : 'Lari Pembinaan'}
            </span>
            <p
              className={`text-[10px] mt-1 font-medium ${
                isLightNoPhoto ? 'text-slate-500' : 'text-white/80'
              }`}
            >
              {formattedDate}
            </p>
          </div>
        </div>

        {/* Jejak Rute SVG di Area Tengah */}
        <div className="my-auto py-3 flex items-center justify-center">
          {config.showRoute && svg.hasPath ? (
            <div
              className={`w-full max-w-[260px] rounded-2xl p-3 ${
                config.photoDataUrl
                  ? 'bg-black/25 backdrop-blur-[2px] border border-white/15'
                  : isLightNoPhoto
                    ? 'bg-slate-100/90 border border-slate-200'
                    : 'bg-[#09150D]/75 border border-[#243B29]'
              }`}
            >
              <svg
                viewBox="0 0 220 130"
                className="w-full h-[118px]"
                aria-label="Jejak rute lari"
              >
                <path
                  d={svg.d}
                  fill="none"
                  stroke="#E6B82E"
                  strokeWidth="7"
                  strokeOpacity="0.28"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={svg.d}
                  fill="none"
                  stroke="#FC4C02"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={svg.startX}
                  cy={svg.startY}
                  r="5"
                  fill="#22C55E"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <circle
                  cx={svg.endX}
                  cy={svg.endY}
                  r="5"
                  fill="#FC4C02"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          ) : !config.photoDataUrl ? (
            <div
              className={`text-center px-4 py-6 rounded-2xl border border-dashed ${
                isLightNoPhoto
                  ? 'border-slate-300 text-slate-500'
                  : 'border-[#2D4A35] text-[#8DA392]'
              }`}
            >
              <p className="text-xs font-semibold">
                Siap Ditambahkan Foto Anda
              </p>
              <p className="text-[11px] mt-1 opacity-80">
                Klik tombol Pilih Foto di sebelah kiri untuk latar foto pribadi.
              </p>
            </div>
          ) : null}
        </div>

        {/* Bagian Bawah: Identitas & Statistik Lari Ala Strava */}
        <div className="space-y-3">
          <div>
            {(config.runnerName.trim() || config.runnerUnit.trim()) && (
              <p
                className={`text-xs font-semibold tracking-wide uppercase ${
                  isLightNoPhoto ? 'text-emerald-800' : 'text-[#E6B82E]'
                }`}
              >
                {[config.runnerName.trim(), config.runnerUnit.trim()]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            <h3
              className={`font-display text-2xl sm:text-[26px] font-extrabold leading-tight truncate ${
                isLightNoPhoto ? 'text-slate-950' : 'text-white drop-shadow-sm'
              }`}
            >
              {config.customTitle.trim() || run.title}
            </h3>
          </div>

          <div
            className={`grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl p-3 border ${
              config.photoDataUrl
                ? 'bg-black/45 backdrop-blur-md border-white/20'
                : isLightNoPhoto
                  ? 'bg-slate-900 text-white border-slate-800'
                  : 'bg-[#09150D]/90 border-[#28422E]'
            }`}
          >
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                Jarak
              </p>
              <p className="font-mono-tabular text-base font-extrabold text-white mt-0.5">
                {distDisplay}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                Waktu
              </p>
              <p className="font-mono-tabular text-base font-extrabold text-[#E6B82E] mt-0.5">
                {formatDurationClock(run.durationMs)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                Pace
              </p>
              <p className="font-mono-tabular text-base font-extrabold text-white mt-0.5">
                {formatPace(run.avgPaceSecPerKm)}
                <span className="text-[10px] font-normal text-white/75 ml-0.5">
                  /km
                </span>
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                {typeof run.projectedGarjasScore === 'number'
                  ? 'Skor A'
                  : 'Kalori'}
              </p>
              <p className="font-mono-tabular text-base font-extrabold text-[#4ADE80] mt-0.5">
                {typeof run.projectedGarjasScore === 'number'
                  ? run.projectedGarjasScore
                  : `${run.calories} kk`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PrintRunCardModalProps {
  run: StravaRunRecord | null;
  config: RunCardCustomization;
  onChangeConfig: React.Dispatch<React.SetStateAction<RunCardCustomization>>;
  onClose: () => void;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export const PrintRunCardModal: React.FC<PrintRunCardModalProps> = ({
  run,
  config,
  onChangeConfig,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [downloadingPng, setDownloadingPng] = useState(false);

  useEffect(() => {
    if (!run) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [run, onClose]);

  if (!run) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeConfig((prev) => ({
          ...prev,
          photoDataUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadPng = async () => {
    setDownloadingPng(true);
    try {
      const width = 1080;
      const height = 1350;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const isLightNoPhoto =
        config.cardPaperTheme === 'light' && !config.photoDataUrl;

      // 1. Background
      if (config.photoDataUrl) {
        const userImg = await loadHtmlImage(config.photoDataUrl);
        const imgAspect = userImg.width / userImg.height;
        const canvasAspect = width / height;
        let drawW = width;
        let drawH = height;
        let drawX = 0;
        let drawY = 0;
        if (imgAspect > canvasAspect) {
          drawH = height;
          drawW = height * imgAspect;
          drawX = -(drawW - width) / 2;
        } else {
          drawW = width;
          drawH = width / imgAspect;
          const extraH = drawH - height;
          drawY =
            config.photoPosition === 'top'
              ? 0
              : config.photoPosition === 'bottom'
                ? -extraH
                : -extraH / 2;
        }
        ctx.drawImage(userImg, drawX, drawY, drawW, drawH);

        const grad = ctx.createLinearGradient(0, 0, 0, height);
        const topAlpha =
          config.overlayStrength === 'light'
            ? 0.55
            : config.overlayStrength === 'dark'
              ? 0.85
              : 0.72;
        const midAlpha =
          config.overlayStrength === 'light'
            ? 0.15
            : config.overlayStrength === 'dark'
              ? 0.45
              : 0.25;
        const botAlpha =
          config.overlayStrength === 'light'
            ? 0.82
            : config.overlayStrength === 'dark'
              ? 0.95
              : 0.9;
        grad.addColorStop(0, `rgba(0,0,0,${topAlpha})`);
        grad.addColorStop(0.48, `rgba(0,0,0,${midAlpha})`);
        grad.addColorStop(1, `rgba(0,0,0,${botAlpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.fillStyle = isLightNoPhoto ? '#F8FAFC' : '#07110A';
        ctx.fillRect(0, 0, width, height);
      }

      // Top accent bar
      const accentGrad = ctx.createLinearGradient(0, 0, width, 0);
      accentGrad.addColorStop(0, '#FC4C02');
      accentGrad.addColorStop(0.5, '#E6B82E');
      accentGrad.addColorStop(1, '#3A531E');
      ctx.fillStyle = accentGrad;
      ctx.fillRect(0, 0, width, 14);

      // Emblem
      let headerTextX = 64;
      if (config.showEmblem) {
        try {
          const emblem = await loadHtmlImage('/assets/aistudio/images_2815212d.jpg');
          ctx.save();
          ctx.beginPath();
          ctx.arc(114, 114, 50, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(emblem, 64, 64, 100, 100);
          ctx.restore();
          ctx.strokeStyle = '#D4AF37';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(114, 114, 50, 0, Math.PI * 2);
          ctx.stroke();
          headerTextX = 188;
        } catch {
          // Skip emblem on error
        }
      }

      // Header text
      ctx.fillStyle = isLightNoPhoto ? '#1E3320' : '#FFFFFF';
      ctx.font = '800 44px "Barlow Condensed", sans-serif';
      ctx.fillText('RABEKA RUN', headerTextX, 112);

      ctx.fillStyle = isLightNoPhoto ? '#475569' : '#E6B82E';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('RABEKA JASMIL · YONIF TP 859/RBK', headerTextX, 146);

      // Date top right
      const dateStr = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(run.startedAt));
      ctx.textAlign = 'right';
      ctx.fillStyle = isLightNoPhoto ? '#334155' : 'rgba(255,255,255,0.86)';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(dateStr, width - 64, 128);
      ctx.textAlign = 'left';

      // Route Polyline in middle
      if (config.showRoute && run.points.length > 1) {
        const boxW = 540;
        const boxH = 320;
        const boxX = (width - boxW) / 2;
        const boxY = 420;
        ctx.fillStyle = config.photoDataUrl
          ? 'rgba(0,0,0,0.32)'
          : isLightNoPhoto
            ? 'rgba(226,232,240,0.75)'
            : 'rgba(9,21,13,0.75)';
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 28);
        ctx.fill();

        let minLat = run.points[0].lat;
        let maxLat = run.points[0].lat;
        let minLng = run.points[0].lng;
        let maxLng = run.points[0].lng;
        run.points.forEach((p) => {
          if (p.lat < minLat) minLat = p.lat;
          if (p.lat > maxLat) maxLat = p.lat;
          if (p.lng < minLng) minLng = p.lng;
          if (p.lng > maxLng) maxLng = p.lng;
        });
        const pad = 42;
        const latSpan = Math.max(0.00015, maxLat - minLat);
        const lngSpan = Math.max(0.00015, maxLng - minLng);
        const scale = Math.min(
          (boxW - pad * 2) / lngSpan,
          (boxH - pad * 2) / latSpan,
        );
        const offX = boxX + pad + (boxW - pad * 2 - lngSpan * scale) / 2;
        const offY = boxY + pad + (boxH - pad * 2 - latSpan * scale) / 2;

        ctx.strokeStyle = '#FC4C02';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        run.points.forEach((p, idx) => {
          const x = offX + (p.lng - minLng) * scale;
          const y = offY + (maxLat - p.lat) * scale;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        const sx = offX + (run.points[0].lng - minLng) * scale;
        const sy = offY + (maxLat - run.points[0].lat) * scale;
        const last = run.points[run.points.length - 1];
        const ex = offX + (last.lng - minLng) * scale;
        const ey = offY + (maxLat - last.lat) * scale;

        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.arc(sx, sy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex, ey, 11, 0, Math.PI * 2);
        ctx.fill();
      }

      // Runner identity & title
      const identityLine = [config.runnerName.trim(), config.runnerUnit.trim()]
        .filter(Boolean)
        .join(' · ')
        .toUpperCase();
      if (identityLine) {
        ctx.fillStyle = isLightNoPhoto ? '#166534' : '#E6B82E';
        ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(identityLine, 64, 1020);
      }

      ctx.fillStyle = isLightNoPhoto ? '#0F172A' : '#FFFFFF';
      ctx.font = '800 54px "Barlow Condensed", sans-serif';
      ctx.fillText(config.customTitle.trim() || run.title, 64, 1082);

      // Stats Box
      ctx.fillStyle = config.photoDataUrl
        ? 'rgba(0,0,0,0.52)'
        : isLightNoPhoto
          ? '#0F172A'
          : 'rgba(9,21,13,0.92)';
      ctx.beginPath();
      ctx.roundRect(64, 1118, width - 128, 168, 28);
      ctx.fill();

      const distText =
        run.distanceM >= 1000
          ? `${(run.distanceM / 1000).toFixed(2)} km`
          : `${run.distanceM.toLocaleString('id-ID')} m`;
      const statItems = [
        { label: 'JARAK', value: distText, color: '#FFFFFF' },
        {
          label: 'WAKTU',
          value: formatDurationClock(run.durationMs),
          color: '#E6B82E',
        },
        {
          label: 'PACE',
          value: `${formatPace(run.avgPaceSecPerKm)}/km`,
          color: '#FFFFFF',
        },
        {
          label:
            typeof run.projectedGarjasScore === 'number' ? 'SKOR A' : 'KALORI',
          value:
            typeof run.projectedGarjasScore === 'number'
              ? String(run.projectedGarjasScore)
              : `${run.calories} kk`,
          color: '#4ADE80',
        },
      ];

      const colW = (width - 128) / 4;
      statItems.forEach((st, idx) => {
        const cx = 96 + idx * colW;
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(st.label, cx, 1172);
        ctx.fillStyle = st.color;
        ctx.font = '800 38px "JetBrains Mono", monospace';
        ctx.fillText(st.value, cx, 1236);
      });

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `rabeka-run-${run.startedAt.slice(0, 10)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rabeka-run-print-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] bg-[#0B140E] border border-[#263C2B] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#1D2D21] bg-[#070E09]">
          <div>
            <h2
              id="rabeka-run-print-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#F3F6F0]"
            >
              Cetak Kartu RABEKA RUN &amp; Foto Pribadi
            </h2>
            <p className="text-xs text-[#8D9C92]">
              Tambahkan foto Anda sendiri lalu cetak A4 / simpan PDF atau unduh
              kartu PNG ala Strava.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloadingPng}
              className="min-h-[42px] px-3.5 inline-flex items-center gap-2 bg-[#16271B] hover:bg-[#1F3826] border border-[#2F4E37] text-[#E6ECE8] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <Download className="w-4 h-4 text-[#E6B82E]" />
              <span>{downloadingPng ? 'Menyiapkan...' : 'Unduh PNG'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-4 inline-flex items-center gap-2 bg-[#FC4C02] hover:bg-[#FF5E1A] text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela cetak kartu"
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center bg-[#121D15] hover:bg-[#1B2B20] border border-[#243728] text-[#B4C0B8] hover:text-white rounded-xl transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Panel Kiri: Kontrol Foto & Kustomisasi */}
          <div className="lg:col-span-5 space-y-4 bg-[#070E09] border border-[#1E2E22] rounded-2xl p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E6B82E] mb-2">
                1. Foto Pengguna
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] flex-1 px-4 inline-flex items-center justify-center gap-2 bg-[#E6B82E] hover:bg-[#F0C643] text-[#08110A] text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>
                    {config.photoDataUrl
                      ? 'Ganti Foto Sendiri'
                      : 'Pilih Foto Sendiri'}
                  </span>
                </button>
                {config.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        photoDataUrl: null,
                      }))
                    }
                    className="min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 bg-[#1B1212] hover:bg-[#2B1919] border border-[#3E2424] text-[#E58A8A] text-xs font-semibold rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Foto</span>
                  </button>
                )}
              </div>
            </div>

            {config.photoDataUrl && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <p className="text-[11px] font-medium text-[#8EA293] mb-1.5">
                    Posisi Foto
                  </p>
                  <div className="grid grid-cols-3 gap-1 bg-[#0B140E] p-1 rounded-xl border border-[#1E2E22]">
                    {(
                      [
                        { id: 'top', label: 'Atas' },
                        { id: 'center', label: 'Tengah' },
                        { id: 'bottom', label: 'Bawah' },
                      ] as const
                    ).map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            photoPosition: pos.id,
                          }))
                        }
                        className={`min-h-[32px] text-[11px] font-semibold rounded-lg transition-colors ${
                          config.photoPosition === pos.id
                            ? 'bg-[#26462F] text-[#E6B82E]'
                            : 'text-[#8FA193] hover:text-white'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#8EA293] mb-1.5">
                    Kontras Teks
                  </p>
                  <div className="grid grid-cols-3 gap-1 bg-[#0B140E] p-1 rounded-xl border border-[#1E2E22]">
                    {(
                      [
                        { id: 'light', label: 'Terang' },
                        { id: 'medium', label: 'Sedang' },
                        { id: 'dark', label: 'Gelap' },
                      ] as const
                    ).map((ov) => (
                      <button
                        key={ov.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            overlayStrength: ov.id,
                          }))
                        }
                        className={`min-h-[32px] text-[11px] font-semibold rounded-lg transition-colors ${
                          config.overlayStrength === ov.id
                            ? 'bg-[#26462F] text-[#E6B82E]'
                            : 'text-[#8FA193] hover:text-white'
                        }`}
                      >
                        {ov.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!config.photoDataUrl && (
              <div>
                <p className="text-[11px] font-medium text-[#8EA293] mb-1.5">
                  Latar Tanpa Foto
                </p>
                <div className="grid grid-cols-2 gap-1.5 bg-[#0B140E] p-1 rounded-xl border border-[#1E2E22]">
                  {(
                    [
                      { id: 'tactical', label: 'Gelap Taktis' },
                      { id: 'light', label: 'Putih Hemat Tinta' },
                    ] as const
                  ).map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() =>
                        onChangeConfig((prev) => ({
                          ...prev,
                          cardPaperTheme: theme.id,
                        }))
                      }
                      className={`min-h-[36px] text-xs font-semibold rounded-lg transition-colors ${
                        config.cardPaperTheme === theme.id
                          ? 'bg-[#26462F] text-[#E6B82E]'
                          : 'text-[#8FA193] hover:text-white'
                      }`}
                    >
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-2 border-t border-[#1A281E]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E6B82E]">
                2. Identitas &amp; Judul Kartu
              </p>
              <div>
                <label
                  htmlFor="card-title-input"
                  className="block text-[11px] text-[#92A394] mb-1"
                >
                  Judul Lari
                </label>
                <input
                  id="card-title-input"
                  type="text"
                  value={config.customTitle}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      customTitle: e.target.value,
                    }))
                  }
                  placeholder={run.title}
                  className="w-full min-h-[40px] px-3 rounded-xl bg-[#0B140E] border border-[#243728] focus:border-[#E6B82E] focus:outline-none text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="card-runner-name"
                    className="block text-[11px] text-[#92A394] mb-1"
                  >
                    Nama / Pangkat
                  </label>
                  <input
                    id="card-runner-name"
                    type="text"
                    value={config.runnerName}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        runnerName: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Pratu Budi"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#0B140E] border border-[#243728] focus:border-[#E6B82E] focus:outline-none text-sm text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="card-runner-unit"
                    className="block text-[11px] text-[#92A394] mb-1"
                  >
                    Kompi / Satuan
                  </label>
                  <input
                    id="card-runner-unit"
                    type="text"
                    value={config.runnerUnit}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        runnerUnit: e.target.value,
                      }))
                    }
                    placeholder="Yonif TP 859/RBK"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#0B140E] border border-[#243728] focus:border-[#E6B82E] focus:outline-none text-sm text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1A281E]">
              <button
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    showRoute: !prev.showRoute,
                  }))
                }
                className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  config.showRoute
                    ? 'bg-[#1D3322] border-[#4ADE80]/50 text-[#9CE3A9]'
                    : 'bg-[#0B140E] border-[#223426] text-[#8A9C8E]'
                }`}
              >
                <Route className="w-3.5 h-3.5" />
                <span>Overlay Rute</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    showEmblem: !prev.showEmblem,
                  }))
                }
                className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  config.showEmblem
                    ? 'bg-[#1D3322] border-[#D4AF37]/60 text-[#E6B82E]'
                    : 'bg-[#0B140E] border-[#223426] text-[#8A9C8E]'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Logo Satuan</span>
              </button>
            </div>
          </div>

          {/* Panel Kanan: Pratinjau Kartu Siap Cetak */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#121D16] border border-[#1E2E22] rounded-2xl p-4 sm:p-6">
            <PrintRunCardSheet run={run} config={config} />
          </div>
        </div>
      </div>
    </div>
  );
};
