export type SoundEffectType =
  | 'like'
  | 'unlike'
  | 'doubleTapHeart'
  | 'save'
  | 'unsave'
  | 'follow'
  | 'unfollow'
  | 'comment'
  | 'send'
  | 'receive'
  | 'delivered'
  | 'reaction'
  | 'notification'
  | 'publish'
  | 'typing'
  | 'tap'
  | 'tab'
  | 'menuOpen'
  | 'menuClose'
  | 'play'
  | 'pause'
  | 'mute'
  | 'unmute'
  | 'success'
  | 'error';

export interface SoundConfig {
  enabled: boolean;
  volume: number; // 0 to 1
  typingSounds: boolean;
  messageSounds: boolean;
  interactionSounds: boolean;
  notificationSounds: boolean;
  navigationSounds?: boolean;
  mediaSounds?: boolean;
}

class ScrollifySoundEngine {
  private ctx: AudioContext | null = null;
  private hasUserGesture = false;
  private lastTypingAt = 0;
  private lastEffectAt: Partial<Record<SoundEffectType, number>> = {};

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.hasUserGesture = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true, once: true });
      window.addEventListener('keydown', unlock, { passive: true, once: true });
    }
  }

  private getContext(): AudioContext | null {
    if (!this.hasUserGesture || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    gainLevel: number,
    type: OscillatorType = 'sine',
    delaySec = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainLevel), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  play(effect: SoundEffectType, config: SoundConfig) {
    if (!config.enabled || config.volume <= 0) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prevMs = this.lastEffectAt[effect] ?? 0;
    if (effect !== 'typing' && nowMs - prevMs < 25) return;
    this.lastEffectAt[effect] = nowMs;

    const vol = Math.min(1, Math.max(0, config.volume)) * 0.14; // Always subtle & gentle

    if (effect === 'typing') {
      if (!config.typingSounds) return;
      if (nowMs - this.lastTypingAt < 70) return;
      this.lastTypingAt = nowMs;
      this.playTone(320, 0.035, vol * 0.35, 'triangle', 0, 220);
      return;
    }

    if ((effect === 'send' || effect === 'receive' || effect === 'delivered' || effect === 'reaction') && !config.messageSounds) return;
    if ((effect === 'like' || effect === 'unlike' || effect === 'doubleTapHeart' || effect === 'save' || effect === 'unsave' || effect === 'follow' || effect === 'unfollow' || effect === 'comment' || effect === 'publish') && !config.interactionSounds) return;
    if (effect === 'notification' && !config.notificationSounds) return;
    if ((effect === 'tap' || effect === 'tab' || effect === 'menuOpen' || effect === 'menuClose') && config.navigationSounds === false) return;
    if ((effect === 'play' || effect === 'pause' || effect === 'mute' || effect === 'unmute') && config.mediaSounds === false) return;

    switch (effect) {
      case 'like':
        this.playTone(587.33, 0.09, vol * 0.85, 'sine', 0, 740);
        this.playTone(880, 0.13, vol * 0.7, 'sine', 0.045);
        break;
      case 'unlike':
        this.playTone(520, 0.07, vol * 0.45, 'sine', 0, 360);
        break;
      case 'doubleTapHeart':
        this.playTone(659.25, 0.09, vol * 0.8, 'sine', 0, 880);
        this.playTone(987.77, 0.14, vol * 0.75, 'sine', 0.045, 1174.66);
        break;
      case 'save':
        this.playTone(523.25, 0.09, vol * 0.75, 'triangle', 0, 659.25);
        break;
      case 'unsave':
        this.playTone(520, 0.07, vol * 0.45, 'triangle', 0, 390);
        break;
      case 'follow':
        this.playTone(440, 0.09, vol * 0.7, 'sine', 0);
        this.playTone(659.25, 0.14, vol * 0.8, 'sine', 0.055);
        break;
      case 'unfollow':
        this.playTone(440, 0.07, vol * 0.45, 'sine', 0, 330);
        break;
      case 'comment':
        this.playTone(540, 0.08, vol * 0.65, 'sine', 0, 720);
        break;
      case 'send':
        this.playTone(392, 0.09, vol * 0.7, 'sine', 0, 620);
        break;
      case 'receive':
        this.playTone(698.46, 0.11, vol * 0.65, 'sine', 0, 587.33);
        break;
      case 'delivered':
        this.playTone(640, 0.05, vol * 0.4, 'sine', 0, 760);
        break;
      case 'reaction':
        this.playTone(740, 0.07, vol * 0.65, 'sine', 0, 980);
        break;
      case 'notification':
        this.playTone(783.99, 0.12, vol * 0.7, 'sine', 0);
        this.playTone(1046.5, 0.18, vol * 0.55, 'sine', 0.07);
        break;
      case 'publish':
      case 'success':
        this.playTone(523.25, 0.14, vol * 0.6, 'sine', 0);
        this.playTone(659.25, 0.16, vol * 0.6, 'sine', 0.06);
        this.playTone(783.99, 0.22, vol * 0.7, 'sine', 0.12);
        break;
      case 'error':
        this.playTone(260, 0.12, vol * 0.55, 'triangle', 0, 190);
        break;
      case 'tap':
        this.playTone(480, 0.03, vol * 0.3, 'sine', 0, 420);
        break;
      case 'tab':
        this.playTone(420, 0.045, vol * 0.38, 'sine', 0, 560);
        break;
      case 'menuOpen':
        this.playTone(380, 0.06, vol * 0.4, 'sine', 0, 540);
        break;
      case 'menuClose':
        this.playTone(500, 0.05, vol * 0.35, 'sine', 0, 360);
        break;
      case 'play':
        this.playTone(440, 0.06, vol * 0.45, 'sine', 0, 587.33);
        break;
      case 'pause':
        this.playTone(523.25, 0.06, vol * 0.4, 'sine', 0, 392);
        break;
      case 'mute':
        this.playTone(460, 0.05, vol * 0.4, 'triangle', 0, 300);
        break;
      case 'unmute':
        this.playTone(340, 0.06, vol * 0.45, 'triangle', 0, 520);
        break;
    }
  }
}

export const soundEngine = new ScrollifySoundEngine();
