export type Gender = 'pria' | 'wanita';

export type AppPage =
  | 'home'
  | 'kalkulator'
  | 'lari'
  | 'postur'
  | 'timer'
  | 'riwayat';

export interface PosturInput {
  tinggiCm: number;
  beratKg: number;
  lingkarPerutCm: string;
}

export type RunMode = 'garjas12' | 'free';

export interface RunTrackPoint {
  lat: number;
  lng: number;
  timestamp: number;
  speedMps?: number;
  accuracy?: number;
}

export interface RunSplit {
  index: number;
  distanceM: number;
  durationMs: number;
  paceSecPerKm: number;
  label: string;
}

export interface StravaRunRecord {
  id: string;
  title: string;
  mode: RunMode;
  startedAt: string;
  durationMs: number;
  distanceM: number;
  avgPaceSecPerKm: number;
  maxSpeedKmh: number;
  calories: number;
  kudos: number;
  points: RunTrackPoint[];
  splits: RunSplit[];
  projectedGarjasScore?: number;
  isSimulated?: boolean;
  notes?: string;
}

export interface AgeGroupInfo {
  golongan: number;
  roman: string;
  label: string;
  minAge: number;
  maxAge: number;
  subBracket: string;
}

export interface GarjasInput {
  nama: string;
  pangkat: string;
  nrp: string;
  satuanKompi: string;
  gender: Gender;
  age: number;
  lariMeter: string;
  pullUpReps: string;
  sitUpReps: string;
  pushUpReps: string;
  shuttleDetik: string;
  useRenang: boolean;
  renangDetik: string;
  catatan: string;
}

export interface ItemScoreDetail {
  key: 'lari' | 'pullUp' | 'sitUp' | 'pushUp' | 'shuttle' | 'renang';
  label: string;
  rawDisplay: string;
  score: number;
  isNilaiMati: boolean;
  target41?: string;
  target61: string;
  target100: string;
  gapHint?: string;
}

export interface GarjasEvaluation {
  ageGroup: AgeGroupInfo;
  nilaiA: number;
  nilaiPullUp: number;
  nilaiSitUp: number;
  nilaiPushUp: number;
  nilaiShuttle: number;
  rataRataB: number;
  nilaiDasar: number;
  useRenang: boolean;
  nilaiRenang: number | null;
  nilaiAkhir: number;
  predikat: {
    code: 'BS' | 'B' | 'C' | 'K' | 'KS';
    label: string;
  };
  nilaiMatiItems: string[];
  hasNilaiMati: boolean;
  isLulus: boolean;
  items: ItemScoreDetail[];
  isComplete: boolean;
}

export interface GarjasHistoryRecord {
  id: string;
  timestamp: string;
  input: GarjasInput;
  evaluation: GarjasEvaluation;
}
