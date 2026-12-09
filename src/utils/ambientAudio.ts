/**
 * Generative warm lo-fi ambient studio soundscape using the Web Audio API.
 * Plays gentle Rhodes-inspired major/minor ninth chords with soft low-pass
 * warmth and zero external audio asset dependencies.
 */
class StudioAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private chordTimer: number | null = null;
  private activeOscillators: OscillatorNode[] = [];
  private isPlaying = false;
  private chordStep = 0;

  // Warm downtempo studio chord progression (Hz)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
    [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
    [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
    [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
  ];

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext: typeof AudioContext})
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 920;
      this.filter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playChord() {
    if (!this.ctx || !this.filter || !this.isPlaying) return;

    const now = this.ctx.currentTime;
    const notes = this.chords[this.chordStep % this.chords.length];
    this.chordStep += 1;

    const chordDuration = 5.4;

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.filter) return;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      // Subtle analog detune for warmth
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);

      const peak = idx === 0 ? 0.09 : 0.042;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(peak, now + 1.15);
      noteGain.gain.exponentialRampToValueAtTime(
        peak * 0.55,
        now + chordDuration - 1.2
      );
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + chordDuration);

      osc.connect(noteGain);
      noteGain.connect(this.filter);

      osc.start(now);
      osc.stop(now + chordDuration + 0.08);
      this.activeOscillators.push(osc);

      osc.onended = () => {
        this.activeOscillators = this.activeOscillators.filter(
          (o) => o !== osc
        );
        try {
          osc.disconnect();
          noteGain.disconnect();
        } catch {
          // Already disconnected
        }
      };
    });
  }

  public async start(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (this.isPlaying) return;
    this.isPlaying = true;

    if (this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now
      );
      this.masterGain.gain.linearRampToValueAtTime(0.42, now + 0.9);
    }

    this.playChord();
    this.chordTimer = window.setInterval(() => {
      this.playChord();
    }, 4600);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }
}

export const studioAmbientAudio = new StudioAmbientAudio();
