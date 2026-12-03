import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[38px] md:min-h-[40px] px-3 inline-flex items-center gap-1.5 bg-[#E6B82E] hover:bg-[#F0C643] text-[#08110A] text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-[0_4px_14px_rgba(230,184,46,0.25)]"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Instal App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[38px] md:min-h-[40px] px-3 inline-flex items-center gap-1.5 bg-[#101711] hover:bg-[#18231A] border border-[#2A3B2C] text-xs font-semibold text-[#8ED49B] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Pasang HP</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-[#0B140E] border border-[#2A3E2E] p-5 shadow-2xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#F3F6F0]">
                  Pasang di iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan pasang"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#142017] text-[#A2B5A7] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#B5C6B9] leading-relaxed">
                1. Ketuk tombol <strong>Bagikan (Share)</strong> di bilah
                Safari.
                <br />
                2. Gulir ke bawah lalu pilih{' '}
                <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#E6B82E] text-[#08110A] text-xs font-bold"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#2B1D0A]/95 border border-[#D4AF37]/60 px-3 py-2 text-xs font-semibold text-[#FDE68A] shadow-lg backdrop-blur-sm">
      <WifiOff className="w-3.5 h-3.5 text-[#F59E0B]" />
      <span>Mode Offline · Data Tersimpan Lokal</span>
    </div>
  );
};
