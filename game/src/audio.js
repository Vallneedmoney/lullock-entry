// The sound of winding down: one soft WebAudio pad (two detuned sine voices a fifth
// apart, breathing slowly through a low-pass filter) plus a single bell chime each time
// a ring settles. The master gain follows the dim level down, a little at a time, so
// the quieting is gradual and never a sudden drop. No audio files, no network.

export function createAudio() {
  let context = null;
  let master = null;
  let padOscA = null;
  let padOscB = null;
  let padFilter = null;
  let muted = false;
  let targetGain = 0.16;
  let currentGain = 0.0;

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      padFilter = context.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 640;
      padFilter.connect(master);
      padOscA = context.createOscillator();
      padOscA.type = 'sine';
      padOscA.frequency.value = 174.61; // F3
      padOscB = context.createOscillator();
      padOscB.type = 'sine';
      padOscB.frequency.value = 261.63; // C4, a fifth above
      const gainA = context.createGain();
      gainA.gain.value = 0.5;
      const gainB = context.createGain();
      gainB.gain.value = 0.32;
      // The pad breathes: a slow LFO swells the filter so the sound never sits still.
      const lfo = context.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.07;
      const lfoGain = context.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(padFilter.frequency);
      padOscA.connect(gainA);
      padOscB.connect(gainB);
      gainA.connect(padFilter);
      gainB.connect(padFilter);
      padOscA.start();
      padOscB.start();
      lfo.start();
      return true;
    } catch {
      return false;
    }
  }

  return {
    /** Start the pad after the player's first gesture (browsers require one). */
    start() {
      if (!ensure()) return;
      if (context.state === 'suspended') context.resume().catch(() => {});
    },
    /** The quiet target for the current dim: 1 = full pad, 0 = silence at goodnight. */
    setQuietLevel(level) {
      targetGain = 0.16 * (1 - level);
    },
    /** Ease the real gain toward its target; call once per frame. */
    step(dt, rate) {
      if (!context || !master) return;
      const diff = targetGain - currentGain;
      currentGain += diff * Math.min(1, rate * dt);
      master.gain.value = muted ? 0 : Math.max(0, currentGain);
    },
    /** One soft bell when a ring settles into place. */
    chime() {
      if (!ensure() || muted) return;
      const now = context.currentTime;
      [880, 1318.5].forEach((freq, i) => {
        const osc = context.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12 / (i + 1), now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 2.5);
      });
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
