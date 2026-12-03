import { clampAge } from '../data/garjasScoring';
import {
  GarjasHistoryRecord,
  GarjasInput,
  PosturInput,
  StravaRunRecord,
} from '../types/garjas';

const HISTORY_KEY = 'garjas_tniad_history_v1';
const DRAFT_KEY = 'garjas_tniad_draft_v1';
const POSTUR_DRAFT_KEY = 'garjas_tniad_postur_v1';
const RUN_HISTORY_KEY = 'garjas_strava_runs_v1';

export const DEFAULT_INPUT: GarjasInput = {
  nama: '',
  pangkat: '',
  nrp: '',
  satuanKompi: '',
  gender: 'pria',
  age: 23,
  lariMeter: '',
  pullUpReps: '',
  sitUpReps: '',
  pushUpReps: '',
  shuttleDetik: '',
  useRenang: false,
  renangDetik: '',
  catatan: '',
};

export const DEFAULT_POSTUR_INPUT: PosturInput = {
  tinggiCm: 170,
  beratKg: 65,
  lingkarPerutCm: '',
};

export function loadHistory(): GarjasHistoryRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: GarjasHistoryRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadDraftInput(): GarjasInput {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return DEFAULT_INPUT;
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_INPUT, ...parsed };
    return { ...merged, age: clampAge(merged.age) };
  } catch {
    return DEFAULT_INPUT;
  }
}

export function saveDraftInput(input: GarjasInput): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(input));
  } catch {
    // Ignore storage errors
  }
}

export function loadPosturInput(): PosturInput {
  try {
    const raw = localStorage.getItem(POSTUR_DRAFT_KEY);
    if (!raw) return DEFAULT_POSTUR_INPUT;
    const parsed = JSON.parse(raw);
    const tinggi = Number(parsed?.tinggiCm);
    const berat = Number(parsed?.beratKg);
    return {
      tinggiCm: Number.isFinite(tinggi)
        ? Math.min(210, Math.max(140, Math.round(tinggi)))
        : DEFAULT_POSTUR_INPUT.tinggiCm,
      beratKg: Number.isFinite(berat)
        ? Math.min(150, Math.max(35, Math.round(berat * 10) / 10))
        : DEFAULT_POSTUR_INPUT.beratKg,
      lingkarPerutCm:
        typeof parsed?.lingkarPerutCm === 'string'
          ? parsed.lingkarPerutCm
          : '',
    };
  } catch {
    return DEFAULT_POSTUR_INPUT;
  }
}

export function savePosturInput(input: PosturInput): void {
  try {
    localStorage.setItem(POSTUR_DRAFT_KEY, JSON.stringify(input));
  } catch {
    // Ignore storage errors
  }
}

export function loadRunHistory(): StravaRunRecord[] {
  try {
    const raw = localStorage.getItem(RUN_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRunHistory(records: StravaRunRecord[]): void {
  try {
    localStorage.setItem(RUN_HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}
