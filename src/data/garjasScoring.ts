import {
  AgeGroupInfo,
  GarjasEvaluation,
  GarjasInput,
  Gender,
  ItemScoreDetail,
} from '../types/garjas';
import { JASTNI_TABLES, ScoreTuple } from './jastniTables';

export const MIN_AGE = 18;
export const MAX_AGE = 47;

// Pengelompokan Golongan I - VI sesuai permintaan pengguna (18-47 tahun)
export const GOLONGAN_BUJUK: Array<{
  golongan: number;
  roman: string;
  label: string;
  minAge: number;
  maxAge: number;
  defaultAge: number;
  tableKey: string;
}> = [
  {
    golongan: 1,
    roman: 'I',
    label: 'Golongan I',
    minAge: 18,
    maxAge: 25,
    defaultAge: 22,
    tableKey: '22-25',
  },
  {
    golongan: 2,
    roman: 'II',
    label: 'Golongan II',
    minAge: 26,
    maxAge: 30,
    defaultAge: 28,
    tableKey: '26-29',
  },
  {
    golongan: 3,
    roman: 'III',
    label: 'Golongan III',
    minAge: 31,
    maxAge: 35,
    defaultAge: 33,
    tableKey: '30-33',
  },
  {
    golongan: 4,
    roman: 'IV',
    label: 'Golongan IV',
    minAge: 36,
    maxAge: 40,
    defaultAge: 38,
    tableKey: '38-41',
  },
  {
    golongan: 5,
    roman: 'V',
    label: 'Golongan V',
    minAge: 41,
    maxAge: 43,
    defaultAge: 42,
    tableKey: '42-45',
  },
  {
    golongan: 6,
    roman: 'VI',
    label: 'Golongan VI',
    minAge: 44,
    maxAge: 47,
    defaultAge: 46,
    tableKey: '46-49',
  },
];

// Sub-rentang tabel konversi Disjasad untuk presisi usia 18-47
const SUB_BRACKETS: Array<{ min: number; max: number; key: string }> = [
  { min: 18, max: 21, key: '18-21' },
  { min: 22, max: 25, key: '22-25' },
  { min: 26, max: 29, key: '26-29' },
  { min: 30, max: 33, key: '30-33' },
  { min: 34, max: 37, key: '34-37' },
  { min: 38, max: 41, key: '38-41' },
  { min: 42, max: 45, key: '42-45' },
  { min: 46, max: 47, key: '46-49' },
];

export function clampAge(age: number): number {
  return Math.max(MIN_AGE, Math.min(MAX_AGE, Math.round(age || MIN_AGE)));
}

export function getSubBracketKey(age: number): string {
  const clamped = clampAge(age);
  const found = SUB_BRACKETS.find((b) => clamped >= b.min && clamped <= b.max);
  return found?.key ?? '18-21';
}

export function getAgeGroup(age: number): AgeGroupInfo {
  const clamped = clampAge(age);
  const found =
    GOLONGAN_BUJUK.find((g) => clamped >= g.minAge && clamped <= g.maxAge) ??
    GOLONGAN_BUJUK[0];
  return {
    golongan: found.golongan,
    roman: found.roman,
    label: found.label,
    minAge: found.minAge,
    maxAge: found.maxAge,
    subBracket: getSubBracketKey(clamped),
  };
}

function getTableByKey(
  item: 'lari' | 'lengan' | 'situp' | 'pushup' | 'shuttle',
  gender: Gender,
  tableKey: string,
): ScoreTuple[] {
  const key = `${item}_${gender}_${tableKey}`;
  return JASTNI_TABLES[key] ?? [];
}

function getTableByAge(
  item: 'lari' | 'lengan' | 'situp' | 'pushup' | 'shuttle',
  gender: Gender,
  age: number,
): ScoreTuple[] {
  return getTableByKey(item, gender, getSubBracketKey(age));
}

function lookupHigherBetter(table: ScoreTuple[], value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  for (const [threshold, score] of table) {
    if (value >= threshold) return score;
  }
  return 0;
}

function lookupLowerBetter(table: ScoreTuple[], value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  for (const [threshold, score] of table) {
    if (value <= threshold) return score;
  }
  return 0;
}

function thresholdHigherBetter(table: ScoreTuple[], minScore: number): number {
  let result = table[0]?.[0] ?? 0;
  for (const [threshold, score] of table) {
    if (score >= minScore) {
      result = threshold;
    } else {
      break;
    }
  }
  return result;
}

function thresholdLowerBetter(table: ScoreTuple[], minScore: number): number {
  let result = table[0]?.[0] ?? 0;
  for (const [threshold, score] of table) {
    if (score >= minScore) {
      result = threshold;
    } else {
      break;
    }
  }
  return result;
}

// Tabel Renang 50m (49 detik = 100 s.d. 108 detik = 41, >108 detik = 40)
const RENANG_50_TABLE: ScoreTuple[] = Array.from({ length: 60 }, (_, idx) => [
  49 + idx,
  100 - idx,
]);

export function scoreLari(
  meters: number,
  gender: Gender,
  age: number,
): number {
  if (!Number.isFinite(meters) || meters <= 0) return 0;
  return lookupHigherBetter(getTableByAge('lari', gender, age), meters);
}

export function lariThresholdForScore(
  targetScore: number,
  gender: Gender,
  age: number,
): number {
  return thresholdHigherBetter(getTableByAge('lari', gender, age), targetScore);
}

export function scorePullUp(
  reps: number,
  gender: Gender,
  age: number,
): number {
  if (!Number.isFinite(reps) || reps <= 0) return 0;
  return lookupHigherBetter(getTableByAge('lengan', gender, age), reps);
}

export function pullUpThresholdForScore(
  targetScore: number,
  gender: Gender,
  age: number,
): number {
  return thresholdHigherBetter(
    getTableByAge('lengan', gender, age),
    targetScore,
  );
}

export function scoreSitUp(
  reps: number,
  gender: Gender,
  age: number,
): number {
  if (!Number.isFinite(reps) || reps <= 0) return 0;
  return lookupHigherBetter(getTableByAge('situp', gender, age), reps);
}

export function sitUpThresholdForScore(
  targetScore: number,
  gender: Gender,
  age: number,
): number {
  return thresholdHigherBetter(
    getTableByAge('situp', gender, age),
    targetScore,
  );
}

export function scorePushUp(
  reps: number,
  gender: Gender,
  age: number,
): number {
  if (!Number.isFinite(reps) || reps <= 0) return 0;
  return lookupHigherBetter(getTableByAge('pushup', gender, age), reps);
}

export function pushUpThresholdForScore(
  targetScore: number,
  gender: Gender,
  age: number,
): number {
  return thresholdHigherBetter(
    getTableByAge('pushup', gender, age),
    targetScore,
  );
}

export function scoreShuttle(
  seconds: number,
  gender: Gender,
  age: number,
): number {
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  return lookupLowerBetter(getTableByAge('shuttle', gender, age), seconds);
}

export function shuttleThresholdForScore(
  targetScore: number,
  gender: Gender,
  age: number,
): number {
  return thresholdLowerBetter(
    getTableByAge('shuttle', gender, age),
    targetScore,
  );
}

export function scoreRenang(
  seconds: number,
  _gender?: Gender,
  _age?: number,
): number {
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  return Math.max(40, lookupLowerBetter(RENANG_50_TABLE, seconds));
}

export function renangThresholdForScore(
  targetScore: number,
  _gender?: Gender,
  _age?: number,
): number {
  return thresholdLowerBetter(RENANG_50_TABLE, targetScore);
}

export function formatSecondsToMMSS(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '00:00';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.round(totalSeconds % 60);
  const adjustedMins = secs === 60 ? mins + 1 : mins;
  const adjustedSecs = secs === 60 ? 0 : secs;
  return `${String(adjustedMins).padStart(2, '0')}:${String(adjustedSecs).padStart(2, '0')}`;
}

export function parseTimeOrSeconds(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return NaN;
  if (trimmed.includes(':')) {
    const parts = trimmed.split(':');
    if (parts.length !== 2) return NaN;
    const m = Number(parts[0]);
    const s = Number(parts[1].replace(',', '.'));
    if (!Number.isFinite(m) || !Number.isFinite(s) || m < 0 || s < 0 || s >= 60) {
      return NaN;
    }
    return m * 60 + s;
  }
  return Number(trimmed.replace(',', '.'));
}

export function getPredikat(score: number): {
  code: 'BS' | 'B' | 'C' | 'K' | 'KS';
  label: string;
} {
  if (score >= 81) return { code: 'BS', label: 'Baik Sekali' };
  if (score >= 61) return { code: 'B', label: 'Baik' };
  if (score >= 41) return { code: 'C', label: 'Cukup' };
  if (score >= 21) return { code: 'K', label: 'Kurang' };
  return { code: 'KS', label: 'Kurang Sekali' };
}

export function evaluateGarjas(input: GarjasInput): GarjasEvaluation {
  const age = clampAge(input.age);
  const ageGroup = getAgeGroup(age);
  const gender = input.gender;

  const lariVal = Number(input.lariMeter.replace(',', '.'));
  const pullVal = Number(input.pullUpReps.replace(',', '.'));
  const sitVal = Number(input.sitUpReps.replace(',', '.'));
  const pushVal = Number(input.pushUpReps.replace(',', '.'));
  const shuttleVal = Number(input.shuttleDetik.replace(',', '.'));
  const renangVal = input.useRenang ? parseTimeOrSeconds(input.renangDetik) : NaN;

  const hasLari =
    input.lariMeter.trim() !== '' && Number.isFinite(lariVal) && lariVal > 0;
  const hasPull =
    input.pullUpReps.trim() !== '' && Number.isFinite(pullVal) && pullVal >= 0;
  const hasSit =
    input.sitUpReps.trim() !== '' && Number.isFinite(sitVal) && sitVal >= 0;
  const hasPush =
    input.pushUpReps.trim() !== '' && Number.isFinite(pushVal) && pushVal >= 0;
  const hasShuttle =
    input.shuttleDetik.trim() !== '' &&
    Number.isFinite(shuttleVal) &&
    shuttleVal > 0;
  const hasRenang =
    input.useRenang &&
    input.renangDetik.trim() !== '' &&
    Number.isFinite(renangVal) &&
    renangVal > 0;

  const nilaiA = hasLari ? scoreLari(lariVal, gender, age) : 0;
  const nilaiPullUp = hasPull ? scorePullUp(pullVal, gender, age) : 0;
  const nilaiSitUp = hasSit ? scoreSitUp(sitVal, gender, age) : 0;
  const nilaiPushUp = hasPush ? scorePushUp(pushVal, gender, age) : 0;
  const nilaiShuttle = hasShuttle ? scoreShuttle(shuttleVal, gender, age) : 0;
  const nilaiRenang = hasRenang ? scoreRenang(renangVal, gender, age) : null;

  const rataRataB = Number(
    ((nilaiPullUp + nilaiSitUp + nilaiPushUp + nilaiShuttle) / 4).toFixed(2),
  );
  const nilaiDasar = Number((nilaiA * 0.5 + rataRataB * 0.5).toFixed(2));
  const nilaiAkhir =
    nilaiRenang !== null
      ? Number((nilaiDasar * 0.85 + nilaiRenang * 0.15).toFixed(2))
      : nilaiDasar;

  const pullLabel = gender === 'pria' ? 'Pull Up' : 'Chinning';

  const higherGapHint = (
    hasVal: boolean,
    val: number,
    score: number,
    t41: number,
    t61: number,
    t100: number,
    unit: string,
  ): string | undefined => {
    if (!hasVal) return undefined;
    if (score >= 100) return `Mencapai skor maksimal 100 (${t100} ${unit})`;
    if (score < 41) {
      const need41 = Math.max(1, Math.ceil(t41 - val));
      return `Nilai Mati — tambah ${need41} ${unit} ke aman (41)`;
    }
    if (score < 61) {
      const need61 = Math.max(1, Math.ceil(t61 - val));
      return `Kurang ${need61} ${unit} lagi ke batas lulus (61)`;
    }
    const surplus = Math.round(val - t61);
    return surplus > 0
      ? `Aman (+${surplus} ${unit} di atas batas lulus 61)`
      : `Tepat di batas lulus 61`;
  };

  const lowerGapHint = (
    hasVal: boolean,
    val: number,
    score: number,
    t41: number,
    t61: number,
    t100: number,
    isTimeFormat = false,
  ): string | undefined => {
    if (!hasVal) return undefined;
    const fmt = (sec: number) =>
      isTimeFormat ? `${Math.ceil(sec)} dtk` : `${sec.toFixed(1)} dtk`;
    if (score >= 100)
      return `Mencapai skor maksimal 100 (≤ ${isTimeFormat ? formatSecondsToMMSS(t100) : `${t100.toFixed(1)} dtk`})`;
    if (score < 41) {
      const cut41 = Math.max(0.1, val - t41);
      return `Nilai Mati — percepat ${fmt(cut41)} ke aman (41)`;
    }
    if (score < 61) {
      const cut61 = Math.max(0.1, val - t61);
      return `Percepat ${fmt(cut61)} lagi ke batas lulus (61)`;
    }
    const margin = Math.max(0, t61 - val);
    return margin > 0.05
      ? `Aman (${fmt(margin)} lebih cepat dari batas 61)`
      : `Tepat di batas lulus 61`;
  };

  const lari41 = lariThresholdForScore(41, gender, age);
  const lari61 = lariThresholdForScore(61, gender, age);
  const lari100 = lariThresholdForScore(100, gender, age);

  const pull41 = pullUpThresholdForScore(41, gender, age);
  const pull61 = pullUpThresholdForScore(61, gender, age);
  const pull100 = pullUpThresholdForScore(100, gender, age);

  const sit41 = sitUpThresholdForScore(41, gender, age);
  const sit61 = sitUpThresholdForScore(61, gender, age);
  const sit100 = sitUpThresholdForScore(100, gender, age);

  const push41 = pushUpThresholdForScore(41, gender, age);
  const push61 = pushUpThresholdForScore(61, gender, age);
  const push100 = pushUpThresholdForScore(100, gender, age);

  const shuttle41 = shuttleThresholdForScore(41, gender, age);
  const shuttle61 = shuttleThresholdForScore(61, gender, age);
  const shuttle100 = shuttleThresholdForScore(100, gender, age);

  const renang41 = renangThresholdForScore(41, gender, age);
  const renang61 = renangThresholdForScore(61, gender, age);
  const renang100 = renangThresholdForScore(100, gender, age);

  const items: ItemScoreDetail[] = [
    {
      key: 'lari',
      label: 'Lari 12 Menit',
      rawDisplay: hasLari ? `${lariVal} m` : '—',
      score: nilaiA,
      isNilaiMati: hasLari ? nilaiA < 41 : false,
      target41: `${lari41} m`,
      target61: `${lari61} m`,
      target100: `${lari100} m`,
      gapHint: higherGapHint(
        hasLari,
        lariVal,
        nilaiA,
        lari41,
        lari61,
        lari100,
        'm',
      ),
    },
    {
      key: 'pullUp',
      label: pullLabel,
      rawDisplay: hasPull ? `${pullVal} rep` : '—',
      score: nilaiPullUp,
      isNilaiMati: hasPull ? nilaiPullUp < 41 : false,
      target41: `${pull41} rep`,
      target61: `${pull61} rep`,
      target100: `${pull100} rep`,
      gapHint: higherGapHint(
        hasPull,
        pullVal,
        nilaiPullUp,
        pull41,
        pull61,
        pull100,
        'rep',
      ),
    },
    {
      key: 'sitUp',
      label: 'Sit Up',
      rawDisplay: hasSit ? `${sitVal} rep` : '—',
      score: nilaiSitUp,
      isNilaiMati: hasSit ? nilaiSitUp < 41 : false,
      target41: `${sit41} rep`,
      target61: `${sit61} rep`,
      target100: `${sit100} rep`,
      gapHint: higherGapHint(
        hasSit,
        sitVal,
        nilaiSitUp,
        sit41,
        sit61,
        sit100,
        'rep',
      ),
    },
    {
      key: 'pushUp',
      label: 'Push Up',
      rawDisplay: hasPush ? `${pushVal} rep` : '—',
      score: nilaiPushUp,
      isNilaiMati: hasPush ? nilaiPushUp < 41 : false,
      target41: `${push41} rep`,
      target61: `${push61} rep`,
      target100: `${push100} rep`,
      gapHint: higherGapHint(
        hasPush,
        pushVal,
        nilaiPushUp,
        push41,
        push61,
        push100,
        'rep',
      ),
    },
    {
      key: 'shuttle',
      label: 'Shuttle Run',
      rawDisplay: hasShuttle ? `${shuttleVal.toFixed(1)} dtk` : '—',
      score: nilaiShuttle,
      isNilaiMati: hasShuttle ? nilaiShuttle < 41 : false,
      target41: `${shuttle41.toFixed(1)} dtk`,
      target61: `${shuttle61.toFixed(1)} dtk`,
      target100: `${shuttle100.toFixed(1)} dtk`,
      gapHint: lowerGapHint(
        hasShuttle,
        shuttleVal,
        nilaiShuttle,
        shuttle41,
        shuttle61,
        shuttle100,
        false,
      ),
    },
  ];

  if (input.useRenang) {
    items.push({
      key: 'renang',
      label: 'Renang 50m',
      rawDisplay: hasRenang ? formatSecondsToMMSS(renangVal) : '—',
      score: nilaiRenang ?? 0,
      isNilaiMati: hasRenang ? (nilaiRenang ?? 0) < 41 : false,
      target41: formatSecondsToMMSS(renang41),
      target61: formatSecondsToMMSS(renang61),
      target100: formatSecondsToMMSS(renang100),
      gapHint: lowerGapHint(
        hasRenang,
        renangVal,
        nilaiRenang ?? 0,
        renang41,
        renang61,
        renang100,
        true,
      ),
    });
  }

  const isComplete =
    hasLari &&
    hasPull &&
    hasSit &&
    hasPush &&
    hasShuttle &&
    (!input.useRenang || hasRenang);

  const nilaiMatiItems = items
    .filter((item) => item.isNilaiMati)
    .map((item) => `${item.label} (${item.score})`);

  const hasNilaiMati = nilaiMatiItems.length > 0;
  const isLulus = isComplete && nilaiAkhir >= 61 && !hasNilaiMati;

  return {
    ageGroup,
    nilaiA,
    nilaiPullUp,
    nilaiSitUp,
    nilaiPushUp,
    nilaiShuttle,
    rataRataB,
    nilaiDasar,
    useRenang: hasRenang,
    nilaiRenang,
    nilaiAkhir,
    predikat: getPredikat(nilaiAkhir),
    nilaiMatiItems,
    hasNilaiMati,
    isLulus,
    items,
    isComplete,
  };
}

export interface NormaRow {
  golonganNum: number;
  golongan: string;
  usia: string;
  lari100: number;
  lari61: number;
  lari41: number;
  pull100: number;
  pull61: number;
  pull41: number;
  sit100: number;
  sit61: number;
  sit41: number;
  push100: number;
  push61: number;
  push41: number;
  shuttle100: number;
  shuttle61: number;
  shuttle41: number;
  renang100: string;
  renang61: string;
  renang41: string;
}

export function getNormaTable(gender: Gender): NormaRow[] {
  return GOLONGAN_BUJUK.map((g) => ({
    golonganNum: g.golongan,
    golongan: `Gol ${g.roman}`,
    usia: `${g.minAge}–${g.maxAge}`,
    lari100: thresholdHigherBetter(getTableByKey('lari', gender, g.tableKey), 100),
    lari61: thresholdHigherBetter(getTableByKey('lari', gender, g.tableKey), 61),
    lari41: thresholdHigherBetter(getTableByKey('lari', gender, g.tableKey), 41),
    pull100: thresholdHigherBetter(getTableByKey('lengan', gender, g.tableKey), 100),
    pull61: thresholdHigherBetter(getTableByKey('lengan', gender, g.tableKey), 61),
    pull41: thresholdHigherBetter(getTableByKey('lengan', gender, g.tableKey), 41),
    sit100: thresholdHigherBetter(getTableByKey('situp', gender, g.tableKey), 100),
    sit61: thresholdHigherBetter(getTableByKey('situp', gender, g.tableKey), 61),
    sit41: thresholdHigherBetter(getTableByKey('situp', gender, g.tableKey), 41),
    push100: thresholdHigherBetter(getTableByKey('pushup', gender, g.tableKey), 100),
    push61: thresholdHigherBetter(getTableByKey('pushup', gender, g.tableKey), 61),
    push41: thresholdHigherBetter(getTableByKey('pushup', gender, g.tableKey), 41),
    shuttle100: thresholdLowerBetter(getTableByKey('shuttle', gender, g.tableKey), 100),
    shuttle61: thresholdLowerBetter(getTableByKey('shuttle', gender, g.tableKey), 61),
    shuttle41: thresholdLowerBetter(getTableByKey('shuttle', gender, g.tableKey), 41),
    renang100: formatSecondsToMMSS(renangThresholdForScore(100)),
    renang61: formatSecondsToMMSS(renangThresholdForScore(61)),
    renang41: formatSecondsToMMSS(renangThresholdForScore(41)),
  }));
}
