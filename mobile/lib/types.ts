export type Sentence = { start: number; end: number; text: string; paragraph: number };
export type Chapter = {
  id: string;
  number: number;
  title: string;
  audioUrl: string | null;
  durationSec: number;
  transcript: Sentence[];
};
export type Story = {
  id: string;
  title: string;
  blurb: string;
  tags: string[];
  heroImage: string;
  playerImage: string;
  coverImage: string;
  chapters: Chapter[];
};
export type Library = {
  narrator: string;
  homeImage: string;
  settingsImage: string;
  goodnightImage: string;
  goodnightAudio?: string | null;
  stories: Story[];
};
export type Settings = {
  speed: number;
  sleepDefault: 0 | 15 | 30 | 45 | 'end';
  fadeOut: boolean;
  textSize: 'small' | 'medium' | 'large';
  highlight: boolean;
  bedtimeNudge: boolean;
  goodnightNote: boolean;
};
export type Progress = {
  storyId: string;
  chapterId: string;
  positionSec: number;
  heardChapterIds: string[];
  saved: boolean;
  updatedAt: string;
};
export type Listener = {
  settings: Settings;
  progress: Record<string, Progress>;
  updatedAt: string;
};
