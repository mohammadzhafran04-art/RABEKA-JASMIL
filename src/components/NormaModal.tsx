import React, { useState } from 'react';
import { X } from 'lucide-react';
import { getNormaTable, GOLONGAN_BUJUK } from '../data/garjasScoring';
import { Gender } from '../types/garjas';

interface NormaModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGender: Gender;
  activeGolongan: number;
}

export const NormaModal: React.FC<NormaModalProps> = ({
  isOpen,
  onClose,
  initialGender,
  activeGolongan,
}) => {
  const [gender, setGender] = useState<Gender>(initialGender);

  if (!isOpen) return null;

  const rows = getNormaTable(gender);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-sm p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="norma-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[88vh] flex flex-col bg-[#101711] border border-[#273629] rounded-t-3xl md:rounded-2xl overflow-hidden shadow-2xl">
        <div className="md:hidden w-10 h-1.5 bg-white/20 rounded-full mx-auto mt-3 mb-1 shrink-0" />

        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#1E2B20] shrink-0">
          <div>
            <h2
              id="norma-modal-title"
              className="font-display text-xl md:text-2xl font-bold tracking-wide text-[#F3F6F0]"
            >
              Tabel Norma Garjas TNI AD (Golongan I–VI)
            </h2>
            <p className="text-xs text-[#8E9F91] mt-0.5">
              Format tiap sel:{' '}
              <span className="text-[#E2C15A] font-semibold">100 (Maks)</span> /{' '}
              <span className="text-[#98BE58] font-semibold">61 (Lulus)</span> /{' '}
              <span className="text-[#E88468] font-semibold">
                41 (Batas Nilai Mati)
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tabel norma"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8E9F91] hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-[#070B08] border-b border-[#1E2B20] shrink-0">
          <div className="inline-flex items-center p-1 bg-[#101711] rounded-xl border border-[#273629]">
            <button
              type="button"
              onClick={() => setGender('pria')}
              className={`min-h-[36px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                gender === 'pria'
                  ? 'bg-[#567A2C] text-white shadow-sm'
                  : 'text-[#8E9F91] hover:text-white'
              }`}
            >
              Pria (TNI AD)
            </button>
            <button
              type="button"
              onClick={() => setGender('wanita')}
              className={`min-h-[36px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                gender === 'wanita'
                  ? 'bg-[#567A2C] text-white shadow-sm'
                  : 'text-[#8E9F91] hover:text-white'
              }`}
            >
              Wanita (Kowad)
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#8E9F91]">
            {GOLONGAN_BUJUK.map((g) => (
              <span key={g.golongan}>
                <strong className="text-[#E2C15A]">Gol {g.roman}:</strong>{' '}
                {g.minAge}–{g.maxAge}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-auto flex-1 p-4 md:p-5">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-[#1D2821] text-[11px] font-semibold text-[#8D9C92]">
                <th className="py-2.5 pr-3">Golongan</th>
                <th className="py-2.5 px-3">Usia (Thn)</th>
                <th className="py-2.5 px-3">Lari 12m (m)</th>
                <th className="py-2.5 px-3">
                  {gender === 'pria' ? 'Pull Up' : 'Chinning'}
                </th>
                <th className="py-2.5 px-3">Sit Up</th>
                <th className="py-2.5 px-3">Push Up</th>
                <th className="py-2.5 px-3">Shuttle (dtk)</th>
                <th className="py-2.5 pl-3">Renang 50m</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A241E] text-xs font-mono-tabular">
              {rows.map((r) => {
                const isActive = r.golonganNum === activeGolongan;
                return (
                  <tr
                    key={r.golonganNum}
                    className={
                      isActive
                        ? 'bg-[#6F8F3D]/14 text-[#F3F6F4]'
                        : 'text-[#C5D0C8] hover:bg-white/[0.02]'
                    }
                  >
                    <td className="py-3.5 pr-3 font-sans font-bold text-[#A8C66C] whitespace-nowrap">
                      {r.golongan}
                      {isActive ? ' (Aktif)' : ''}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">{r.usia}</td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-[#A8C66C]">{r.lari100}</span> /{' '}
                      <span>{r.lari61}</span> /{' '}
                      <span className="text-[#E88468]">{r.lari41}</span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-[#A8C66C]">{r.pull100}</span> /{' '}
                      <span>{r.pull61}</span> /{' '}
                      <span className="text-[#E88468]">{r.pull41}</span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-[#A8C66C]">{r.sit100}</span> /{' '}
                      <span>{r.sit61}</span> /{' '}
                      <span className="text-[#E88468]">{r.sit41}</span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-[#A8C66C]">{r.push100}</span> /{' '}
                      <span>{r.push61}</span> /{' '}
                      <span className="text-[#E88468]">{r.push41}</span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-[#A8C66C]">
                        {r.shuttle100.toFixed(1)}
                      </span>{' '}
                      / <span>{r.shuttle61.toFixed(1)}</span> /{' '}
                      <span className="text-[#E88468]">
                        {r.shuttle41.toFixed(1)}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 whitespace-nowrap">
                      <span className="text-[#A8C66C]">{r.renang100}</span> /{' '}
                      <span>{r.renang61}</span> /{' '}
                      <span className="text-[#E88468]">{r.renang41}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
