import React from 'react';

interface ScoreGaugeProps {
  score: number;
  isLulus: boolean;
  isComplete: boolean;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  isLulus,
  isComplete,
}) => {
  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 60;
  const strokeWidth = 9.5;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  // Penanda batas lulus 61 pada lingkaran
  const thresholdAngle = (61 / 100) * 360 - 90;
  const thresholdRad = (thresholdAngle * Math.PI) / 180;
  const innerR = radius - strokeWidth / 2 - 4;
  const outerR = radius + strokeWidth / 2 + 4;
  const tx1 = cx + innerR * Math.cos(thresholdRad);
  const ty1 = cy + innerR * Math.sin(thresholdRad);
  const tx2 = cx + outerR * Math.cos(thresholdRad);
  const ty2 = cy + outerR * Math.sin(thresholdRad);

  // Penanda batas nilai mati 41
  const deadAngle = (41 / 100) * 360 - 90;
  const deadRad = (deadAngle * Math.PI) / 180;
  const dx1 = cx + (radius - strokeWidth / 2 - 2.5) * Math.cos(deadRad);
  const dy1 = cy + (radius - strokeWidth / 2 - 2.5) * Math.sin(deadRad);
  const dx2 = cx + (radius + strokeWidth / 2 + 2.5) * Math.cos(deadRad);
  const dy2 = cy + (radius + strokeWidth / 2 + 2.5) * Math.sin(deadRad);

  // 40 tick marks presisi di sekeliling ring bagian dalam
  const ticks = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * 360 - 90;
    const rad = (angle * Math.PI) / 180;
    const r1 = radius - 11.5;
    const r2 = radius - (i % 5 === 0 ? 17 : 14);
    return {
      x1: cx + r1 * Math.cos(rad),
      y1: cy + r1 * Math.sin(rad),
      x2: cx + r2 * Math.cos(rad),
      y2: cy + r2 * Math.sin(rad),
      major: i % 5 === 0,
    };
  });

  const strokeUrl = !isComplete
    ? '#5E6E64'
    : isLulus
      ? score >= 81
        ? 'url(#gaugeHonorGrad)'
        : 'url(#gaugePassGrad)'
      : 'url(#gaugeFailGrad)';

  const glowColor = !isComplete
    ? 'rgba(94, 110, 100, 0.08)'
    : isLulus
      ? score >= 81
        ? 'rgba(212, 175, 55, 0.22)'
        : 'rgba(100, 140, 53, 0.24)'
      : 'rgba(226, 125, 91, 0.22)';

  return (
    <div className="relative flex items-center justify-center w-[160px] h-[160px] shrink-0">
      <div
        className="absolute inset-4 rounded-full blur-xl transition-colors duration-300 pointer-events-none"
        style={{ backgroundColor: glowColor }}
        aria-hidden="true"
      />
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="relative overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gaugePassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#567A2C" />
            <stop offset="100%" stopColor="#98BE58" />
          </linearGradient>
          <linearGradient id="gaugeHonorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#648C35" />
            <stop offset="55%" stopColor="#98BE58" />
            <stop offset="100%" stopColor="#E2C15A" />
          </linearGradient>
          <linearGradient id="gaugeFailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D66847" />
            <stop offset="100%" stopColor="#F2A487" />
          </linearGradient>
        </defs>
        <circle
          cx={cx}
          cy={cy}
          r={radius + 11}
          fill="none"
          stroke="#1D291F"
          strokeWidth="1"
        />
        {ticks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? '#536854' : '#243125'}
            strokeWidth={t.major ? '1.4' : '1'}
          />
        ))}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#162018"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={strokeUrl}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          className="transition-all duration-300 ease-out"
        />
        {/* Garis batas nilai mati 41 */}
        <line
          x1={dx1}
          y1={dy1}
          x2={dx2}
          y2={dy2}
          stroke="#E27D5B"
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
        {/* Garis batas lulus 61 */}
        <line
          x1={tx1}
          y1={ty1}
          x2={tx2}
          y2={ty2}
          stroke="#E2C15A"
          strokeWidth="2"
          strokeOpacity="0.95"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[10px] font-medium text-[#859687] mb-0.5">
          Nilai Akhir
        </span>
        <span className="font-mono-tabular text-[34px] leading-none font-bold tracking-tight text-[#F3F6F0]">
          {score.toFixed(1)}
        </span>
        <span className="text-[10px] font-medium text-[#D4AF37] mt-1.5">
          Lulus ≥ 61.0
        </span>
      </div>
    </div>
  );
};
