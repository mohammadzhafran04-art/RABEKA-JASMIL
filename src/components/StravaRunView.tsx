import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  ColorScheme,
  Map as GoogleMap,
  Pin,
  Polyline,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Activity,
  Award,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  Flag,
  Flame,
  Gauge,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Save,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  getAgeGroup,
  lariThresholdForScore,
  scoreLari,
} from '../data/garjasScoring';
import {
  GARJAS_12_MIN_MS,
  SUPIORI_DEFAULT_CENTER,
  buildSvgRoutePath,
  downloadGpxFile,
  estimateRunCalories,
  formatDurationClock,
  formatPace,
  getDefaultRunTitle,
  getSimulatedOvalPoint,
  shouldAcceptGpsPoint,
} from '../data/runTracking';
import {
  Gender,
  RunMode,
  RunSplit,
  RunTrackPoint,
  StravaRunRecord,
} from '../types/garjas';
import {
  PrintRunCardModal,
  PrintRunCardSheet,
  RunCardCustomization,
} from './PrintRunCardModal';

interface StravaRunViewProps {
  gender: Gender;
  age: number;
  weightKg: number;
  runnerName?: string;
  runnerUnit?: string;
  runs: StravaRunRecord[];
  onSaveRun: (run: StravaRunRecord) => void;
  onDeleteRun: (id: string) => void;
  onToggleKudos: (id: string) => void;
  onApplyToCalculator: (distanceMeters: number) => void;
}

type TrackerStatus = 'idle' | 'running' | 'paused';
type MapLayerMode = 'roadmap' | 'hybrid' | 'terrain';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

function playBeepSequence(tones: Array<{ freq: number; ms: number; delayMs: number }>) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    tones.forEach(({ freq, ms, delayMs }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + delayMs / 1000);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + (delayMs + ms) / 1000,
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delayMs / 1000);
      osc.stop(ctx.currentTime + (delayMs + ms) / 1000);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}

interface MapCameraControllerProps {
  centerRequest: { center: google.maps.LatLngLiteral; zoom?: number; nonce: number } | null;
  fitPointsRequest: { points: RunTrackPoint[]; nonce: number } | null;
  activeFollowPoint: RunTrackPoint | null;
  autoFollow: boolean;
}

const MapCameraController: React.FC<MapCameraControllerProps> = ({
  centerRequest,
  fitPointsRequest,
  activeFollowPoint,
  autoFollow,
}) => {
  const map = useMap('rabeka-strava-map');

  useEffect(() => {
    if (!map || !centerRequest) return;
    map.panTo(centerRequest.center);
    if (typeof centerRequest.zoom === 'number') {
      map.setZoom(centerRequest.zoom);
    }
  }, [map, centerRequest]);

  useEffect(() => {
    if (!map || !fitPointsRequest || fitPointsRequest.points.length === 0) return;
    if (fitPointsRequest.points.length === 1) {
      map.panTo({
        lat: fitPointsRequest.points[0].lat,
        lng: fitPointsRequest.points[0].lng,
      });
      map.setZoom(17);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    fitPointsRequest.points.forEach((pt) =>
      bounds.extend({ lat: pt.lat, lng: pt.lng }),
    );
    map.fitBounds(bounds, 48);
  }, [map, fitPointsRequest]);

  useEffect(() => {
    if (!map || !autoFollow || !activeFollowPoint) return;
    map.panTo({ lat: activeFollowPoint.lat, lng: activeFollowPoint.lng });
  }, [map, autoFollow, activeFollowPoint]);

  return null;
};

interface MapViewportPanelProps {
  points: RunTrackPoint[];
  userLocation: google.maps.LatLngLiteral | null;
  isRunning: boolean;
  isViewingSaved: boolean;
  mapTypeId: MapLayerMode;
  autoFollow: boolean;
  centerRequest: { center: google.maps.LatLngLiteral; zoom?: number; nonce: number } | null;
  fitPointsRequest: { points: RunTrackPoint[]; nonce: number } | null;
}

const MapViewportPanel: React.FC<MapViewportPanelProps> = ({
  points,
  userLocation,
  isRunning,
  isViewingSaved,
  mapTypeId,
  autoFollow,
  centerRequest,
  fitPointsRequest,
}) => {
  const apiStatus = useApiLoadingStatus();

  const pathCoordinates = useMemo(
    () => points.map((p) => ({ lat: p.lat, lng: p.lng })),
    [points],
  );

  const startPoint = points[0]
    ? { lat: points[0].lat, lng: points[0].lng }
    : null;
  const endPoint =
    points.length > 0
      ? {
          lat: points[points.length - 1].lat,
          lng: points[points.length - 1].lng,
        }
      : null;

  const isMapsUnavailable =
    !GOOGLE_MAPS_API_KEY ||
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  const fallbackSvg = useMemo(
    () => buildSvgRoutePath(points, 640, 320, 28),
    [points],
  );

  if (isMapsUnavailable) {
    return (
      <div className="relative h-[360px] sm:h-[430px] w-full bg-[#07110A] flex flex-col items-center justify-center p-6 text-center">
        <svg
          viewBox="0 0 640 320"
          className="absolute inset-0 w-full h-full opacity-85"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="grid-fallback"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="#182C1E"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="640" height="320" fill="url(#grid-fallback)" />
          {fallbackSvg.hasPath && (
            <>
              <path
                d={fallbackSvg.d}
                fill="none"
                stroke="#E6B82E"
                strokeWidth="7"
                strokeOpacity="0.28"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={fallbackSvg.d}
                fill="none"
                stroke="#FC4C02"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={fallbackSvg.startX}
                cy={fallbackSvg.startY}
                r="6"
                fill="#22C55E"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <circle
                cx={fallbackSvg.endX}
                cy={fallbackSvg.endY}
                r="6.5"
                fill="#FC4C02"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </>
          )}
        </svg>
        <div className="relative z-10 max-w-md bg-[#0A170E]/90 border border-[#2A4230] rounded-xl px-4 py-3 backdrop-blur-sm">
          <p className="text-xs font-semibold text-[#E6B82E]">
            Mode Peta Cadangan (Kanvas Rute Lokal)
          </p>
          <p className="text-[11px] text-[#9FB2A4] mt-1">
            Peta Google Maps tidak tersedia atau kuota tercapai, namun pelacakan
            GPS, jarak, pace, dan ekspor GPX tetap berjalan normal.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[360px] sm:h-[430px] w-full">
      <GoogleMap
        id="rabeka-strava-map"
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        colorScheme={ColorScheme.DARK}
        mapTypeId={mapTypeId}
        defaultCenter={SUPIORI_DEFAULT_CENTER}
        defaultZoom={16}
        gestureHandling="greedy"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={false}
        className="w-full h-full"
      >
        <MapCameraController
          centerRequest={centerRequest}
          fitPointsRequest={fitPointsRequest}
          activeFollowPoint={
            isRunning && points.length > 0 ? points[points.length - 1] : null
          }
          autoFollow={autoFollow && !isViewingSaved}
        />

        {pathCoordinates.length >= 2 && (
          <>
            <Polyline
              path={pathCoordinates}
              strokeColor="#E6B82E"
              strokeOpacity={0.35}
              strokeWeight={8}
              geodesic
            />
            <Polyline
              path={pathCoordinates}
              strokeColor="#FC4C02"
              strokeOpacity={0.96}
              strokeWeight={4.5}
              geodesic
            />
          </>
        )}

        {startPoint && (
          <AdvancedMarker position={startPoint} title="Titik Start">
            <Pin
              background="#22C55E"
              borderColor="#FFFFFF"
              glyphColor="#061209"
              glyphText="S"
            />
          </AdvancedMarker>
        )}

        {endPoint && points.length > 1 && (
          <AdvancedMarker
            position={endPoint}
            title={isRunning ? 'Posisi Pelari Aktif' : 'Titik Selesai'}
          >
            {isRunning ? (
              <div className="relative flex items-center justify-center">
                <span className="absolute w-8 h-8 rounded-full bg-[#FC4C02]/45 animate-ping" />
                <span className="relative w-4 h-4 rounded-full bg-[#FC4C02] border-2 border-white shadow-[0_0_12px_rgba(252,76,2,0.9)]" />
              </div>
            ) : (
              <Pin
                background="#FC4C02"
                borderColor="#FFFFFF"
                glyphColor="#FFFFFF"
                glyphText="F"
              />
            )}
          </AdvancedMarker>
        )}

        {points.length === 0 && userLocation && (
          <AdvancedMarker position={userLocation} title="Lokasi Anda Saat Ini">
            <div className="relative flex items-center justify-center">
              <span className="absolute w-7 h-7 rounded-full bg-[#E6B82E]/35 animate-ping" />
              <span className="relative w-3.5 h-3.5 rounded-full bg-[#E6B82E] border-2 border-white shadow-md" />
            </div>
          </AdvancedMarker>
        )}
      </GoogleMap>
    </div>
  );
};

export const StravaRunView: React.FC<StravaRunViewProps> = ({
  gender,
  age,
  weightKg,
  runnerName = '',
  runnerUnit = 'Yonif TP 859/RBK',
  runs,
  onSaveRun,
  onDeleteRun,
  onToggleKudos,
  onApplyToCalculator,
}) => {
  const [mode, setMode] = useState<RunMode>('garjas12');
  const [status, setStatus] = useState<TrackerStatus>('idle');
  const [isSimulated, setIsSimulated] = useState(false);
  const [mapTypeId, setMapTypeId] = useState<MapLayerMode>('hybrid');
  const [autoFollow, setAutoFollow] = useState(true);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [points, setPoints] = useState<RunTrackPoint[]>([]);
  const [splits, setSplits] = useState<RunSplit[]>([]);
  const [currentSpeedMps, setCurrentSpeedMps] = useState(0);
  const [maxSpeedKmh, setMaxSpeedKmh] = useState(0);
  const [runTitle, setRunTitle] = useState('');
  const [garjasCompletedBanner, setGarjasCompletedBanner] = useState(false);

  const [gpsStatusMsg, setGpsStatusMsg] = useState<string>(
    'Siap melacak rute RABEKA RUN saat Anda menekan Mulai.',
  );
  const [gpsErrorMsg, setGpsErrorMsg] = useState<string | null>(null);
  const [userLocation, setUserLocation] =
    useState<google.maps.LatLngLiteral | null>(null);

  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [expandedSplitsRunId, setExpandedSplitsRunId] = useState<string | null>(
    null,
  );
  const [appliedRunId, setAppliedRunId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [printTargetRun, setPrintTargetRun] = useState<StravaRunRecord | null>(
    null,
  );
  const [printCardConfig, setPrintCardConfig] = useState<RunCardCustomization>({
    photoDataUrl: null,
    runnerName,
    runnerUnit,
    customTitle: '',
    photoPosition: 'center',
    overlayStrength: 'medium',
    cardPaperTheme: 'tactical',
    showRoute: true,
    showEmblem: true,
  });

  const [centerRequest, setCenterRequest] = useState<{
    center: google.maps.LatLngLiteral;
    zoom?: number;
    nonce: number;
  } | null>(null);
  const [fitPointsRequest, setFitPointsRequest] = useState<{
    points: RunTrackPoint[];
    nonce: number;
  } | null>(null);

  // Refs untuk mencegah stale closure saat watchPosition & interval aktif
  const statusRef = useRef<TrackerStatus>('idle');
  const modeRef = useRef<RunMode>('garjas12');
  const accumulatedMsRef = useRef(0);
  const resumeAtRef = useRef<number | null>(null);
  const startedAtIsoRef = useRef<string | null>(null);
  const pointsRef = useRef<RunTrackPoint[]>([]);
  const distanceRef = useRef(0);
  const splitsRef = useRef<RunSplit[]>([]);
  const lastSplitDistRef = useRef(0);
  const lastSplitTimeRef = useRef(0);
  const maxSpeedKmhRef = useRef(0);
  const simCenterRef = useRef<google.maps.LatLngLiteral>(SUPIORI_DEFAULT_CENTER);
  const watchIdRef = useRef<number | null>(null);
  const simTickRef = useRef<number | null>(null);
  const clockTickRef = useRef<number | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const stopGpsWatchers = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (simTickRef.current !== null) {
      window.clearInterval(simTickRef.current);
      simTickRef.current = null;
    }
    if (clockTickRef.current !== null) {
      window.clearInterval(clockTickRef.current);
      clockTickRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopGpsWatchers();
    };
  }, [stopGpsWatchers]);

  const getActiveElapsedMs = useCallback(() => {
    if (statusRef.current === 'running' && resumeAtRef.current !== null) {
      return accumulatedMsRef.current + (Date.now() - resumeAtRef.current);
    }
    return accumulatedMsRef.current;
  }, []);

  const recordSplitIfThresholdReached = useCallback(
    (newTotalDist: number, currentElapsedMs: number) => {
      const intervalM = modeRef.current === 'garjas12' ? 400 : 1000;
      const nextTarget =
        (Math.floor(lastSplitDistRef.current / intervalM) + 1) * intervalM;
      if (newTotalDist < nextTarget) return;

      const segmentDist = newTotalDist - lastSplitDistRef.current;
      const segmentMs = Math.max(1000, currentElapsedMs - lastSplitTimeRef.current);
      const paceSecPerKm =
        segmentDist > 0 ? (segmentMs / 1000 / segmentDist) * 1000 : 0;

      const splitIndex = splitsRef.current.length + 1;
      const newSplit: RunSplit = {
        index: splitIndex,
        distanceM: Math.round(segmentDist),
        durationMs: segmentMs,
        paceSecPerKm,
        label:
          modeRef.current === 'garjas12'
            ? `Putaran ${splitIndex} (${Math.round(nextTarget)} m)`
            : `KM ${splitIndex}`,
      };

      lastSplitDistRef.current = newTotalDist;
      lastSplitTimeRef.current = currentElapsedMs;
      splitsRef.current = [...splitsRef.current, newSplit];
      setSplits(splitsRef.current);
    },
    [],
  );

  const appendTrackPoint = useCallback(
    (incoming: RunTrackPoint) => {
      if (statusRef.current !== 'running') return;

      const prev = pointsRef.current[pointsRef.current.length - 1];
      const check = shouldAcceptGpsPoint(prev, incoming);
      if (!check.accept) {
        if (typeof incoming.accuracy === 'number') {
          setGpsStatusMsg(
            `GPS aktif (akurasi ±${Math.round(incoming.accuracy)} m)`,
          );
        }
        return;
      }

      const nextPoints = [...pointsRef.current, incoming];
      pointsRef.current = nextPoints;
      setPoints(nextPoints);

      const nextDist = distanceRef.current + check.deltaMeters;
      distanceRef.current = nextDist;
      setDistanceM(nextDist);

      const kmh = check.speedMps * 3.6;
      setCurrentSpeedMps(check.speedMps);
      if (kmh > maxSpeedKmhRef.current && kmh <= 43.2) {
        maxSpeedKmhRef.current = kmh;
        setMaxSpeedKmh(kmh);
      }

      setUserLocation({ lat: incoming.lat, lng: incoming.lng });
      setGpsErrorMsg(null);
      setGpsStatusMsg(
        isSimulated
          ? 'Mode Simulasi Lintasan 400m Supiori aktif'
          : `GPS terkunci · akurasi ±${Math.round(incoming.accuracy ?? 8)} m`,
      );

      recordSplitIfThresholdReached(nextDist, getActiveElapsedMs());
    },
    [getActiveElapsedMs, isSimulated, recordSplitIfThresholdReached],
  );

  const pauseTracking = useCallback(
    (autoCompletedGarjas = false) => {
      if (statusRef.current !== 'running') return;
      if (resumeAtRef.current !== null) {
        accumulatedMsRef.current += Date.now() - resumeAtRef.current;
        resumeAtRef.current = null;
      }
      setElapsedMs(accumulatedMsRef.current);
      statusRef.current = 'paused';
      setStatus('paused');
      stopGpsWatchers();
      if (autoCompletedGarjas) {
        setGarjasCompletedBanner(true);
        playBeepSequence([
          { freq: 880, ms: 160, delayMs: 0 },
          { freq: 1175, ms: 260, delayMs: 210 },
        ]);
      }
    },
    [stopGpsWatchers],
  );

  const startTrackingLoops = useCallback(
    (useSim: boolean) => {
      stopGpsWatchers();
      resumeAtRef.current = Date.now();
      statusRef.current = 'running';
      setStatus('running');
      setSelectedRunId(null);
      setGarjasCompletedBanner(false);

      // Timer 250ms untuk jam lari & target Garjas 12 Menit
      clockTickRef.current = window.setInterval(() => {
        const currentMs = getActiveElapsedMs();
        if (modeRef.current === 'garjas12' && currentMs >= GARJAS_12_MIN_MS) {
          accumulatedMsRef.current = GARJAS_12_MIN_MS;
          resumeAtRef.current = null;
          setElapsedMs(GARJAS_12_MIN_MS);
          pauseTracking(true);
          return;
        }
        setElapsedMs(currentMs);
      }, 250);

      if (useSim) {
        setGpsErrorMsg(null);
        setGpsStatusMsg('Mode Simulasi Lintasan 400m Supiori aktif');
        const initialSec = accumulatedMsRef.current / 1000;
        if (pointsRef.current.length === 0) {
          const p0 = getSimulatedOvalPoint(initialSec, simCenterRef.current);
          appendTrackPoint(p0);
          setCenterRequest({
            center: { lat: p0.lat, lng: p0.lng },
            zoom: 17,
            nonce: Date.now(),
          });
        }
        simTickRef.current = window.setInterval(() => {
          const sec = getActiveElapsedMs() / 1000;
          const pt = getSimulatedOvalPoint(sec, simCenterRef.current);
          appendTrackPoint(pt);
        }, 1000);
        return;
      }

      if (!('geolocation' in navigator)) {
        setGpsErrorMsg(
          'Browser tidak mendukung GPS. Aktifkan Simulasi Lintasan untuk uji coba.',
        );
        return;
      }

      setGpsErrorMsg(null);
      setGpsStatusMsg('Mencari sinyal satelit GPS perangkat...');

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const pt: RunTrackPoint = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            timestamp: pos.timestamp || Date.now(),
            speedMps:
              typeof pos.coords.speed === 'number' && pos.coords.speed >= 0
                ? pos.coords.speed
                : undefined,
            accuracy: pos.coords.accuracy,
          };
          setUserLocation({ lat: pt.lat, lng: pt.lng });
          if (pointsRef.current.length === 0) {
            setCenterRequest({
              center: { lat: pt.lat, lng: pt.lng },
              zoom: 17,
              nonce: Date.now(),
            });
          }
          appendTrackPoint(pt);
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setGpsErrorMsg(
              'Izin lokasi GPS ditolak browser. Izinkan lokasi atau aktifkan Simulasi Lintasan.',
            );
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            setGpsErrorMsg(
              'Sinyal GPS belum tersedia. Coba di ruang terbuka atau gunakan Simulasi Lintasan.',
            );
          } else {
            setGpsErrorMsg(
              'Sinyal GPS lambat merespons. Terus menunggu atau gunakan Simulasi Lintasan.',
            );
          }
        },
        {
          enableHighAccuracy: true,
          maximumAge: 1000,
          timeout: 12000,
        },
      );
    },
    [appendTrackPoint, getActiveElapsedMs, pauseTracking, stopGpsWatchers],
  );

  const handleStartOrResume = () => {
    if (status === 'idle') {
      startedAtIsoRef.current = new Date().toISOString();
      accumulatedMsRef.current = 0;
      distanceRef.current = 0;
      pointsRef.current = [];
      splitsRef.current = [];
      lastSplitDistRef.current = 0;
      lastSplitTimeRef.current = 0;
      maxSpeedKmhRef.current = 0;
      setElapsedMs(0);
      setDistanceM(0);
      setPoints([]);
      setSplits([]);
      setCurrentSpeedMps(0);
      setMaxSpeedKmh(0);
      setRunTitle(getDefaultRunTitle(mode));
      playBeepSequence([{ freq: 880, ms: 160, delayMs: 0 }]);
    }
    startTrackingLoops(isSimulated);
  };

  const handleManualSplit = () => {
    if (status === 'idle') return;
    const currentMs = getActiveElapsedMs();
    const segmentDist = distanceRef.current - lastSplitDistRef.current;
    const segmentMs = Math.max(1000, currentMs - lastSplitTimeRef.current);
    const paceSecPerKm =
      segmentDist > 5 ? (segmentMs / 1000 / segmentDist) * 1000 : 0;

    const splitIndex = splitsRef.current.length + 1;
    const nextSplit: RunSplit = {
      index: splitIndex,
      distanceM: Math.round(segmentDist),
      durationMs: segmentMs,
      paceSecPerKm,
      label: `Split Manual #${splitIndex}`,
    };
    lastSplitDistRef.current = distanceRef.current;
    lastSplitTimeRef.current = currentMs;
    splitsRef.current = [...splitsRef.current, nextSplit];
    setSplits(splitsRef.current);
  };

  const handleReset = () => {
    stopGpsWatchers();
    statusRef.current = 'idle';
    setStatus('idle');
    accumulatedMsRef.current = 0;
    resumeAtRef.current = null;
    startedAtIsoRef.current = null;
    pointsRef.current = [];
    distanceRef.current = 0;
    splitsRef.current = [];
    lastSplitDistRef.current = 0;
    lastSplitTimeRef.current = 0;
    maxSpeedKmhRef.current = 0;
    setElapsedMs(0);
    setDistanceM(0);
    setPoints([]);
    setSplits([]);
    setCurrentSpeedMps(0);
    setMaxSpeedKmh(0);
    setRunTitle('');
    setGarjasCompletedBanner(false);
    setGpsErrorMsg(null);
    setGpsStatusMsg('Siap melacak GPS saat Anda menekan Mulai Lari.');
  };

  const handleSaveSession = () => {
    if (status === 'running') {
      pauseTracking(false);
    }
    const finalMs = getActiveElapsedMs();
    const finalDist = Math.round(distanceRef.current);
    if (finalMs < 2000 && pointsRef.current.length === 0) return;

    const avgPaceSecPerKm =
      finalDist > 10 ? (finalMs / 1000 / finalDist) * 1000 : 0;
    const projectedMeters =
      mode === 'garjas12' && finalMs > 0
        ? finalMs >= GARJAS_12_MIN_MS - 1000
          ? finalDist
          : Math.round((finalDist / (finalMs / 1000)) * 720)
        : finalDist;

    const record: StravaRunRecord = {
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: runTitle.trim() || getDefaultRunTitle(mode),
      mode,
      startedAt: startedAtIsoRef.current || new Date().toISOString(),
      durationMs: finalMs,
      distanceM: finalDist,
      avgPaceSecPerKm,
      maxSpeedKmh: Number(maxSpeedKmhRef.current.toFixed(1)),
      calories: estimateRunCalories(finalDist, weightKg),
      kudos: 0,
      points: [...pointsRef.current],
      splits: [...splitsRef.current],
      projectedGarjasScore:
        finalDist > 50 ? scoreLari(finalDist, gender, age) : undefined,
      isSimulated,
      notes:
        mode === 'garjas12' && finalMs < GARJAS_12_MIN_MS - 5000 && finalDist > 50
          ? `Proyeksi 12 menit: ${projectedMeters} m`
          : undefined,
    };

    onSaveRun(record);
    setSelectedRunId(record.id);
    if (record.points.length > 0) {
      setFitPointsRequest({ points: record.points, nonce: Date.now() });
    }
    handleReset();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3000);
  };

  const handleLocateMe = () => {
    setSelectedRunId(null);
    setAutoFollow(true);
    if (isSimulated || !('geolocation' in navigator)) {
      setCenterRequest({
        center: userLocation ?? SUPIORI_DEFAULT_CENTER,
        zoom: 17,
        nonce: Date.now(),
      });
      return;
    }
    setGpsStatusMsg('Memperbarui koordinat posisi Anda...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        simCenterRef.current = loc;
        setGpsErrorMsg(null);
        setGpsStatusMsg(
          `Lokasi ditemukan (±${Math.round(pos.coords.accuracy)} m)`,
        );
        setCenterRequest({ center: loc, zoom: 17, nonce: Date.now() });
      },
      () => {
        setCenterRequest({
          center: userLocation ?? SUPIORI_DEFAULT_CENTER,
          zoom: 16,
          nonce: Date.now(),
        });
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const handleViewRunOnMap = (run: StravaRunRecord) => {
    setSelectedRunId(run.id);
    setAutoFollow(false);
    if (run.points.length > 0) {
      setFitPointsRequest({ points: run.points, nonce: Date.now() });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchSimulation = () => {
    const nextSim = !isSimulated;
    setIsSimulated(nextSim);
    setGpsErrorMsg(null);
    if (nextSim && userLocation) {
      simCenterRef.current = userLocation;
    }
    if (status === 'running') {
      startTrackingLoops(nextSim);
    }
  };

  const selectedSavedRun = useMemo(
    () => runs.find((r) => r.id === selectedRunId) ?? null,
    [runs, selectedRunId],
  );

  const displayedPoints =
    selectedSavedRun && status === 'idle' ? selectedSavedRun.points : points;

  const avgPaceSecPerKm = useMemo(() => {
    if (distanceM < 15 || elapsedMs < 2000) return 0;
    return (elapsedMs / 1000 / distanceM) * 1000;
  }, [distanceM, elapsedMs]);

  const currentSpeedKmh = currentSpeedMps * 3.6;
  const calories = estimateRunCalories(distanceM, weightKg);

  // Proyeksi & skor Garjas A real-time
  const ageGroup = useMemo(() => getAgeGroup(age), [age]);
  const targetLari61 = useMemo(
    () => lariThresholdForScore(61, gender, age),
    [gender, age],
  );
  const targetLari100 = useMemo(
    () => lariThresholdForScore(100, gender, age),
    [gender, age],
  );

  const liveGarjasProjection = useMemo(() => {
    const elapsedSec = elapsedMs / 1000;
    const directScore = distanceM > 0 ? scoreLari(distanceM, gender, age) : 0;
    if (elapsedSec < 12 || distanceM < 30) {
      return {
        projectedMeters: 0,
        projectedScore: 0,
        directScore,
      };
    }
    const projectedMeters =
      elapsedMs >= GARJAS_12_MIN_MS - 1000
        ? Math.round(distanceM)
        : Math.round((distanceM / elapsedSec) * 720);
    return {
      projectedMeters,
      projectedScore: scoreLari(projectedMeters, gender, age),
      directScore,
    };
  }, [age, distanceM, elapsedMs, gender]);

  const displayTimeClock =
    mode === 'garjas12' && status !== 'idle'
      ? formatDurationClock(Math.max(0, GARJAS_12_MIN_MS - elapsedMs))
      : formatDurationClock(elapsedMs);

  const garjasProgressPct =
    mode === 'garjas12'
      ? Math.min(100, (elapsedMs / GARJAS_12_MIN_MS) * 100)
      : Math.min(100, (distanceM / Math.max(targetLari61, 2400)) * 100);

  const openPrintCardForRun = (run: StravaRunRecord) => {
    setPrintCardConfig((prev) => ({
      ...prev,
      runnerName: prev.runnerName || runnerName,
      runnerUnit: prev.runnerUnit || runnerUnit,
      customTitle: run.title,
    }));
    setPrintTargetRun(run);
  };

  const handleOpenPrintFromCurrentSession = () => {
    const currentMs = getActiveElapsedMs();
    const currentDist = Math.round(distanceRef.current);
    const avgPace =
      currentDist > 10 ? (currentMs / 1000 / currentDist) * 1000 : 0;
    const tempRun: StravaRunRecord = {
      id: 'preview-current',
      title: runTitle.trim() || getDefaultRunTitle(mode),
      mode,
      startedAt: startedAtIsoRef.current || new Date().toISOString(),
      durationMs: currentMs,
      distanceM: currentDist,
      avgPaceSecPerKm: avgPace,
      maxSpeedKmh: Number(maxSpeedKmhRef.current.toFixed(1)),
      calories: estimateRunCalories(currentDist, weightKg),
      kudos: 0,
      points: [...pointsRef.current],
      splits: [...splitsRef.current],
      projectedGarjasScore:
        currentDist > 50 ? scoreLari(currentDist, gender, age) : undefined,
      isSimulated,
    };
    openPrintCardForRun(tempRun);
  };

  return (
    <>
    <div className="no-print space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Peta Google Maps + Live Route Polyline */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-[#0B140E]/90 border border-[#223527] rounded-2xl overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.38)]">
            {/* Map Header Toolbar */}
            <div className="px-4 py-3 border-b border-[#1D2D21] flex flex-wrap items-center justify-between gap-2.5 bg-[#08100A]/80">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    status === 'running'
                      ? 'bg-[#FC4C02] animate-pulse shadow-[0_0_8px_#FC4C02]'
                      : selectedSavedRun
                        ? 'bg-[#E6B82E]'
                        : 'bg-[#4ADE80]'
                  }`}
                />
                <div>
                  <p className="text-xs font-bold text-[#F3F6F0] leading-tight">
                    {selectedSavedRun && status === 'idle'
                      ? `Rute Tersimpan: ${selectedSavedRun.title}`
                      : status === 'running'
                        ? 'Pelacakan RABEKA RUN Langsung'
                        : 'Peta RABEKA RUN · Supiori / Lokasi GPS'}
                  </p>
                  <p className="text-[11px] text-[#8EA293] leading-tight mt-0.5">
                    {selectedSavedRun && status === 'idle'
                      ? `${selectedSavedRun.distanceM.toLocaleString('id-ID')} m · ${formatDurationClock(selectedSavedRun.durationMs)}`
                      : gpsStatusMsg}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'roadmap', label: 'Peta' },
                    { id: 'hybrid', label: 'Satelit' },
                    { id: 'terrain', label: 'Medan' },
                  ] as const
                ).map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setMapTypeId(layer.id)}
                    className={`min-h-[34px] px-2.5 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      mapTypeId === layer.id
                        ? 'bg-[#1D3423] border-[#D4AF37]/60 text-[#E6B82E]'
                        : 'bg-[#0F1A12] border-[#243728] text-[#97AA9B] hover:text-white'
                    }`}
                  >
                    {layer.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleLocateMe}
                  className="min-h-[34px] px-2.5 inline-flex items-center gap-1.5 bg-[#0F1A12] hover:bg-[#192B1E] border border-[#243728] hover:border-[#4ADE80]/50 text-[11px] font-semibold text-[#CBE0D0] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LocateFixed className="w-3.5 h-3.5 text-[#4ADE80]" />
                  <span>Pusatkan</span>
                </button>
              </div>
            </div>

            {/* Google Map Canvas */}
            <APIProvider
              apiKey={GOOGLE_MAPS_API_KEY}
              libraries={['marker']}
              language="id"
              region="ID"
            >
              <MapViewportPanel
                points={displayedPoints}
                userLocation={userLocation}
                isRunning={status === 'running'}
                isViewingSaved={Boolean(selectedSavedRun && status === 'idle')}
                mapTypeId={mapTypeId}
                autoFollow={autoFollow}
                centerRequest={centerRequest}
                fitPointsRequest={fitPointsRequest}
              />
            </APIProvider>

            {/* Footer status peta */}
            <div className="px-4 py-2.5 border-t border-[#1D2D21] bg-[#08100A]/85 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8DA091]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
                  <span>Start</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-1 rounded-full bg-[#FC4C02]" />
                  <span>Jejak Lari</span>
                </span>
                {selectedSavedRun && status === 'idle' && (
                  <button
                    type="button"
                    onClick={() => setSelectedRunId(null)}
                    className="text-[#E6B82E] hover:underline font-medium"
                  >
                    Kembali ke mode langsung
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAutoFollow((v) => !v)}
                className={`inline-flex items-center gap-1 font-medium transition-colors ${
                  autoFollow ? 'text-[#8ED49B]' : 'text-[#809284]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {autoFollow ? 'Ikuti Pelari: Aktif' : 'Ikuti Pelari: Bebas'}
                </span>
              </button>
            </div>
          </div>

          {gpsErrorMsg && (
            <div className="rounded-xl bg-[#27170C]/90 border border-[#7C441B] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#FCD34D]">{gpsErrorMsg}</p>
              {!isSimulated && (
                <button
                  type="button"
                  onClick={handleSwitchSimulation}
                  className="min-h-[36px] px-3 bg-[#E6B82E] text-[#08110A] text-xs font-bold rounded-lg whitespace-nowrap shrink-0"
                >
                  Aktifkan Simulasi 400m
                </button>
              )}
            </div>
          )}
        </div>

        {/* Kolom Kanan: Strava Telemetry HUD & Kontrol Lari */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0B140E]/90 border border-[#223527] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
            {/* Mode Switcher & Simulation Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex bg-[#070E09] border border-[#1E2E22] rounded-xl p-1">
                <button
                  type="button"
                  disabled={status !== 'idle'}
                  onClick={() => setMode('garjas12')}
                  className={`min-h-[36px] px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap disabled:opacity-60 ${
                    mode === 'garjas12'
                      ? 'bg-[#FC4C02] text-white shadow-sm'
                      : 'text-[#8FA193] hover:text-white'
                  }`}
                >
                  Lari 12 Menit Garjas
                </button>
                <button
                  type="button"
                  disabled={status !== 'idle'}
                  onClick={() => setMode('free')}
                  className={`min-h-[36px] px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap disabled:opacity-60 ${
                    mode === 'free'
                      ? 'bg-[#E6B82E] text-[#08110A] shadow-sm'
                      : 'text-[#8FA193] hover:text-white'
                  }`}
                >
                  Lari Bebas
                </button>
              </div>

              <button
                type="button"
                onClick={handleSwitchSimulation}
                className={`min-h-[36px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                  isSimulated
                    ? 'bg-[#2C210B] border-[#E6B82E]/70 text-[#F5D061]'
                    : 'bg-[#08100A] border-[#25392A] text-[#98AA9C] hover:text-white'
                }`}
                title="Uji pelacakan rute 400m di Supiori tanpa bergerak (untuk desktop)"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>
                  {isSimulated ? 'Simulasi: ON' : 'Simulasi Lintasan'}
                </span>
              </button>
            </div>

            {garjasCompletedBanner && (
              <div className="rounded-xl bg-[#102917] border border-[#2F7241] px-3.5 py-2.5 text-xs text-[#9CE3A9] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#E6B82E] shrink-0" />
                <span>
                  Waktu 12:00 Garjas A selesai! Jarak akhir{' '}
                  <strong className="font-mono-tabular text-white">
                    {Math.round(distanceM).toLocaleString('id-ID')} m
                  </strong>{' '}
                  siap disimpan &amp; dikirim ke Kalkulator.
                </span>
              </div>
            )}

            {/* KPI Utama (Style Strava Telemetry) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#070E09] border border-[#1E2E22] rounded-xl p-3.5">
                <p className="text-[11px] font-medium text-[#849888] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FC4C02]" />
                  <span>Jarak Tempuh</span>
                </p>
                <p className="font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#F3F6F0] mt-1">
                  {distanceM >= 1000
                    ? `${(distanceM / 1000).toFixed(2)}`
                    : `${Math.round(distanceM)}`}
                  <span className="text-sm font-semibold text-[#97AA9B] ml-1">
                    {distanceM >= 1000 ? 'km' : 'm'}
                  </span>
                </p>
                <p className="font-mono-tabular text-[11px] text-[#7F9383] mt-0.5">
                  {Math.round(distanceM).toLocaleString('id-ID')} meter
                </p>
              </div>

              <div className="bg-[#070E09] border border-[#1E2E22] rounded-xl p-3.5">
                <p className="text-[11px] font-medium text-[#849888] flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#E6B82E]" />
                  <span>
                    {mode === 'garjas12' && status !== 'idle'
                      ? 'Sisa Waktu 12m'
                      : 'Durasi Lari'}
                  </span>
                </p>
                <p className="font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#E6B82E] mt-1">
                  {displayTimeClock}
                </p>
                <p className="font-mono-tabular text-[11px] text-[#7F9383] mt-0.5">
                  {mode === 'garjas12'
                    ? `Berjalan ${formatDurationClock(elapsedMs)}`
                    : 'Mode Lari Bebas'}
                </p>
              </div>

              <div className="bg-[#070E09] border border-[#1E2E22] rounded-xl p-3.5">
                <p className="text-[11px] font-medium text-[#849888] flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-[#4ADE80]" />
                  <span>Pace Rata-rata</span>
                </p>
                <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F3F6F0] mt-1">
                  {formatPace(avgPaceSecPerKm)}
                  <span className="text-xs font-normal text-[#8D9F91] ml-1">
                    /km
                  </span>
                </p>
                <p className="font-mono-tabular text-[11px] text-[#7F9383] mt-0.5">
                  Kecepatan {currentSpeedKmh.toFixed(1)} km/jam
                </p>
              </div>

              <div className="bg-[#070E09] border border-[#1E2E22] rounded-xl p-3.5">
                <p className="text-[11px] font-medium text-[#849888] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#FB923C]" />
                  <span>Kalori &amp; Kec. Maks</span>
                </p>
                <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F3F6F0] mt-1">
                  {calories}
                  <span className="text-xs font-normal text-[#8D9F91] ml-1">
                    kkal
                  </span>
                </p>
                <p className="font-mono-tabular text-[11px] text-[#7F9383] mt-0.5">
                  Maks {maxSpeedKmh.toFixed(1)} km/jam
                </p>
              </div>
            </div>

            {/* Proyeksi Garjas A (12 Menit) */}
            <div className="bg-[#07100A] border border-[#223827] rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#D6E4DA]">
                  Proyeksi Skor Garjas A ({ageGroup.label})
                </span>
                <span className="font-mono-tabular text-[#E6B82E] font-bold">
                  {liveGarjasProjection.projectedMeters > 0
                    ? `${liveGarjasProjection.projectedMeters.toLocaleString('id-ID')} m · Nilai ${liveGarjasProjection.projectedScore}`
                    : `Target Lulus ≥ ${targetLari61.toLocaleString('id-ID')} m`}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#132217] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FC4C02] via-[#E6B82E] to-[#4ADE80] transition-all duration-300"
                  style={{ width: `${garjasProgressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7F9384] font-mono-tabular">
                <span>Batas Lulus (61): {targetLari61} m</span>
                <span>Maks (100): {targetLari100} m</span>
              </div>
            </div>

            {/* Input Judul Sesi saat sudah mulai / jeda */}
            {(status !== 'idle' || points.length > 0) && (
              <div>
                <label
                  htmlFor="run-session-title"
                  className="block text-[11px] font-medium text-[#92A394] mb-1"
                >
                  Judul Aktivitas Lari
                </label>
                <input
                  id="run-session-title"
                  type="text"
                  value={runTitle}
                  onChange={(e) => setRunTitle(e.target.value)}
                  placeholder={getDefaultRunTitle(mode)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#070E09] border border-[#263B2B] focus:border-[#E6B82E] focus:outline-none text-sm text-[#F3F6F0]"
                />
              </div>
            )}

            {/* Tombol Kontrol Utama (Touch >= 48px) */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {status !== 'running' ? (
                <button
                  type="button"
                  onClick={handleStartOrResume}
                  className="col-span-2 min-h-[50px] px-5 inline-flex items-center justify-center gap-2 bg-[#FC4C02] hover:bg-[#FF5E1A] active:scale-[0.99] text-white text-sm font-bold rounded-xl shadow-[0_6px_20px_rgba(252,76,2,0.32)] transition-all"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {status === 'paused'
                      ? 'Lanjutkan Lari'
                      : isSimulated
                        ? 'Mulai Simulasi RABEKA RUN'
                        : 'Mulai RABEKA RUN'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => pauseTracking(false)}
                  className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 bg-[#E6B82E] hover:bg-[#F0C643] text-[#08110A] text-sm font-bold rounded-xl transition-colors"
                >
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Jeda</span>
                </button>
              )}

              {status === 'running' && (
                <button
                  type="button"
                  onClick={handleManualSplit}
                  className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 bg-[#132217] hover:bg-[#1C3322] border border-[#2B4832] text-[#E6ECE8] text-sm font-semibold rounded-xl transition-colors"
                >
                  <Flag className="w-4 h-4 text-[#E6B82E]" />
                  <span>Catat Split</span>
                </button>
              )}

              {(status !== 'idle' || points.length > 0) && (
                <>
                  <button
                    type="button"
                    onClick={handleSaveSession}
                    className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 bg-[#1F5E34] hover:bg-[#267440] text-white text-sm font-bold rounded-xl transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Selesai &amp; Simpan</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenPrintFromCurrentSession}
                    className="min-h-[48px] px-4 inline-flex items-center justify-center gap-2 bg-[#16231A] hover:bg-[#1F3124] border border-[#2D4734] text-[#E6B82E] text-sm font-semibold rounded-xl transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak / Foto</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="col-span-2 min-h-[44px] px-4 inline-flex items-center justify-center gap-2 bg-[#101812] hover:bg-[#19241B] border border-[#26362A] text-[#B8C7BA] text-sm font-semibold rounded-xl transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Sesi</span>
                  </button>
                </>
              )}
            </div>

            {savedToast && (
              <div className="rounded-xl bg-[#12301C] border border-[#2D6E41] px-3.5 py-2.5 text-xs text-[#9CE3A9] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Aktivitas lari berhasil disimpan ke Feed Latihan.</span>
              </div>
            )}
          </div>

          {/* Live Splits Table bila sudah ada split */}
          {splits.length > 0 && (
            <div className="bg-[#0B140E]/90 border border-[#223527] rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#E6B82E]">
                  Catatan Split Langsung ({splits.length})
                </h3>
              </div>
              <div className="max-h-48 overflow-y-auto divide-y divide-[#1A291E]">
                {splits.map((sp) => (
                  <div
                    key={sp.index}
                    className="py-2 flex items-center justify-between text-xs"
                  >
                    <span className="text-[#D4E0D6] font-medium">{sp.label}</span>
                    <div className="flex items-center gap-4 font-mono-tabular text-[#9FB2A3]">
                      <span>{sp.distanceM} m</span>
                      <span>{formatDurationClock(sp.durationMs)}</span>
                      <span className="text-[#E6B82E] font-semibold">
                        {formatPace(sp.paceSecPerKm)}/km
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Activity Feed Ala Strava */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D2D21] pb-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F3F6F0]">
              Feed Aktivitas RABEKA RUN ({runs.length})
            </h2>
            <p className="text-xs text-[#8FA293]">
              Rekam jejak rute GPS perorangan · Cetak kartu dengan foto Anda
              sendiri atau kirim jarak langsung ke Garjas A.
            </p>
          </div>
          {runs.length > 0 && (
            <button
              type="button"
              onClick={() => openPrintCardForRun(selectedSavedRun ?? runs[0])}
              className="min-h-[38px] px-3.5 inline-flex items-center gap-1.5 bg-[#152419] hover:bg-[#1E3323] border border-[#2C4632] text-[#E6B82E] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Kartu &amp; Foto</span>
            </button>
          )}
        </div>

        {runs.length === 0 ? (
          <div className="bg-[#0B140E]/85 border border-[#203224] rounded-2xl p-8 text-center space-y-2">
            <Activity className="w-8 h-8 text-[#FC4C02] mx-auto" />
            <p className="text-sm font-semibold text-[#EEF2EB]">
              Belum ada aktivitas RABEKA RUN yang direkam
            </p>
            <p className="text-xs text-[#8D9F91] max-w-md mx-auto leading-relaxed">
              Tekan <strong>Mulai RABEKA RUN</strong> di lapangan, atau aktifkan{' '}
              <strong>Simulasi Lintasan</strong> untuk menguji lintasan 400m
              Supiori secara langsung.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {runs.map((run) => {
              const svg = buildSvgRoutePath(run.points, 180, 96, 10);
              const isSplitsOpen = expandedSplitsRunId === run.id;
              const isViewing = selectedRunId === run.id;
              const isApplied = appliedRunId === run.id;

              return (
                <article
                  key={run.id}
                  className={`bg-[#0B140E]/92 border rounded-2xl p-4 sm:p-5 space-y-4 transition-colors ${
                    isViewing
                      ? 'border-[#FC4C02]/80 shadow-[0_0_0_1px_rgba(252,76,2,0.3)]'
                      : 'border-[#213325]'
                  }`}
                >
                  {/* Header & Mini Route SVG */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] font-medium text-[#8D9F91]">
                        {new Date(run.startedAt).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        ·{' '}
                        <span className="text-[#E6B82E]">
                          {run.mode === 'garjas12'
                            ? 'Garjas 12 Menit'
                            : 'Lari Bebas'}
                        </span>
                        {run.isSimulated ? ' · Simulasi' : ''}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#F3F6F0] truncate">
                        {run.title}
                      </h3>
                      {run.notes && (
                        <p className="text-[11px] text-[#9AC0A2]">
                          {run.notes}
                        </p>
                      )}
                    </div>

                    {/* SVG Route Thumbnail (Zero extra API calls) */}
                    <button
                      type="button"
                      onClick={() => handleViewRunOnMap(run)}
                      className="shrink-0 w-[124px] h-[68px] rounded-xl bg-[#070E09] border border-[#223526] hover:border-[#FC4C02]/70 overflow-hidden transition-colors"
                      title="Tampilkan rute ini di Google Map"
                    >
                      <svg
                        viewBox="0 0 180 96"
                        className="w-full h-full"
                        aria-label={`Pratinjau rute ${run.title}`}
                      >
                        {svg.hasPath ? (
                          <>
                            <path
                              d={svg.d}
                              fill="none"
                              stroke="#FC4C02"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <circle
                              cx={svg.startX}
                              cy={svg.startY}
                              r="4"
                              fill="#22C55E"
                            />
                            <circle
                              cx={svg.endX}
                              cy={svg.endY}
                              r="4"
                              fill="#FFFFFF"
                              stroke="#FC4C02"
                              strokeWidth="2"
                            />
                          </>
                        ) : (
                          <text
                            x="90"
                            y="52"
                            textAnchor="middle"
                            fill="#6A7E6F"
                            fontSize="11"
                          >
                            GPS Titik Tunggal
                          </text>
                        )}
                      </svg>
                    </button>
                  </div>

                  {/* 4 Metrics Strip */}
                  <div className="grid grid-cols-4 gap-2 bg-[#070E09] border border-[#1B2A1F] rounded-xl p-3">
                    <div>
                      <p className="text-[10px] text-[#809284]">Jarak</p>
                      <p className="font-mono-tabular text-sm font-bold text-[#F3F6F0]">
                        {run.distanceM.toLocaleString('id-ID')} m
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#809284]">Waktu</p>
                      <p className="font-mono-tabular text-sm font-bold text-[#F3F6F0]">
                        {formatDurationClock(run.durationMs)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#809284]">Pace</p>
                      <p className="font-mono-tabular text-sm font-bold text-[#E6B82E]">
                        {formatPace(run.avgPaceSecPerKm)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#809284]">
                        {typeof run.projectedGarjasScore === 'number'
                          ? 'Skor A'
                          : 'Kalori'}
                      </p>
                      <p className="font-mono-tabular text-sm font-bold text-[#8ED49B]">
                        {typeof run.projectedGarjasScore === 'number'
                          ? `${run.projectedGarjasScore}`
                          : `${run.calories} kkal`}
                      </p>
                    </div>
                  </div>

                  {/* Split Drawer */}
                  {run.splits.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSplitsRunId(isSplitsOpen ? null : run.id)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A5B8AA] hover:text-white"
                      >
                        {isSplitsOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                        <span>Detail Split ({run.splits.length})</span>
                      </button>

                      {isSplitsOpen && (
                        <div className="mt-2 bg-[#070E09] border border-[#1B2A1F] rounded-xl p-2.5 divide-y divide-[#17241B]">
                          {run.splits.map((sp) => (
                            <div
                              key={sp.index}
                              className="py-1.5 flex items-center justify-between text-[11px]"
                            >
                              <span className="text-[#CBD8CD]">{sp.label}</span>
                              <span className="font-mono-tabular text-[#8FA293]">
                                {sp.distanceM} m ·{' '}
                                {formatDurationClock(sp.durationMs)} ·{' '}
                                <strong className="text-[#E6B82E]">
                                  {formatPace(sp.paceSecPerKm)}/km
                                </strong>
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleKudos(run.id)}
                      className="min-h-[38px] px-3 inline-flex items-center gap-1.5 bg-[#101C14] hover:bg-[#192B1E] border border-[#253A2A] text-xs font-semibold text-[#D6E4DA] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 text-[#FC4C02]" />
                      <span className="font-mono-tabular">
                        Kudos ({run.kudos})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleViewRunOnMap(run)}
                      className="min-h-[38px] px-3 inline-flex items-center gap-1.5 bg-[#101C14] hover:bg-[#192B1E] border border-[#253A2A] text-xs font-semibold text-[#E6B82E] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Lihat di Peta</span>
                    </button>

                    {run.points.length > 0 && (
                      <button
                        type="button"
                        onClick={() => downloadGpxFile(run)}
                        className="min-h-[38px] px-3 inline-flex items-center gap-1.5 bg-[#101C14] hover:bg-[#192B1E] border border-[#253A2A] text-xs font-semibold text-[#B9CCB9] rounded-xl transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>GPX</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openPrintCardForRun(run)}
                      className="min-h-[38px] px-3 inline-flex items-center gap-1.5 bg-[#101C14] hover:bg-[#192B1E] border border-[#253A2A] hover:border-[#D4AF37]/50 text-xs font-semibold text-[#F4E3A2] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#E6B82E]" />
                      <span>Cetak / Foto</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAppliedRunId(run.id);
                        onApplyToCalculator(run.distanceM);
                      }}
                      className="min-h-[38px] px-3 inline-flex items-center gap-1.5 bg-[#E6B82E] hover:bg-[#F0C643] text-[#08110A] text-xs font-bold rounded-xl transition-colors whitespace-nowrap ml-auto"
                    >
                      {isApplied ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Calculator className="w-3.5 h-3.5" />
                      )}
                      <span>Kirim ke Kalkulator</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (selectedRunId === run.id) setSelectedRunId(null);
                        onDeleteRun(run.id);
                      }}
                      className="min-h-[38px] w-[38px] inline-flex items-center justify-center bg-[#181111] hover:bg-[#2A1818] border border-[#3B2222] text-[#E58A8A] rounded-xl transition-colors shrink-0"
                      aria-label={`Hapus aktivitas ${run.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>

    {/* Lembar Cetak Kartu RABEKA RUN (Muncul saat window.print) */}
    {printTargetRun && (
      <div className="hidden print:block py-4">
        <PrintRunCardSheet
          run={printTargetRun}
          config={printCardConfig}
          forPrint
        />
      </div>
    )}

    {/* Modal Cetak & Unggah Foto Kartu RABEKA RUN */}
    <PrintRunCardModal
      run={printTargetRun}
      config={printCardConfig}
      onChangeConfig={setPrintCardConfig}
      onClose={() => setPrintTargetRun(null)}
    />
    </>
  );
};
