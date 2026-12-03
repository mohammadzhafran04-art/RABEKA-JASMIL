let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playToneCue(
  type: 'start' | 'tick' | 'halfway' | 'finish' | 'tap',
  muted: boolean,
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playBeep = (
    freq: number,
    startTime: number,
    duration: number,
    gainPeak = 0.16,
    oscType: OscillatorType = 'sine',
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = oscType;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  };

  if (type === 'tap') {
    playBeep(660, now, 0.05, 0.08, 'triangle');
  } else if (type === 'tick') {
    playBeep(880, now, 0.08, 0.12, 'sine');
  } else if (type === 'halfway') {
    playBeep(740, now, 0.12, 0.14, 'triangle');
    playBeep(987, now + 0.14, 0.15, 0.14, 'triangle');
  } else if (type === 'start') {
    // Peluit start pendek tegas
    playBeep(1180, now, 0.28, 0.18, 'triangle');
  } else if (type === 'finish') {
    // Peluit akhir panjang 2 nada
    playBeep(1240, now, 0.25, 0.2, 'sawtooth');
    playBeep(1240, now + 0.3, 0.45, 0.2, 'sawtooth');
  }
}
