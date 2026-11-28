// D3 Story Lab Tactile Audio Synthesizer (Web Audio API)
// Provides subtle, organic acoustic feedback for narrative steering & interactions

class StoryLabAudio {
  private ctx: AudioContext | null = null
  private isMuted: boolean = true
  private ambientOsc: OscillatorNode | null = null
  private ambientGain: GainNode | null = null

  private initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
  }

  public toggleMute(): boolean {
    this.initContext()
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume()
    }
    this.isMuted = !this.isMuted
    if (this.isMuted) {
      this.stopAmbience()
    } else {
      this.playTone(440, "sine", 0.08, 0.04)
    }
    return !this.isMuted
  }

  public getSoundState(): boolean {
    return !this.isMuted
  }

  public click(pitch = 800) {
    if (this.isMuted) return
    this.initContext()
    if (!this.ctx) return
    try {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(pitch, this.ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.035)

      gain.gain.setValueAtTime(0.06, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.035)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start()
      osc.stop(this.ctx.currentTime + 0.04)
    } catch {
      // Audio context might be restricted before user gesture
    }
  }

  public knobTick(intensity = 0.5) {
    if (this.isMuted) return
    this.click(500 + intensity * 600)
  }

  public generativePulse() {
    if (this.isMuted) return
    this.initContext()
    if (!this.ctx) return
    try {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(220, this.ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.12)

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start()
      osc.stop(this.ctx.currentTime + 0.16)
    } catch {
      // Ignore
    }
  }

  public playTone(freq: number, type: OscillatorType = "sine", duration = 0.1, volume = 0.05) {
    if (this.isMuted) return
    this.initContext()
    if (!this.ctx) return
    try {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime)

      gain.gain.setValueAtTime(volume, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start()
      osc.stop(this.ctx.currentTime + duration)
    } catch {
      // Ignore
    }
  }

  private stopAmbience() {
    if (this.ambientOsc) {
      try {
        this.ambientGain?.gain.exponentialRampToValueAtTime(0.0001, (this.ctx?.currentTime || 0) + 0.5)
        setTimeout(() => {
          this.ambientOsc?.stop()
          this.ambientOsc?.disconnect()
          this.ambientOsc = null
        }, 500)
      } catch {
        this.ambientOsc = null
      }
    }
  }
}

export const soundManager = new StoryLabAudio()

