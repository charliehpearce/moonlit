import type { AudioPlayer, AudioStatus } from 'expo-audio';
import type { Library, Settings, Progress, Story, Chapter } from '../types';
import { openTrack } from './track';
import { SleepTimer } from './sleepTimer';

type Inputs = {
  library: Library;
  settings: Settings;
  progress: Record<string, Progress>;
  save: (progress: Progress) => void;
  onSleep: () => void;
};

function selection(story: Story, saved?: Progress, requested?: Chapter) {
  const chapter =
    requested ?? story.chapters.find((c) => c.id === saved?.chapterId) ?? story.chapters[0];
  const position =
    !requested && saved?.chapterId === chapter.id && Number.isFinite(saved.positionSec)
      ? Math.min(chapter.durationSec, Math.max(0, saved.positionSec))
      : 0;
  return { story, chapter, position, duration: chapter.durationSec };
}

export class Session {
  private player?: AudioPlayer;
  private controller?: AbortController;
  private timer = new SleepTimer();
  private loadedAt = 0;
  private lastSave = 0;
  private seeking = 0;
  private requestId = 0;
  private notify = () => {};
  private track;
  private playing = false;
  private error: string | null = null;
  private sleepLabel = 'Sleep';

  constructor(public inputs: Inputs) {
    const { library, progress } = inputs;
    const latest = [...library.stories].sort((a, b) =>
      (progress[b.id]?.updatedAt ?? '').localeCompare(progress[a.id]?.updatedAt ?? '')
    )[0];
    this.track = selection(latest, progress[latest.id]);
  }

  updateInputs(inputs: Inputs) {
    this.inputs = inputs;
  }

  subscribe = (notify: () => void) => {
    this.notify = notify;
    const interval = setInterval(() => {
      // iOS can pause via remote controls without emitting another time event.
      if (this.player && this.player.playing !== this.playing)
        this.status(this.player.currentStatus);
      this.tick();
    }, 250);
    return () => {
      clearInterval(interval);
      this.notify = () => {};
      if (this.playing) this.persist(true);
      this.stop();
    };
  };

  // Leave the current native stream alone during a catalog refresh. Adopt new
  // keys before resuming a paused track or starting a different chapter.
  reconcile(library: Library) {
    if (this.playing) return;
    const story = library.stories.find((s) => s.id === this.track.story.id) ?? library.stories[0];
    if (story === this.track.story) return;
    const chapter = story.chapters.find((c) => c.id === this.track.chapter.id);
    if (this.player && chapter?.audioUrl !== this.track.chapter.audioUrl) this.stop();
    this.track = selection(story, this.inputs.progress[story.id]);
    this.error = null;
    this.notify();
  }

  snapshot() {
    return {
      ...this.track,
      playing: this.playing,
      error: this.error,
      sleepLabel: this.sleepLabel,
      play: this.play,
      toggle: this.toggle,
      seek: this.seek,
      previous: this.previous,
      next: this.next,
      cycleSleep: this.cycleSleep,
      resume: this.resume,
    };
  }

  persist = (countHeard = false) => {
    const { story, chapter, position, duration } = this.track;
    const saved = this.inputs.progress[story.id];
    const heard = saved?.heardChapterIds ?? [];
    this.lastSave = Date.now();
    const next: Progress = {
      storyId: story.id,
      chapterId: chapter.id,
      positionSec: position,
      heardChapterIds:
        countHeard && position >= duration * 0.95 && !heard.includes(chapter.id)
          ? [...heard, chapter.id]
          : heard,
      saved: saved?.saved ?? false,
      updatedAt: new Date(this.lastSave).toISOString(),
    };
    // An ended event can both mark a chapter heard and start its successor
    // before React renders the first save.
    this.inputs.progress = { ...this.inputs.progress, [story.id]: next };
    this.inputs.save(next);
  };

  private stop() {
    this.controller?.abort();
    this.controller = undefined;
    this.player = undefined;
    this.playing = false;
    this.seeking = 0;
  }

  private fail() {
    this.stop();
    this.error = 'Couldn’t play this chapter. Tap play to retry.';
    this.notify();
  }

  private status = (event: AudioStatus) => {
    if (!this.player || this.seeking) return;
    if (event.playbackState === 'failed') return this.fail();
    if (Number.isFinite(event.duration) && event.duration > 0) this.track.duration = event.duration;
    if (Number.isFinite(event.currentTime)) this.track.position = event.currentTime;
    if (event.didJustFinish) {
      this.track.position = this.track.duration;
      this.playing = false;
      this.persist(true);
      if (this.timer.expired(true)) return this.sleep();
      const next = this.neighbour(1);
      if (next) this.play(this.track.story, next);
      else {
        this.stop();
        this.timer.clear();
        this.tick();
        this.notify();
      }
      return;
    }
    const paused = this.playing && !event.playing && !event.isBuffering;
    if (!event.isBuffering) this.playing = event.playing;
    const { story, chapter, position, duration } = this.track;
    const newlyHeard =
      position >= duration * 0.95 &&
      !this.inputs.progress[story.id]?.heardChapterIds?.includes(chapter.id);
    if (paused || (this.playing && (newlyHeard || Date.now() - this.lastSave >= 5000)))
      this.persist(true);
    this.notify();
  };

  private start = async () => {
    this.stop();
    const { story, chapter } = this.track;
    if (!chapter.audioUrl) {
      this.error = 'Narration isn’t available yet.';
      this.notify();
      return;
    }
    this.error = null;
    this.playing = true;
    this.notify();
    this.controller = new AbortController();
    const { signal } = this.controller;
    try {
      const player = await openTrack(chapter.audioUrl, signal, this.status, {
        title: chapter.title,
        albumTitle: story.title,
        artist: this.inputs.library.narrator,
      });
      if (!player || signal.aborted) return;
      let applied = 0;
      while (applied !== this.track.position) {
        applied = this.track.position;
        await player.seekTo(applied, 0, 0);
        if (signal.aborted) return;
      }
      this.loadedAt = Date.now();
      this.player = player;
      this.applySettings();
      if (!signal.aborted) player.play();
    } catch {
      if (!signal.aborted) this.fail();
    }
  };

  applySettings = () => {
    this.player?.setPlaybackRate(this.inputs.settings.speed);
    this.tick();
  };

  play = (story: Story, chapter?: Chapter) => {
    if (this.playing) this.persist(true);
    this.track = selection(story, this.inputs.progress[story.id], chapter);
    if (this.track.position >= this.track.duration) this.track.position = 0;
    this.persist();
    void this.start();
  };

  resume = () => {
    if (!this.inputs.progress[this.track.story.id]?.updatedAt) this.persist();
    if (this.track.position >= this.track.duration) this.track.position = 0;
    void this.start();
  };

  toggle = () => {
    if (this.playing) {
      this.persist(true);
      if (this.player) this.player.pause();
      else this.stop();
      this.playing = false;
      this.notify();
    } else if (
      this.player &&
      this.track.position < this.track.duration &&
      Date.now() - this.loadedAt < 50 * 60000
    ) {
      // After a long pause prefer the completed download or a fresh one-hour URL.
      this.player.play();
      this.playing = true;
      this.notify();
    } else this.resume();
  };

  seek = (seconds: number) => {
    if (!Number.isFinite(seconds)) return;
    const { duration } = this.track;
    this.track.position = Math.max(0, Math.min(duration, seconds));
    this.persist();
    this.notify();
    if (this.player) {
      if (this.playing && seconds >= duration) {
        this.seeking = 0;
        this.status({ ...this.player.currentStatus, didJustFinish: true });
        return;
      }
      const player = this.player;
      const request = (this.seeking = ++this.requestId);
      void player
        .seekTo(this.track.position, 0, 0)
        .then(() => {
          if (player === this.player && request === this.seeking) {
            this.seeking = 0;
            this.status(player.currentStatus);
          }
        })
        .catch(() => {
          if (player === this.player && request === this.seeking) this.fail();
        });
    }
  };

  private neighbour(offset: number) {
    const { story, chapter } = this.track;
    return story.chapters[story.chapters.indexOf(chapter) + offset];
  }

  next = () => {
    const chapter = this.neighbour(1);
    if (chapter) this.play(this.track.story, chapter);
  };

  previous = () => {
    const chapter = this.neighbour(-1);
    if (chapter && this.track.position < 3) this.play(this.track.story, chapter);
    else this.seek(0);
  };

  cycleSleep = () => {
    this.timer.cycle(this.inputs.settings.sleepDefault);
    this.tick();
  };

  private tick = () => {
    if (this.timer.expired()) return this.sleep();
    const { label, volume } = this.timer.display(
      this.track.duration - this.track.position,
      this.inputs.settings
    );
    if (this.player && Math.abs(this.player.volume - volume) > 0.0001) this.player.volume = volume;
    if (label !== this.sleepLabel) {
      this.sleepLabel = label;
      this.notify();
    }
  };

  private sleep() {
    this.stop();
    this.timer.clear();
    this.tick();
    this.seek(this.track.position - 30);
    this.inputs.onSleep();
    const key = this.inputs.library.goodnightAudio;
    if (this.inputs.settings.goodnightNote && key) {
      this.controller = new AbortController();
      const { signal } = this.controller;
      void openTrack(key, signal, (event) => {
        if (event.didJustFinish && !signal.aborted) this.stop();
      })
        .then((player) => {
          if (!signal.aborted) player?.play();
        })
        .catch(() => {
          if (!signal.aborted) this.stop();
        });
    }
  }
}
