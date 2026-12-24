# Moonlit — Phase 1 handoff

A private bedtime audiobook app with manually supplied MP3s and story illustrations in private object storage. Phase 1 is a working prototype of six screens: Home, Story & chapters, Now playing, Read along, Goodnight and Settings.

## Start here

1. Read `PRD.md`: scope, screen-by-screen requirements, data model, acceptance criteria and publishing guidance.
2. Look at `screens/`, one PNG per screen at 390 pt wide. The Expo implementation targets iPhone 15 Pro at 393 × 852 points.
3. Use `tokens.css` / `design-tokens.json` for colours, fonts and radii.
4. Generate the illustrations with `image-prompts.md`. The drawings in the screenshots are placeholders: don't rebuild them as SVG.
5. Use [the publishable sample](../../sample/library.json) and [publishing instructions](../../backend/DECISIONS.md). The handoff JSON illustrates a single chapter and sample progress.

## Folder

| Path | What it is |
| --- | --- |
| `PRD.md` | Product requirements, Phase 1 |
| `screens/01-home.png` … `06-settings.png` | Screenshots of the six screens |
| `designs/*.dc.html` | Source of each mockup: exact copy, colours, spacing and sizes. A layout reference, not production code; they need the design tool's runtime to render. |
| `design-tokens.json`, `tokens.css` | Design tokens |
| `image-prompts.md` | AI image prompts, sizes and blend colours |
| `content/sample-story.json` | Example story, progress and settings data |

## Screen to file map

| Screen | Screenshot | Source |
| --- | --- | --- |
| Home | `screens/01-home.png` | `designs/Main.dc.html` |
| Story & chapters | `screens/02-story-and-chapters.png` | `designs/Moonlit-Story.dc.html` |
| Now playing | `screens/03-now-playing.png` | `designs/Moonlit-Player.dc.html` |
| Read along | `screens/04-read-along.png` | `designs/Moonlit-ReadAlong.dc.html` |
| Goodnight | `screens/05-goodnight.png` | `designs/Moonlit-Goodnight.dc.html` |
| Settings | `screens/06-settings.png` | `designs/Moonlit-Settings.dc.html` |

Placeholders: "[Your name]" is the narrator's name. Story titles, blurbs and chapter names are sample content.

On Home, the Notes button, "See all" and "Find new stories" belong to later phases. Hide them in Phase 1 (see PRD, Scope).
