// All sound in Turkey Run is synthesized with WebAudio: no audio files.
// A gobble, a jump boing, coin chirps, a farmer alarm, a caught sting and
// an escape fanfare, plus a quiet autumn music loop. Nothing plays until
// the player first presses a key or clicks (the browser's autoplay rule).
const NOTE = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0,
  A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
  F5: 698.46, G5: 783.99, A5: 880.0,
};

// A short, cheerful autumn tune (original, 16 steps, loops).
const MELODY = [
  'E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'C4', 'D4',
  'E4', 'G4', 'A4', 'C5', 'A4', 'G4', 'E4', 'D4',
];
const BASS = ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'G4'];

export function createAudio() {
  let context = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;

  function ensure() {
    if (context !== null) return true;
    try {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContextClass) return false;
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      musicGain = context.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  // Call from any user gesture so the context is allowed to start.
  function unlock() {
    if (!ensure()) return;
    if (context.state === 'suspended') void context.resume();
  }

  function tone(freq, at, dur, type, vol, dest) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(vol, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain);
    gain.connect(dest ?? master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  function sweep(from, to, at, dur, type, vol) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + dur);
    gain.gain.setValueAtTime(vol, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  function now() {
    return context.currentTime;
  }

  const api = {
    unlock,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master !== null) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    gobble() {
      if (!ensure() || muted) return;
      const t = now();
      // Three fast descending clucks, like a turkey.
      [0, 0.09, 0.18].forEach((offset, i) => {
        tone(520 - i * 90, t + offset, 0.09, 'square', 0.16);
        tone(260 - i * 40, t + offset, 0.09, 'sawtooth', 0.08);
      });
    },
    jump() {
      if (!ensure() || muted) return;
      sweep(240, 620, now(), 0.16, 'sine', 0.2);
    },
    dash() {
      if (!ensure() || muted) return;
      sweep(900, 300, now(), 0.14, 'triangle', 0.18);
    },
    pickup() {
      if (!ensure() || muted) return;
      const t = now();
      tone(880, t, 0.09, 'sine', 0.2);
      tone(1318, t + 0.07, 0.12, 'sine', 0.2);
    },
    feather() {
      if (!ensure() || muted) return;
      const t = now();
      [660, 880, 1108, 1318].forEach((freq, i) => tone(freq, t + i * 0.06, 0.12, 'triangle', 0.18));
    },
    thud() {
      if (!ensure() || muted) return;
      const t = now();
      tone(120, t, 0.18, 'sine', 0.35);
      sweep(200, 60, t, 0.16, 'sawtooth', 0.12);
    },
    alarm() {
      if (!ensure() || muted) return;
      const t = now();
      tone(740, t, 0.12, 'square', 0.12);
      tone(740, t + 0.16, 0.12, 'square', 0.12);
      tone(988, t + 0.32, 0.2, 'square', 0.12);
    },
    caught() {
      if (!ensure() || muted) return;
      const t = now();
      [392, 370, 349, 311].forEach((freq, i) => tone(freq, t + i * 0.16, 0.22, 'sawtooth', 0.16));
      sweep(300, 70, t + 0.6, 0.4, 'sawtooth', 0.14);
    },
    fanfare() {
      if (!ensure() || muted) return;
      const t = now();
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, t + i * 0.12, 0.3, 'triangle', 0.2));
      tone(1318, t + 0.5, 0.5, 'triangle', 0.2);
    },
    startMusic() {
      if (!ensure() || musicTimer !== null) return;
      musicTimer = window.setInterval(() => {
        if (muted || context.state !== 'running') return;
        const t = now() + 0.02;
        const melodyNote = MELODY[step % MELODY.length];
        const bassNote = BASS[Math.floor(step / 2) % BASS.length];
        tone(NOTE[melodyNote], t, 0.24, 'triangle', 0.5, musicGain);
        if (step % 2 === 0) tone(NOTE[bassNote] / 2, t, 0.4, 'sine', 0.6, musicGain);
        step++;
      }, 250);
    },
    stopMusic() {
      if (musicTimer !== null) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
  return api;
}
