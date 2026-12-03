import React from 'react';
import { ItemScoreDetail } from '../types/garjas';

interface GarjasRadarChartProps {
  items: ItemScoreDetail[];
}

export const GarjasRadarChart: React.FC<GarjasRadarChartProps> = ({
  items,
}) => {
  const size = 264;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 84;
  const count = items.length;

  const getPoint = (index: number, value: number) => {
    const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const makePolygon = (radiusScore: number) =>
    items
      .map((_, i) => {
        const pt = getPoint(i, radiusScore);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const dataPoints = items.map((item, i) =>
    getPoint(i, item.rawDisplay === '—' ? 0 : item.score),
  );
  const dataPolygon = dataPoints
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ');

  const hasAnyValue = items.some((item) => item.rawDisplay !== '—');

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[264px] h-auto overflow-visible"
        role="img"
        aria-label="Grafik radar keseimbangan skor Garjas"
      >
        <defs>
          <radialGradient id="radarDataFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#648C35" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#98BE58" stopOpacity="0.34" />
          </radialGradient>
        </defs>

        {/* Grid polygons (25, 41, 61, 81, 100) */}
        {[25, 41, 61, 81, 100].map((level) => {
          const isPass = level === 61;
          const isDead = level === 41;
          const isHonor = level === 81;
          return (
            <polygon
              key={level}
              points={makePolygon(level)}
              fill={level === 100 ? 'rgba(9, 14, 10, 0.5)' : 'none'}
              stroke={
                isPass
                  ? '#8FB84C'
                  : isDead
                    ? '#E27D5B'
                    : isHonor
                      ? '#D4AF37'
                      : '#243125'
              }
              strokeOpacity={isPass ? 0.68 : isDead ? 0.45 : isHonor ? 0.3 : 0.9}
              strokeWidth={isPass ? 1.25 : 1}
              strokeDasharray={isPass || isDead ? '3 3' : undefined}
            />
          );
        })}

        {/* Axis spokes & labels */}
        {items.map((item, i) => {
          const outer = getPoint(i, 100);
          const labelPt = getPoint(i, 122);
          const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
          const cos = Math.cos(angle);
          const anchor =
            Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end';

          const shortLabel =
            item.key === 'lari'
              ? 'Lari 12m'
              : item.key === 'shuttle'
                ? 'Shuttle'
                : item.key === 'renang'
                  ? 'Renang'
                  : item.label;

          const hasVal = item.rawDisplay !== '—';

          return (
            <g key={item.key}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="#223024"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y - (hasVal ? 6 : 0)}
                textAnchor={anchor}
                dominantBaseline="central"
                className="fill-[#A3B2A5] text-[10px] font-medium"
              >
                {shortLabel}
              </text>
              {hasVal && (
                <text
                  x={labelPt.x}
                  y={labelPt.y + 6}
                  textAnchor={anchor}
                  dominantBaseline="central"
                  className={`text-[10px] font-mono-tabular font-bold ${
                    item.isNilaiMati
                      ? 'fill-[#E88468]'
                      : item.score >= 81
                        ? 'fill-[#E2C15A]'
                        : item.score >= 61
                          ? 'fill-[#98BE58]'
                          : 'fill-[#D6B36A]'
                  }`}
                >
                  {item.score}
                </text>
              )}
            </g>
          );
        })}

        {/* Data polygon */}
        {hasAnyValue && (
          <>
            <polygon
              points={dataPolygon}
              fill="url(#radarDataFill)"
              stroke="#8FB84C"
              strokeWidth="2"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />
            {dataPoints.map((pt, idx) => {
              const item = items[idx];
              if (item.rawDisplay === '—') return null;
              return (
                <circle
                  key={item.key}
                  cx={pt.x}
                  cy={pt.y}
                  r="3.8"
                  fill={
                    item.isNilaiMati
                      ? '#E27D5B'
                      : item.score >= 81
                        ? '#E2C15A'
                        : item.score >= 61
                          ? '#98BE58'
                          : '#D6B36A'
                  }
                  stroke="#080D09"
                  strokeWidth="1.5"
                />
              );
            })}
          </>
        )}
      </svg>
      <p className="text-[11px] text-[#7F9081] mt-1 text-center">
        Garis hijau: lulus 61 · emas: Baik Sekali 81 · merah: nilai mati 41
      </p>
    </div>
  );
};
