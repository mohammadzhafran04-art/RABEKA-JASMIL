import { Gender, PosturInput } from '../types/garjas';

export type PosturCategoryCode =
  | 'KURUS'
  | 'IDEAL'
  | 'LEBIH'
  | 'OBESITAS_1'
  | 'OBESITAS_2';

export interface PosturEvaluation {
  tinggiCm: number;
  beratKg: number;
  imt: number;
  categoryCode: PosturCategoryCode;
  categoryLabel: string;
  stakesLabel: string;
  readinessLabel: string;
  tone: 'emerald' | 'gold' | 'amber' | 'rose';
  bbiBrocaKg: number;
  idealMinKg: number;
  idealMaxKg: number;
  optimalMinKg: number;
  optimalMaxKg: number;
  tbMinus100Kg: number;
  deltaFromIdealMaxKg: number; // positif jika kelebihan di atas IMT 24.9
  deltaFromIdealMinKg: number; // positif jika kekurangan di bawah IMT 18.5
  deltaFromBrocaKg: number;
  meetsHeightMinRekrutmen: boolean;
  heightMinRekrutmenCm: number;
  lingkarPerutCm: number | null;
  lingkarPerutMaxCm: number;
  isLingkarPerutAman: boolean | null;
  garjasImpactAdvice: string;
  programSummary: string;
}

export interface HeightWeightRefRow {
  tinggiCm: number;
  minNormalKg: number;
  bbiBrocaKg: number;
  maxNormalKg: number;
  batasObesitasKg: number;
}

export function calculateBrocaIdealKg(tinggiCm: number, gender: Gender): number {
  const base = tinggiCm - 100;
  const factor = gender === 'pria' ? 0.1 : 0.15;
  const raw = base - base * factor;
  return Math.round(raw * 10) / 10;
}

export function evaluatePostur(
  postur: PosturInput,
  gender: Gender,
): PosturEvaluation {
  const tinggiCm = Math.min(210, Math.max(140, postur.tinggiCm));
  const beratKg = Math.min(150, Math.max(35, postur.beratKg));
  const heightM = tinggiCm / 100;
  const imt = Math.round((beratKg / (heightM * heightM)) * 10) / 10;

  const bbiBrocaKg = calculateBrocaIdealKg(tinggiCm, gender);
  const idealMinKg = Math.round(18.5 * heightM * heightM * 10) / 10;
  const idealMaxKg = Math.round(24.9 * heightM * heightM * 10) / 10;
  const optimalMinKg = Math.round(19.5 * heightM * heightM * 10) / 10;
  const optimalMaxKg = Math.round(23.5 * heightM * heightM * 10) / 10;
  const tbMinus100Kg = Math.round((tinggiCm - 100) * 10) / 10;

  const deltaFromIdealMaxKg =
    beratKg > idealMaxKg ? Math.round((beratKg - idealMaxKg) * 10) / 10 : 0;
  const deltaFromIdealMinKg =
    beratKg < idealMinKg ? Math.round((idealMinKg - beratKg) * 10) / 10 : 0;
  const deltaFromBrocaKg = Math.round((beratKg - bbiBrocaKg) * 10) / 10;

  const heightMinRekrutmenCm = gender === 'pria' ? 163 : 157;
  const meetsHeightMinRekrutmen = tinggiCm >= heightMinRekrutmenCm;

  const lingkarMax = gender === 'pria' ? 90 : 80;
  const parsedPerut = Number(postur.lingkarPerutCm.replace(',', '.'));
  const lingkarPerutCm =
    postur.lingkarPerutCm.trim() !== '' &&
    Number.isFinite(parsedPerut) &&
    parsedPerut >= 45 &&
    parsedPerut <= 160
      ? Math.round(parsedPerut * 10) / 10
      : null;
  const isLingkarPerutAman =
    lingkarPerutCm !== null ? lingkarPerutCm <= lingkarMax : null;

  let categoryCode: PosturCategoryCode;
  let categoryLabel: string;
  let stakesLabel: string;
  let readinessLabel: string;
  let tone: PosturEvaluation['tone'];
  let garjasImpactAdvice: string;
  let programSummary: string;

  if (imt < 18.5) {
    categoryCode = 'KURUS';
    categoryLabel = 'Berat Badan Kurang (Kurus)';
    stakesLabel = 'Stakes 2 · Perlu Penambahan Massa Otot';
    readinessLabel = 'Siap Dengan Catatan Nutrisi';
    tone = 'amber';
    garjasImpactAdvice =
      'Cadangan tenaga lari 12 menit berpotensi cepat menurun dan kekuatan tarikan Pull Up/Push Up perlu ditopang massa otot.';
    programSummary = `Tambah ${deltaFromIdealMinKg.toFixed(1)} kg menuju batas bawah normal (${idealMinKg.toFixed(1)} kg) lewat latihan beban dasar dan asupan protein tinggi.`;
  } else if (imt <= 24.9) {
    const isOptimalZone = imt >= 19.5 && imt <= 23.5;
    categoryCode = 'IDEAL';
    categoryLabel = isOptimalZone
      ? 'Ideal / Proporsional TNI AD'
      : 'Normal (Dalam Batas Ideal)';
    stakesLabel = 'Stakes 1 · Memenuhi Syarat Postur';
    readinessLabel = 'Siap Optimal Mengikuti Garjas';
    tone = 'emerald';
    garjasImpactAdvice = isOptimalZone
      ? 'Rasio daya-terhadap-beban tubuh berada di zona optimal untuk mempertahankan pace Lari 12 Menit, Pull Up, dan Shuttle Run.'
      : 'Berat badan masih berada di rentang aman Garjas TNI AD, pertahankan komposisi otot agar skor Garjas A dan B tetap stabil.';
    programSummary =
      'Pertahankan pola latihan kardio 3–4x/minggu, penguatan otot inti, serta hidrasi cukup sebelum pelaksanaan Garjas Periodik.';
  } else if (imt <= 26.9) {
    categoryCode = 'LEBIH';
    categoryLabel = 'Berat Badan Lebih (Overweight)';
    stakesLabel = 'Stakes 2 · Wajib Pembinaan BB';
    readinessLabel = 'Perlu Penurunan BB Sebelum Garjas';
    tone = 'gold';
    garjasImpactAdvice =
      'Kelebihan beban tubuh memberi tekanan ekstra pada sendi lutut saat lari 12 menit serta memperberat repetisi Pull Up dan Shuttle Run.';
    programSummary = `Turunkan minimal ${deltaFromIdealMaxKg.toFixed(1)} kg agar masuk batas normal (≤ ${idealMaxKg.toFixed(1)} kg) dengan target bertahap 0.5–0.8 kg per minggu.`;
  } else if (imt <= 29.9) {
    categoryCode = 'OBESITAS_1';
    categoryLabel = 'Obesitas Tingkat I';
    stakesLabel = 'Stakes 3 · Pembinaan Khusus Jasmani';
    readinessLabel = 'Prioritas Program Penurunan Berat Badan';
    tone = 'rose';
    garjasImpactAdvice =
      'Beban tubuh berlebih berisiko tinggi menurunkan kecepatan lari, menghambat Pull Up, dan meningkatkan risiko cedera engkel/lutut.';
    programSummary = `Disarankan program pembinaan postur terarah untuk menurunkan ${deltaFromIdealMaxKg.toFixed(1)} kg secara bertahap lewat lari interval ringan, renang, dan defisit kalori terukur.`;
  } else {
    categoryCode = 'OBESITAS_2';
    categoryLabel = 'Obesitas Tingkat II';
    stakesLabel = 'Stakes 4 · Evaluasi Kesehatan & Pembinaan';
    readinessLabel = 'Konsultasi Dokter Satuan & Pembinaan Intensif';
    tone = 'rose';
    garjasImpactAdvice =
      'Risiko kelelahan kardiovaskular dan cedera persendian sangat tinggi jika dipaksakan tes lari maksimal sebelum penyesuaian berat badan.';
    programSummary = `Koordinasikan dengan Staf Jasmani dan Kesehatan Satuan untuk menurunkan ${deltaFromIdealMaxKg.toFixed(1)} kg melalui latihan low-impact (renang/jalan cepat) bertahap.`;
  }

  return {
    tinggiCm,
    beratKg,
    imt,
    categoryCode,
    categoryLabel,
    stakesLabel,
    readinessLabel,
    tone,
    bbiBrocaKg,
    idealMinKg,
    idealMaxKg,
    optimalMinKg,
    optimalMaxKg,
    tbMinus100Kg,
    deltaFromIdealMaxKg,
    deltaFromIdealMinKg,
    deltaFromBrocaKg,
    meetsHeightMinRekrutmen,
    heightMinRekrutmenCm,
    lingkarPerutCm,
    lingkarPerutMaxCm: lingkarMax,
    isLingkarPerutAman,
    garjasImpactAdvice,
    programSummary,
  };
}

export function getHeightWeightRefTable(gender: Gender): HeightWeightRefRow[] {
  const heights = [155, 158, 160, 163, 165, 168, 170, 173, 175, 178, 180, 183, 185];
  return heights.map((tinggiCm) => {
    const hM = tinggiCm / 100;
    return {
      tinggiCm,
      minNormalKg: Math.round(18.5 * hM * hM * 10) / 10,
      bbiBrocaKg: calculateBrocaIdealKg(tinggiCm, gender),
      maxNormalKg: Math.round(24.9 * hM * hM * 10) / 10,
      batasObesitasKg: Math.round(27.0 * hM * hM * 10) / 10,
    };
  });
}
