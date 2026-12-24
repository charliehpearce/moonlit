import type { Progress, Story } from './types';

export function chapterStatus(story: Story, record?: Progress) {
  const heard = story.chapters.filter((c) => record?.heardChapterIds.includes(c.id));
  const current = story.chapters.find((c) => c.id === record?.chapterId);
  const resume = !!(
    current &&
    record &&
    record.positionSec > 0 &&
    record.positionSec < current.durationSec
  );
  const next = resume
    ? current
    : current && !heard.includes(current)
    ? current
    : story.chapters.find((c) => !heard.includes(c));
  return { heard, next, resume };
}
