/**
 * Sponsalia Ivory — Ambient Audio Controller
 * Supports an optional local track (`SPONSALIA_CONFIG.audio.src`) and includes
 * a gentle, royalty-free Web Audio API romantic ambient piano/pad fallback.
 */
window.SponsaliaAudio = (function () {
  'use strict';

  let audioEl = null;
  let audioCtx = null;
  let masterGain = null;
  let loopTimer = null;
  let isPlaying = false;
  let chordIdx = 0;

  // Warm Cmaj9 -> Am9 -> Fmaj9 -> G6 progression (Hz)
  const CHORDS = [
    { pad: [130.81, 196.0, 246.94, 293.66], notes: [523.25, 659.25, 783.99, 587.33] },
    { pad: [110.0, 164.81, 220.0, 246.94], notes: [493.88, 659.25, 783.99, 523.25] },
    { pad: [174.61, 220.0, 261.63, 329.63], notes: [523.25, 659.25, 880.0, 659.25] },
    { pad: [196.0, 246.94, 293.66, 329.63], notes: [587.33, 783.99, 659.25, 493.88] }
  ];

  function getButtons() {
    return Array.from(document.querySelectorAll('[data-audio-toggle]'));
  }

  function syncUI() {
    getButtons().forEach((btn) => {
      btn.classList.toggle('is-playing', isPlaying);
      btn.setAttribute('aria-pressed', String(isPlaying));
      btn.setAttribute('aria-label', isPlaying ? 'Пауза музыки' : 'Включить музыку');
    });
  }

  function ensureSynth() {
    if (audioCtx) return audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, audioCtx.currentTime);

    filter.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    masterGain._bus = filter;
    return audioCtx;
  }

  function scheduleBar() {
    if (!isPlaying || !audioCtx || !masterGain) return;
    const bus = masterGain._bus;
    const now = audioCtx.currentTime;
    const chord = CHORDS[chordIdx % CHORDS.length];
    chordIdx += 1;

    // Soft warm pad
    chord.pad.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((i - 1.5) * 3, now);

      const peak = 0.036 / chord.pad.length;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 1.1);
      gain.gain.linearRampToValueAtTime(peak * 0.8, now + 3.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 4.5);
    });

    // Delicate bell-like arpeggio notes
    chord.notes.forEach((freq, idx) => {
      const t = now + 0.35 + idx * 0.92;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.022, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 2.2);
    });
  }

  function startSynth() {
    const ctx = ensureSynth();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    isPlaying = true;
    const vol = (window.SPONSALIA_CONFIG && window.SPONSALIA_CONFIG.audio.volume) || 0.36;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.45);

    scheduleBar();
    window.clearInterval(loopTimer);
    loopTimer = window.setInterval(scheduleBar, 4000);
    syncUI();
  }

  function stopSynth() {
    isPlaying = false;
    window.clearInterval(loopTimer);
    loopTimer = null;

    if (audioCtx && masterGain) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.25);
    }
    syncUI();
  }

  function play() {
    if (isPlaying) return;
    const cfg = (window.SPONSALIA_CONFIG && window.SPONSALIA_CONFIG.audio) || {};

    if (cfg.src) {
      if (!audioEl) {
        audioEl = new Audio(cfg.src);
        audioEl.loop = true;
        audioEl.volume = cfg.volume || 0.36;
      }
      audioEl
        .play()
        .then(() => {
          isPlaying = true;
          syncUI();
        })
        .catch(() => {
          startSynth();
        });
      return;
    }

    startSynth();
  }

  function pause() {
    if (!isPlaying) return;
    if (audioEl) {
      audioEl.pause();
      isPlaying = false;
      syncUI();
      return;
    }
    stopSynth();
  }

  function toggle() {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }

  function init() {
    getButtons().forEach((btn) => {
      btn.addEventListener('click', toggle);
    });
    syncUI();
  }

  return { init, play, pause, toggle };
})();
