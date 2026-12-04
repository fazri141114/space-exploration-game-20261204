// Synthesised sound: no audio files, every beep and rumble is built with
// WebAudio at run time, so the game ships no network request and no asset.

export function createAudio() {
  let ctx = null;
  let thrustOsc = null;
  let thrustGain = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function blip(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c) return;
    if (c.state === 'suspended') void c.resume();
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    scan() { blip(880, 0.35, 'sine', 0.10, 1320); },
    surveyStart() { blip(520, 0.25, 'triangle', 0.12, 780); },
    surveyDone() {
      blip(523, 0.16, 'triangle', 0.14);
      setTimeout(() => blip(659, 0.16, 'triangle', 0.14), 140);
      setTimeout(() => blip(784, 0.3, 'triangle', 0.16), 280);
    },
    refuel() { blip(330, 0.4, 'sine', 0.10, 660); },
    bump() { blip(140, 0.18, 'sawtooth', 0.16, 70); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.35, 'triangle', 0.15), i * 170));
    },
    lose() { blip(220, 0.9, 'sawtooth', 0.12, 55); },
    thrust(on) {
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') void c.resume();
      if (on && !thrustOsc) {
        thrustOsc = c.createOscillator();
        thrustGain = c.createGain();
        thrustOsc.type = 'sawtooth';
        thrustOsc.frequency.value = 52;
        thrustGain.gain.value = 0.0;
        thrustGain.gain.linearRampToValueAtTime(0.045, c.currentTime + 0.12);
        thrustOsc.connect(thrustGain).connect(c.destination);
        thrustOsc.start();
      } else if (!on && thrustOsc) {
        const osc = thrustOsc;
        const gain = thrustGain;
        thrustOsc = null;
        thrustGain = null;
        gain.gain.linearRampToValueAtTime(0.0, c.currentTime + 0.1);
        setTimeout(() => { try { osc.stop(); } catch { /* already stopped */ } }, 150);
      }
    },
  };
}
