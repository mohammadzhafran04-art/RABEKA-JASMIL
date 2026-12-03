import React from 'react';

interface NusantaraCity {
  name: string;
  subLabel?: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
  delay: string;
  tone: 'gold' | 'emerald';
  isHub?: boolean;
  isActiveBase?: boolean;
  hasBracket?: boolean;
  arcControl?: { cx: number; cy: number };
}

// Koordinat Jakarta sebagai pusat jalur komando Nusantara
const JAKARTA_HUB = { x: 416, y: 454 };

const NUSANTARA_CITIES: NusantaraCity[] = [
  {
    name: 'BANDA ACEH',
    x: 112,
    y: 120,
    dx: 12,
    dy: 3,
    anchor: 'start',
    delay: '0s',
    tone: 'gold',
    hasBracket: true,
    arcControl: { cx: 215, cy: 330 },
  },
  {
    name: 'MEDAN',
    x: 176,
    y: 178,
    dx: 12,
    dy: 3,
    anchor: 'start',
    delay: '0.45s',
    tone: 'emerald',
    arcControl: { cx: 265, cy: 355 },
  },
  {
    name: 'PEKANBARU',
    x: 242,
    y: 256,
    dx: -12,
    dy: -4,
    anchor: 'end',
    delay: '0.85s',
    tone: 'emerald',
    arcControl: { cx: 300, cy: 378 },
  },
  {
    name: 'PADANG',
    x: 222,
    y: 300,
    dx: -12,
    dy: 4,
    anchor: 'end',
    delay: '1.3s',
    tone: 'emerald',
    arcControl: { cx: 288, cy: 405 },
  },
  {
    name: 'PALEMBANG',
    x: 320,
    y: 356,
    dx: 11,
    dy: 4,
    anchor: 'start',
    delay: '0.7s',
    tone: 'gold',
    arcControl: { cx: 355, cy: 416 },
  },
  {
    name: 'JAKARTA',
    x: JAKARTA_HUB.x,
    y: JAKARTA_HUB.y,
    dx: -14,
    dy: -10,
    anchor: 'end',
    delay: '0.15s',
    tone: 'gold',
    isHub: true,
    hasBracket: true,
  },
  {
    name: 'SURABAYA',
    x: 568,
    y: 472,
    dx: 11,
    dy: 12,
    anchor: 'start',
    delay: '1.4s',
    tone: 'gold',
    arcControl: { cx: 492, cy: 432 },
  },
  {
    name: 'DENPASAR',
    x: 640,
    y: 482,
    dx: 0,
    dy: 17,
    anchor: 'middle',
    delay: '0.95s',
    tone: 'emerald',
    arcControl: { cx: 530, cy: 422 },
  },
  {
    name: 'PONTIANAK',
    x: 478,
    y: 266,
    dx: -12,
    dy: 3,
    anchor: 'end',
    delay: '1.15s',
    tone: 'gold',
    arcControl: { cx: 425, cy: 352 },
  },
  {
    name: 'PALANGKARAYA',
    x: 566,
    y: 318,
    dx: 11,
    dy: 4,
    anchor: 'start',
    delay: '0.5s',
    tone: 'emerald',
    arcControl: { cx: 474, cy: 360 },
  },
  {
    name: 'BALIKPAPAN',
    x: 648,
    y: 274,
    dx: 12,
    dy: 4,
    anchor: 'start',
    delay: '0.35s',
    tone: 'gold',
    arcControl: { cx: 515, cy: 325 },
  },
  {
    name: 'PALU',
    x: 742,
    y: 264,
    dx: 12,
    dy: 3,
    anchor: 'start',
    delay: '1.5s',
    tone: 'emerald',
    arcControl: { cx: 568, cy: 298 },
  },
  {
    name: 'MAKASSAR',
    x: 750,
    y: 348,
    dx: 12,
    dy: 4,
    anchor: 'start',
    delay: '1.0s',
    tone: 'gold',
    arcControl: { cx: 582, cy: 352 },
  },
  {
    name: 'MANADO',
    x: 844,
    y: 224,
    dx: 12,
    dy: -4,
    anchor: 'start',
    delay: '1.6s',
    tone: 'emerald',
    arcControl: { cx: 615, cy: 256 },
  },
  {
    name: 'TERNATE',
    x: 918,
    y: 234,
    dx: 12,
    dy: 4,
    anchor: 'start',
    delay: '0.6s',
    tone: 'gold',
    arcControl: { cx: 660, cy: 248 },
  },
  {
    name: 'AMBON',
    x: 960,
    y: 325,
    dx: 11,
    dy: 4,
    anchor: 'start',
    delay: '0.8s',
    tone: 'emerald',
    arcControl: { cx: 690, cy: 312 },
  },
  {
    name: 'KUPANG',
    x: 848,
    y: 506,
    dx: 12,
    dy: 12,
    anchor: 'start',
    delay: '1.35s',
    tone: 'gold',
    arcControl: { cx: 638, cy: 405 },
  },
  {
    name: 'MANOKWARI',
    x: 1104,
    y: 254,
    dx: -12,
    dy: 4,
    anchor: 'end',
    delay: '0.25s',
    tone: 'emerald',
    arcControl: { cx: 762, cy: 215 },
  },
  {
    name: 'SUPIORI, PAPUA',
    subLabel: 'LOKASI KITA · YONIF TP 859',
    x: 1158,
    y: 234,
    dx: 0,
    dy: -28,
    anchor: 'middle',
    delay: '0s',
    tone: 'gold',
    isActiveBase: true,
    arcControl: { cx: 810, cy: 172 },
  },
  {
    name: 'JAYAPURA',
    x: 1340,
    y: 318,
    dx: -12,
    dy: -8,
    anchor: 'end',
    delay: '0.75s',
    tone: 'gold',
    arcControl: { cx: 888, cy: 196 },
  },
  {
    name: 'MERAUKE',
    x: 1344,
    y: 416,
    dx: -12,
    dy: 12,
    anchor: 'end',
    delay: '1.1s',
    tone: 'emerald',
    arcControl: { cx: 905, cy: 295 },
  },
];

export const IndonesiaMapBackdrop: React.FC = () => {
  return (
    <div
      className="no-print fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* ViewBox mencakup seluruh Nusantara dari Banda Aceh hingga Supiori, Jayapura & Merauke tanpa terpotong */}
      <svg
        viewBox="48 16 1380 610"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="indoMapGlow" cx="52%" cy="48%" r="56%">
            <stop offset="0%" stopColor="#1A4D2A" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#0C2615" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#040B06" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="supioriBaseGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE169" stopOpacity="0.36" />
            <stop offset="45%" stopColor="#6FD486" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#040B06" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="indoLandFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B2214" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#12341F" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0B2314" stopOpacity="0.92" />
          </linearGradient>

          <linearGradient id="indoCoastStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2E6B40" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#488D5A" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#2E6B40" stopOpacity="0.62" />
          </linearGradient>

          <linearGradient id="indoArcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.46" />
            <stop offset="50%" stopColor="#B89B3C" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#65A670" stopOpacity="0.4" />
          </linearGradient>

          <filter
            id="indoBeaconGlow"
            x="-120%"
            y="-120%"
            width="340%"
            height="340%"
          >
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter
            id="supioriHaloGlow"
            x="-160%"
            y="-160%"
            width="420%"
            height="420%"
          >
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="supioriLogoClip">
            <circle cx="1158" cy="234" r="14" />
          </clipPath>
        </defs>

        {/* Cahaya ambient Nusantara */}
        <rect x="48" y="16" width="1380" height="610" fill="url(#indoMapGlow)" />

        {/* Garis Khatulistiwa 0° & Grid Taktis Halus */}
        <line
          x1="48"
          y1="274"
          x2="1428"
          y2="274"
          stroke="#488D5A"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="5 7"
        />
        {[240, 480, 720, 960, 1200].map((x) => (
          <line
            key={x}
            x1={x}
            y1="16"
            x2={x}
            y2="626"
            stroke="#2B623B"
            strokeOpacity="0.09"
            strokeWidth="1"
            strokeDasharray="2 8"
          />
        ))}

        {/* Kepulauan Indonesia (Sabang sampai Supiori, Jayapura & Merauke) */}
        <g
          fill="url(#indoLandFill)"
          stroke="url(#indoCoastStroke)"
          strokeWidth="1.35"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          {/* Sumatra */}
          <path d="M98 118 L120 112 L152 136 L192 178 L236 226 L278 268 L302 294 L322 336 L354 374 L366 408 L352 426 L326 414 L298 380 L264 342 L226 300 L182 252 L144 204 L112 158 Z" />
          {/* Kep. Nias / Mentawai / Bangka Belitung */}
          <path d="M138 232 L150 246 L144 256 L132 242 Z" />
          <path d="M188 308 L202 328 L194 338 L180 318 Z" />
          <path d="M352 346 L372 342 L380 362 L362 368 Z" />
          <path d="M390 360 L404 358 L406 372 L392 374 Z" />

          {/* Jawa & Madura */}
          <path d="M372 444 L416 442 L468 450 L526 458 L576 466 L614 472 L620 484 L578 488 L520 482 L464 474 L412 468 L374 458 Z" />
          <path d="M568 450 L608 450 L612 458 L570 458 Z" />

          {/* Bali, Lombok, Sumbawa, Flores, Sumba, Timor */}
          <path d="M628 476 L650 474 L652 488 L630 488 Z" />
          <path d="M658 478 L678 476 L680 490 L660 490 Z" />
          <path d="M686 476 L732 478 L734 492 L688 490 Z" />
          <path d="M748 476 L818 474 L820 488 L750 490 Z" />
          <path d="M736 508 L768 510 L766 524 L734 520 Z" />
          <path d="M828 504 L886 488 L896 502 L842 522 L826 516 Z" />

          {/* Kalimantan */}
          <path d="M472 222 L528 196 L588 168 L638 158 L674 176 L690 212 L674 252 L658 294 L646 346 L612 368 L562 374 L518 364 L484 344 L468 302 L462 256 Z" />

          {/* Sulawesi */}
          <path d="M744 216 L788 212 L846 218 L860 232 L822 238 L784 234 L778 266 L824 268 L850 282 L836 296 L792 292 L784 328 L804 358 L786 372 L764 342 L754 366 L734 368 L732 326 L738 276 L728 242 Z" />

          {/* Maluku (Halmahera, Buru, Seram) */}
          <path d="M908 218 L934 210 L942 234 L928 246 L944 262 L926 278 L908 256 Z" />
          <path d="M894 318 L924 316 L926 332 L896 334 Z" />
          <path d="M936 312 L994 316 L998 334 L940 332 Z" />

          {/* Papua (Kepala Burung, Teluk Cenderawasih & Daratan Utama) */}
          <path d="M1058 254 L1106 244 L1130 268 L1116 294 L1148 292 L1198 276 L1254 282 L1318 302 L1356 322 L1366 364 L1366 432 L1328 430 L1278 408 L1224 388 L1178 362 L1144 334 L1102 324 L1068 304 L1048 278 Z" />
          {/* Pulau Supiori (barat laut Biak) */}
          <path
            d="M1146 230 L1164 226 L1168 239 L1150 242 Z"
            fill="#1D4F2E"
            stroke="#E2C15A"
            strokeOpacity="0.72"
            strokeWidth="1.4"
          />
          {/* Pulau Biak, Yapen & Aru */}
          <path d="M1171 236 L1199 242 L1195 255 L1169 247 Z" />
          <path d="M1156 266 L1202 264 L1204 274 L1158 275 Z" />
          <path d="M1088 394 L1104 390 L1106 418 L1090 420 Z" />
        </g>

        {/* Jalur Lengkung Putus-Putus Komando TNI AD dari Jakarta ke Seluruh Nusantara */}
        <g fill="none" strokeLinecap="round">
          {NUSANTARA_CITIES.filter((c) => c.arcControl).map((city) => (
            <path
              key={`arc-${city.name}`}
              d={`M ${JAKARTA_HUB.x} ${JAKARTA_HUB.y} Q ${city.arcControl!.cx} ${city.arcControl!.cy} ${city.x} ${city.y}`}
              stroke={city.isActiveBase ? '#FFE169' : 'url(#indoArcGrad)'}
              strokeOpacity={city.isActiveBase ? 0.65 : 1}
              strokeWidth={city.isActiveBase ? '1.65' : '1.2'}
              strokeDasharray="4 6"
              className="indo-arc-flow"
            />
          ))}
        </g>

        {/* Titik Kota Taktis, Cincin Radar & Nama Kota Menyala Berkedip */}
        <g>
          {NUSANTARA_CITIES.map((city) => {
            if (city.isActiveBase) {
              return (
                <g key={city.name}>
                  {/* Halo cahaya di posisi satuan Supiori, Papua */}
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="62"
                    fill="url(#supioriBaseGlow)"
                  />

                  {/* Dua gelombang suar radar menyala di sekitar logo Yonif TP 859 */}
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="15"
                    fill="none"
                    stroke="#FFE169"
                    strokeWidth="2"
                    className="indo-base-ring"
                  />
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="15"
                    fill="none"
                    stroke="#6FD486"
                    strokeWidth="1.6"
                    className="indo-base-ring"
                    style={{ animationDelay: '0.9s' }}
                  />

                  {/* Cincin bidik taktis luar */}
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="23"
                    fill="none"
                    stroke="#FFE169"
                    strokeOpacity="0.48"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Logo Yonif TP 859/RBK menyala & berkedip sebagai marker Supiori */}
                  <g className="indo-base-logo">
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r="16.5"
                      fill="#FFE169"
                      fillOpacity="0.24"
                      filter="url(#supioriHaloGlow)"
                    />
                    <image
                      href="/assets/aistudio/images_2815212d.jpg"
                      x={city.x - 15}
                      y={city.y - 15}
                      width="30"
                      height="30"
                      preserveAspectRatio="xMidYMid slice"
                      clipPath="url(#supioriLogoClip)"
                    />
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r="14.2"
                      fill="none"
                      stroke="#FFE169"
                      strokeWidth="1.8"
                    />
                  </g>

                  {/* Label SUPIORI, PAPUA + keterangan posisi */}
                  <text
                    x={city.x + city.dx}
                    y={city.y + city.dy - 11}
                    textAnchor={city.anchor}
                    fill="#FFE169"
                    fontSize="11"
                    fontFamily="'JetBrains Mono', ui-monospace, monospace"
                    fontWeight="800"
                    letterSpacing="0.09em"
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#040B06',
                      strokeWidth: '3.6px',
                      strokeLinejoin: 'round',
                    }}
                  >
                    {city.name}
                  </text>
                  {city.subLabel && (
                    <text
                      x={city.x + city.dx}
                      y={city.y + city.dy}
                      textAnchor={city.anchor}
                      fill="#7CE895"
                      fontSize="8.2"
                      fontFamily="'JetBrains Mono', ui-monospace, monospace"
                      fontWeight="700"
                      letterSpacing="0.08em"
                      style={{
                        paintOrder: 'stroke',
                        stroke: '#040B06',
                        strokeWidth: '3.2px',
                        strokeLinejoin: 'round',
                      }}
                    >
                      {city.subLabel}
                    </text>
                  )}
                </g>
              );
            }

            const beaconColor = city.tone === 'gold' ? '#E2C15A' : '#6FD486';
            const ringColor = city.tone === 'gold' ? '#D4AF37' : '#3B8F56';
            const labelColor = city.tone === 'gold' ? '#C7B874' : '#7CA386';
            return (
              <g key={city.name}>
                {/* Garis siku taktis di simpul ujung / pusat */}
                {city.hasBracket && (
                  <path
                    d={`M ${city.x - 14} ${city.y + 4} L ${city.x - 14} ${city.y - 14} L ${city.x + 12} ${city.y - 14}`}
                    fill="none"
                    stroke="#3B8F56"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                )}

                {/* Cincin radar statis luar */}
                <circle
                  cx={city.x}
                  cy={city.y}
                  r={city.isHub ? 17 : 10}
                  fill="none"
                  stroke={ringColor}
                  strokeOpacity={city.isHub ? 0.45 : 0.28}
                  strokeWidth="1"
                />
                {city.isHub && (
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="26"
                    fill="none"
                    stroke="#D4AF37"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                )}

                {/* Cincin gelombang menyala berkedip */}
                <circle
                  cx={city.x}
                  cy={city.y}
                  r={city.isHub ? 9 : 5.5}
                  fill="none"
                  stroke={beaconColor}
                  strokeWidth="1.25"
                  className="indo-beacon-ring"
                  style={{ animationDelay: city.delay }}
                />

                {/* Titik pusat menyala & berkedip */}
                <circle
                  cx={city.x}
                  cy={city.y}
                  r={city.isHub ? 4.2 : 2.8}
                  fill={beaconColor}
                  filter="url(#indoBeaconGlow)"
                  className="indo-beacon-core"
                  style={{ animationDelay: city.delay }}
                />

                {/* Nama kota ALL-CAPS taktis */}
                <text
                  x={city.x + city.dx}
                  y={city.y + city.dy}
                  textAnchor={city.anchor}
                  fill={labelColor}
                  fillOpacity={city.isHub ? 0.9 : 0.72}
                  fontSize={city.isHub ? '10.5' : '9.2'}
                  fontFamily="'JetBrains Mono', ui-monospace, monospace"
                  fontWeight="700"
                  letterSpacing="0.08em"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#040B06',
                    strokeWidth: '3.2px',
                    strokeLinejoin: 'round',
                  }}
                >
                  {city.name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Vignette gelap halus di tepi layar agar panel utama selalu kontras */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 86% at 52% 48%, transparent 45%, rgba(4, 11, 6, 0.6) 100%)',
        }}
      />
    </div>
  );
};
