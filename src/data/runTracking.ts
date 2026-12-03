import { RunTrackPoint, StravaRunRecord } from '../types/garjas';

// Koordinat default Lapangan Supiori, Papua (Yonif TP 859/RBK)
export const SUPIORI_DEFAULT_CENTER = { lat: -0.742, lng: 135.612 };
export const GARJAS_12_MIN_MS = 12 * 60 * 1000;

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineMeters(
  a: Pick<RunTrackPoint, 'lat' | 'lng'>,
  b: Pick<RunTrackPoint, 'lat' | 'lng'>,
): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function shouldAcceptGpsPoint(
  prev: RunTrackPoint | undefined,
  next: RunTrackPoint,
): { accept: boolean; deltaMeters: number; speedMps: number } {
  if (typeof next.accuracy === 'number' && next.accuracy > 45) {
    return { accept: false, deltaMeters: 0, speedMps: 0 };
  }
  if (!prev) {
    return { accept: true, deltaMeters: 0, speedMps: next.speedMps ?? 0 };
  }

  const deltaMeters = haversineMeters(prev, next);
  const dtSeconds = Math.max(0.5, (next.timestamp - prev.timestamp) / 1000);
  const derivedSpeed = deltaMeters / dtSeconds;

  // Tolak noise < 3m dan lompatan GPS tidak wajar > 12 m/s (43.2 km/jam)
  if (deltaMeters < 3) {
    return { accept: false, deltaMeters: 0, speedMps: derivedSpeed };
  }
  if (derivedSpeed > 12) {
    return { accept: false, deltaMeters: 0, speedMps: derivedSpeed };
  }

  return {
    accept: true,
    deltaMeters,
    speedMps:
      typeof next.speedMps === 'number' && next.speedMps > 0
        ? next.speedMps
        : derivedSpeed,
  };
}

export function formatDurationClock(ms: number): string {
  const safeMs = Math.max(0, Math.round(ms));
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatPace(secPerKm: number): string {
  if (!Number.isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 3600) {
    return '--:--';
  }
  const mins = Math.floor(secPerKm / 60);
  const secs = Math.round(secPerKm % 60);
  const adjMins = secs === 60 ? mins + 1 : mins;
  const adjSecs = secs === 60 ? 0 : secs;
  return `${adjMins}:${String(adjSecs).padStart(2, '0')}`;
}

export function estimateRunCalories(distanceM: number, weightKg = 65): number {
  const km = Math.max(0, distanceM) / 1000;
  const safeWeight = Math.min(150, Math.max(40, weightKg || 65));
  return Math.round(km * safeWeight * 1.036);
}

export function getDefaultRunTitle(mode: 'garjas12' | 'free', date = new Date()): string {
  const hour = date.getHours();
  const timeOfDay =
    hour < 11
      ? 'Pagi'
      : hour < 15
        ? 'Siang'
        : hour < 19
          ? 'Sore'
          : 'Malam';
  return mode === 'garjas12'
    ? `Lari Garjas 12 Menit · ${timeOfDay}`
    : `Lari Pembinaan · ${timeOfDay}`;
}

export interface SvgRoutePreview {
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  hasPath: boolean;
}

export function buildSvgRoutePath(
  points: Pick<RunTrackPoint, 'lat' | 'lng'>[],
  width = 160,
  height = 84,
  padding = 10,
): SvgRoutePreview {
  if (points.length === 0) {
    return {
      d: '',
      startX: width / 2,
      startY: height / 2,
      endX: width / 2,
      endY: height / 2,
      hasPath: false,
    };
  }

  if (points.length === 1) {
    return {
      d: `M ${width / 2} ${height / 2}`,
      startX: width / 2,
      startY: height / 2,
      endX: width / 2,
      endY: height / 2,
      hasPath: false,
    };
  }

  let minLat = points[0].lat;
  let maxLat = points[0].lat;
  let minLng = points[0].lng;
  let maxLng = points[0].lng;

  for (const p of points) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lng < minLng) minLng = p.lng;
    if (p.lng > maxLng) maxLng = p.lng;
  }

  const latSpan = Math.max(0.00015, maxLat - minLat);
  const lngSpan = Math.max(0.00015, maxLng - minLng);
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const scale = Math.min(innerW / lngSpan, innerH / latSpan);
  const offsetX = padding + (innerW - lngSpan * scale) / 2;
  const offsetY = padding + (innerH - latSpan * scale) / 2;

  const projected = points.map((p) => ({
    x: Number((offsetX + (p.lng - minLng) * scale).toFixed(1)),
    y: Number((offsetY + (maxLat - p.lat) * scale).toFixed(1)),
  }));

  const d = projected
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');

  return {
    d,
    startX: projected[0].x,
    startY: projected[0].y,
    endX: projected[projected.length - 1].x,
    endY: projected[projected.length - 1].y,
    hasPath: true,
  };
}

// Simulasi lintasan oval 400m di sekitar titik pusat (Supiori, Papua) untuk uji desktop
export function getSimulatedOvalPoint(
  elapsedSeconds: number,
  center: { lat: number; lng: number } = SUPIORI_DEFAULT_CENTER,
  timestamp = Date.now(),
): RunTrackPoint {
  // Kecepatan realistis prajurit ~4.0 m/s (~2880m dalam 12 menit, ~100 detik per putaran 400m)
  const lapPeriodSec = 100;
  const theta = ((elapsedSeconds % lapPeriodSec) / lapPeriodSec) * Math.PI * 2;

  // Semi-major 81m (Timur-Barat), Semi-minor 44m (Utara-Selatan) -> keliling elips ~ 400m
  const eastMeters = 81 * Math.cos(theta);
  const northMeters = 44 * Math.sin(theta);

  const metersPerDegLat = 111111;
  const metersPerDegLng = 111111 * Math.cos(toRad(center.lat));

  return {
    lat: Number((center.lat + northMeters / metersPerDegLat).toFixed(6)),
    lng: Number((center.lng + eastMeters / metersPerDegLng).toFixed(6)),
    timestamp,
    speedMps: 4.0,
    accuracy: 5,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateGpxXml(run: StravaRunRecord): string {
  const trkpts = run.points
    .map(
      (pt) =>
        `      <trkpt lat="${pt.lat.toFixed(6)}" lon="${pt.lng.toFixed(6)}"><time>${new Date(pt.timestamp).toISOString()}</time></trkpt>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="RABEKA JASMIL - Yonif TP 859/RBK" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${escapeXml(run.title)}</name>
    <time>${escapeXml(run.startedAt)}</time>
  </metadata>
  <trk>
    <name>${escapeXml(run.title)}</name>
    <type>running</type>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;
}

export function downloadGpxFile(run: StravaRunRecord): void {
  const xml = generateGpxXml(run);
  const blob = new Blob([xml], { type: 'application/gpx+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const slug = run.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  anchor.href = url;
  anchor.download = `${slug || 'lari-garjas'}-${run.startedAt.slice(0, 10)}.gpx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
