let audioCtx = null;

function playTone(type) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    if (type === 'ach') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(0.09, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.36);
      });
      return;
    }
    if (type === 'fanfare') {
      // Celebratory New Year sparkle fanfare (C5 -> E5 -> G5 -> C6 -> E6 -> G6 chord shimmer)
      const notes = [
        { f: 523.25, t: 0.00, d: 0.24, v: 0.11, w: 'triangle' },
        { f: 659.25, t: 0.09, d: 0.24, v: 0.11, w: 'triangle' },
        { f: 783.99, t: 0.18, d: 0.26, v: 0.12, w: 'triangle' },
        { f: 1046.50, t: 0.28, d: 0.55, v: 0.13, w: 'triangle' },
        { f: 1318.51, t: 0.36, d: 0.55, v: 0.10, w: 'sine' },
        { f: 1567.98, t: 0.44, d: 0.65, v: 0.09, w: 'sine' }
      ];
      notes.forEach(n => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = n.w;
        o.frequency.setValueAtTime(n.f, now + n.t);
        g.gain.setValueAtTime(0.001, now + n.t);
        g.gain.linearRampToValueAtTime(n.v, now + n.t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + n.t);
        o.stop(now + n.t + n.d + 0.02);
      });
      return;
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    if (type === 'step') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now); osc.stop(now + 0.13);
    } else if (type === 'coin') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(784, now);
      osc.frequency.setValueAtTime(1046, now + 0.07);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now); osc.stop(now + 0.26);
    } else if (type === 'pet') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now); osc.stop(now + 0.17);
    }
  } catch (e) {}
}


function getAudioCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    try { audioCtx.resume(); } catch (e) {}
  }
  return audioCtx;
}

// =========================================================================
// NOTEBOOK BGM: "Golden Hour Stroll" (Lo-Fi Chillhop, 88 BPM Seamless Loop)
// Supports optional ./bgm.mp3 (if placed in repo) with zero-bug auto-fallback
// to built-in Golden Hour Stroll A0-B1-C2-B3-C4-D5 Lo-Fi Web Audio engine.
// =========================================================================
let bgmTimer = null;
let bgmStep = 0;
let bgmExternalAudio = null;
let bgmExternalFailed = false;
let bgmUsingExternal = false;

// 88 BPM => 1 eighth note = 340.9 ms. 8 steps per bar (4 beats).
// Chord cycle (4 bars = 32 steps): Fmaj7 -> Em7 -> Dm7 -> Cmaj7 (warm golden hour Lo-Fi)
const GHS_CHORDS = [
  [349.23, 440.00, 523.25, 659.25], // Fmaj7
  [329.63, 392.00, 493.88, 587.33], // Em7
  [293.66, 349.23, 440.00, 523.25], // Dm7
  [261.63, 329.63, 392.00, 493.88]  // Cmaj7
];
const GHS_BASS = [174.61, 164.81, 146.83, 130.81]; // F3, E3, D3, C3
// Acoustic guitar / warm Rhodes motif across 32 steps (4 bars)
const GHS_ARPEG = [
  440.00, 0, 523.25, 659.25, 0, 523.25, 440.00, 0,
  392.00, 0, 493.88, 587.33, 0, 493.88, 392.00, 0,
  349.23, 0, 440.00, 523.25, 0, 440.00, 349.23, 0,
  329.63, 0, 392.00, 493.88, 523.25, 493.88, 392.00, 0
];
// C2/C4 Main melody theme (gentle, non-intrusive village stroll)
const GHS_LEAD = [
  0, 0, 659.25, 783.99, 880.00, 0, 783.99, 659.25,
  587.33, 0, 493.88, 587.33, 659.25, 0, 0, 0,
  523.25, 0, 587.33, 659.25, 783.99, 0, 659.25, 587.33,
  523.25, 0, 440.00, 493.88, 523.25, 0, 0, 0
];

function playGoldenHourTick() {
  if (!state.bgmOn || bgmUsingExternal || (typeof document !== 'undefined' && document.hidden)) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 6 sections x 32 steps = 192 steps (~65s seamless cycle aligned D5 -> A0)
    // Sections: 0=A0 (intro guitar+ep), 1=B1 (+pad+bass), 2=C2 (+melody), 3=B3 (chill), 4=C4 (+melody), 5=D5 (loop align)
    const totalStep = bgmStep % 192;
    const section = Math.floor(totalStep / 32);
    const stepInCycle = totalStep % 32;
    const bar = Math.floor(stepInCycle / 8);
    const beatInBar = stepInCycle % 8;
    bgmStep++;

    const chord = GHS_CHORDS[bar];

    // 1. Warm Rhodes Electric Piano chord on beat 0 & soft syncopation on beat 5
    if (beatInBar === 0 || (beatInBar === 5 && section !== 0)) {
      const dur = beatInBar === 0 ? 1.55 : 0.75;
      const baseVol = beatInBar === 0 ? 0.058 : 0.036;
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const lpf = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.016);
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(1050, now);
        gain.gain.setValueAtTime(0.0005, now + i * 0.016);
        gain.gain.linearRampToValueAtTime(baseVol, now + i * 0.016 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.016 + dur);
        osc.connect(lpf); lpf.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.016);
        osc.stop(now + i * 0.016 + dur + 0.04);
      });
    }

    // 2. Plucked Acoustic Guitar arpeggio (warm lo-fi lowpass triangle)
    const arpNote = GHS_ARPEG[stepInCycle];
    if (arpNote > 0) {
      const osc = ctx.createOscillator();
      const lpf = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(arpNote, now);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(1280, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.42);
      osc.connect(lpf); lpf.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.45);
    }

    // 3. Round Lo-Fi Bass (B1, C2, B3, C4, D5)
    if (section >= 1 && (beatInBar === 0 || beatInBar === 4)) {
      const bFreq = beatInBar === 0 ? GHS_BASS[bar] : GHS_BASS[bar] * 1.5;
      const bOsc = ctx.createOscillator();
      const bLpf = ctx.createBiquadFilter();
      const bGain = ctx.createGain();
      bOsc.type = 'sine';
      bOsc.frequency.setValueAtTime(bFreq, now);
      bLpf.type = 'lowpass';
      bLpf.frequency.setValueAtTime(360, now);
      bGain.gain.setValueAtTime(0.0005, now);
      bGain.gain.linearRampToValueAtTime(beatInBar === 0 ? 0.15 : 0.088, now + 0.03);
      bGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.95);
      bOsc.connect(bLpf); bLpf.connect(bGain); bGain.connect(ctx.destination);
      bOsc.start(now); bOsc.stop(now + 1.0);
    }

    // 4. Soft Lo-Fi Synth Pad & Main Theme (C2 & C4)
    if (section === 2 || section === 4) {
      const leadNote = GHS_LEAD[stepInCycle];
      if (leadNote > 0) {
        const lOsc = ctx.createOscillator();
        const lLpf = ctx.createBiquadFilter();
        const lGain = ctx.createGain();
        lOsc.type = 'sine';
        lOsc.frequency.setValueAtTime(leadNote, now);
        lLpf.type = 'lowpass';
        lLpf.frequency.setValueAtTime(1450, now);
        lGain.gain.setValueAtTime(0.0005, now);
        lGain.gain.linearRampToValueAtTime(0.095, now + 0.05);
        lGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.65);
        lOsc.connect(lLpf); lLpf.connect(lGain); lGain.connect(ctx.destination);
        lOsc.start(now); lOsc.stop(now + 0.68);
      }
    }

    // 5. Ultra-soft Lo-Fi Chillhop brushed pulse (beat 0 soft kick, beat 4 soft brush)
    if (section >= 1 && section <= 4 && (beatInBar === 0 || beatInBar === 4)) {
      const pOsc = ctx.createOscillator();
      const pGain = ctx.createGain();
      pOsc.type = 'sine';
      if (beatInBar === 0) {
        pOsc.frequency.setValueAtTime(110, now);
        pOsc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
        pGain.gain.setValueAtTime(0.12, now);
        pGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.11);
      } else {
        pOsc.frequency.setValueAtTime(260, now);
        pOsc.frequency.exponentialRampToValueAtTime(120, now + 0.045);
        pGain.gain.setValueAtTime(0.048, now);
        pGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.055);
      }
      pOsc.connect(pGain); pGain.connect(ctx.destination);
      pOsc.start(now); pOsc.stop(now + 0.12);
    }
  } catch (e) {}
}

function startSynthBgmFallback() {
  bgmUsingExternal = false;
  if (bgmTimer) return;
  playGoldenHourTick();
  bgmTimer = setInterval(playGoldenHourTick, 341); // 88 BPM eighth-note pulse
}

function startBgmLoop() {
  if (!state.bgmOn) return;
  // Single-instance BGM manager: try optional ./bgm.mp3 first, silently fall back to Golden Hour Stroll synth
  if (!bgmExternalFailed && typeof Audio !== 'undefined' && typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
    try {
      if (!bgmExternalAudio) {
        bgmExternalAudio = new Audio('./bgm.mp3');
        bgmExternalAudio.loop = true;
        bgmExternalAudio.volume = 0.85;
        bgmExternalAudio.addEventListener('error', () => {
          bgmExternalFailed = true;
          bgmUsingExternal = false;
          if (state.bgmOn) startSynthBgmFallback();
        });
      }
      bgmUsingExternal = true;
      const p = bgmExternalAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          // On mobile autoplay restriction, do NOT mark bgm.mp3 as failed;
          // wait for the user's next tap so the real MP3 still plays cleanly.
          if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
            bgmUsingExternal = false;
            return;
          }
          bgmExternalFailed = true;
          bgmUsingExternal = false;
          if (state.bgmOn) startSynthBgmFallback();
        });
      }
      return;
    } catch (e) {
      bgmExternalFailed = true;
      bgmUsingExternal = false;
    }
  }
  startSynthBgmFallback();
}

function stopBgmLoop() {
  if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  if (bgmExternalAudio) {
    try { bgmExternalAudio.pause(); } catch (e) {}
  }
  bgmUsingExternal = false;
}

function syncBgmUI() {
  const iconEl = document.getElementById('bgm-icon');
  const btnEl = document.getElementById('bgm-toggle');
  if (iconEl) iconEl.textContent = state.bgmOn ? '🎵' : '🔇';
  if (btnEl) {
    btnEl.className = `w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center text-sm transition ${
      state.bgmOn ? 'bg-sageLight border-sage/60' : 'bg-white border-[#E7DAC9] hover:bg-creamDark'
    }`;
  }
  if (state.bgmOn) startBgmLoop();
  else stopBgmLoop();
}
