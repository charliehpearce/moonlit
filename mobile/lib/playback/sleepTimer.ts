import { timers } from '../format';
import type { Settings } from '../types';

type Timer = Settings['sleepDefault'];
const presets = timers.filter((timer) => timer !== 0);

export class SleepTimer {
  private first: Timer = 15;
  private active: Timer = 0;
  private deadline = 0;

  cycle(preferred: Timer) {
    if (!this.active) {
      this.first = preferred || 15;
      this.active = this.first;
    } else {
      const next = presets[(presets.indexOf(this.active) + 1) % presets.length];
      this.active = next === this.first ? 0 : next;
    }
    this.deadline = this.active === 'end' ? Infinity : Date.now() + this.active * 60000;
  }

  clear() {
    this.active = 0;
  }

  expired(finishedChapter = false) {
    return this.active === 'end'
      ? finishedChapter
      : this.active !== 0 && Date.now() >= this.deadline;
  }

  display(remaining: number, settings: Settings) {
    if (!this.active) return { label: 'Sleep', volume: 1 };
    const atEnd = this.active === 'end';
    const seconds = atEnd ? remaining / settings.speed : (this.deadline - Date.now()) / 1000;
    return {
      label: atEnd ? 'End' : Math.ceil(seconds / 60) + ' min',
      volume: settings.fadeOut ? Math.min(1, Math.max(0, seconds / 30)) : 1,
    };
  }
}
