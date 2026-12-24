# Moonlit — Phase 1 PRD

Dec 20, 2026 · @Charlie Pearce

## Overview

Phase 1 delivers a working prototype of Moonlit’s core bedtime loop: pick a story, listen, read along, fall asleep, and pick up where you left off.

Moonlit is a private bedtime audiobook app. Each listener receives a private edition with manually supplied MP3 narration and story artwork. The design language is “Moonlit”: soft lavender and navy, painted night scenes, and a storybook serif.

- **Reference viewport:** 393 × 852 pt (iPhone 15 Pro).
- **Source of truth:** the six “A — Phase One” screens on the design canvas, included in the handoff zip as screenshots and source files.
- **Illustrations:** generated with an AI image model as raster images. The SVG drawings in the mockups are placeholders for composition only, not assets to rebuild.

## Scope

Phase 1 is six screens and real audio playback. Social and commercial features wait for later phases.

| In Phase 1                                                           | Later phases                                    |
| -------------------------------------------------------------------- | ----------------------------------------------- |
| Home, Story & chapters, Now playing, Read along, Goodnight, Settings | Onboarding (welcome, voice note, bedtime setup) |
| Playback of manually supplied MP3 files, with chapters                 | Voice notes inbox                               |
| Read-along text synced to audio, sentence by sentence                | Full shelf screen with filters and search       |
| Sleep timer with fade-out and the Goodnight screen                   | Story packs store, checkout and payments        |
| Progress saved on the device: position, chapters heard               | Story authoring tools       |
| Settings saved on the device                                         | Public accounts and push notifications        |

**Entry points to hide in Phase 1:** on Home, the Notes button, the “Find new stories” link and “See all” lead to later-phase screens. Hide them, or show a non-interactive “Coming soon” state.

## Screens and requirements

Six screens, all reachable from Home within two taps. File names match the source files in the zip.

| From                              | Action                                        | Goes to                       |
| --------------------------------- | --------------------------------------------- | ----------------------------- |
| Home                              | Play on the Continue card                     | Now playing (starts playback) |
| Home                              | Tap a shelf story                             | Story & chapters              |
| Home                              | Settings button (top right)                   | Settings                      |
| Story & chapters                  | Listen button, or tap a chapter               | Now playing                   |
| Now playing                       | Chapters                                      | Story & chapters              |
| Now playing                       | Read along, or the Listen / Read along toggle | Read along                    |
| Sleep timer runs out (any screen) | Automatic                                     | Goodnight                     |
| Goodnight                         | Keep listening                                | Now playing (resumes)         |

### 1. Home (Main.dc.html)

- Header image with the eyebrow “Goodnight, love” and the headline “Stories in a voice you know.”
- **Continue card:** the most recent story, “Ch. N of M”, a progress bar and minutes left. Play starts playback and opens Now playing.
- **Your shelf:** a horizontal scroll of story cards with cover, title and “N chapters · duration”. Tapping a card opens Story & chapters.
- Top right: the Settings button. Hide the Notes button and the “Find new stories” link (see Scope).
- With no progress yet, the Continue card shows the first story at chapter 1.

### 2. Story & chapters (Moonlit-Story.dc.html)

- The hero image runs full width, and its ground blends into the navy page. The title, round Listen button, “Read by \[Your name\]”, tags and stats sit on that ground.
- **Stats row:** total duration, chapter count, and “N of M heard”.
- The blurb shows three lines, and “see more” expands it.
- **Chapter list states:** Heard (tick, muted), Up next (cream number, bold), Unplayed (outlined number). Tapping any chapter plays it from the start.
- Listen starts the Up next chapter, or resumes a chapter that is partly played.
- The bookmark in the top right toggles Saved, stored locally. Phase 1 has nothing that lists saved stories.

### 3. Now playing (Moonlit-Player.dc.html)

- Story art fills the top 400 px. Below it: “Chapter N of M”, the story title, and a “Read to you by \[Your name\]” pill.
- **Scrubber:** draggable, with elapsed time on the left and time remaining on the right.
- **Controls:** previous chapter, back 15 s, play/pause, forward 30 s, next chapter. Previous within the first 3 s goes to the previous chapter; later, it restarts the current one.
- **Speed:** cycles 0.8× / 1.0× / 1.2× / 1.5×.
- **Sleep:** cycles Off / 15 / 30 / 45 min / End of chapter. While it runs, the label shows the time left. Phase 1 needs no separate sleep timer sheet.
- **Chapters** opens Story & chapters. **Read along** opens Read along.
- Playback continues when the screen locks, with lock-screen media controls where the platform allows.

### 4. Read along (Moonlit-ReadAlong.dc.html)

- A Listen / Read along toggle at the top. **Aa** cycles the text size Small / Medium / Large, the same setting as in Settings.
- Chapter eyebrow and chapter title, then the chapter text in Fraunces at 18 px, line height 1.65.
- **Sync:** the sentence being read gets the soft gold highlight (#FFE7B0). Text already read is full ink; text still to come is muted (#6A6E93).
- The view auto-scrolls to keep the highlighted sentence in the upper third. Auto-scroll pauses for 5 s after the listener scrolls by hand.
- Tapping a sentence jumps the audio to that sentence.
- The mini player at the bottom has play/pause, elapsed / total time, progress and speed.

### 5. Goodnight (Moonlit-Goodnight.dc.html)

- Shown when the sleep timer ends. If “Fade out at the end” is on, the volume fades over the last 30 s first.
- Playback stops. The saved position rewinds 30 s, so she doesn’t miss what she drifted off during.
- A dark night screen with a crescent moon, “Goodnight”, and “The story will wait right here. Chapter N next time.”
- If “Goodnight note” is on and a goodnight clip exists, it plays once.
- **Keep listening** resumes playback and returns to Now playing. Nothing plays again on its own.

### 6. Settings (Moonlit-Settings.dc.html)

- Header image, “Settings”, and a Your library card: “N stories · total time of \[Your name\]”.
- **Listening:** Playback speed, Sleep timer (the default for the Sleep button), Fade out at the end (switch).
- **Reading:** Text size, Highlight as I listen (switch; off means no sentence highlight in Read along).
- **Bedtime:** Nudge me at 22:30 (switch; a local notification if the platform allows, otherwise the setting is only saved), Goodnight note at the end (switch).
- **Storage:** Downloads, showing how much space the downloaded audio uses.
- Every setting saves on the device straight away and applies right away.

## Visual design

Match the mockups for colour, type, spacing and layout. Replace every illustrated scene with an AI-generated image in one consistent painted style.

### Colour

| Token     | Hex               | Use                                        |
| --------- | ----------------- | ------------------------------------------ |
| ink       | #1F2547           | Primary text, primary buttons              |
| navy-deep | #2A3060           | Story page background, dark grounds        |
| night     | #12152E           | Goodnight background, round Listen button  |
| mist      | #ECEAF6           | Light screen background                    |
| card      | #FBFAFE           | Cards and list groups on light screens     |
| lavender  | #DEDCF1 / #E4E2F3 | Chips, secondary buttons, icon tiles       |
| muted     | #5A5F82           | Secondary text on light screens            |
| cream     | #FFF4D6           | Text on dark, moon, primary button on dark |
| gold      | #C9922E / #E3AE4A | Progress bars, accents                     |
| highlight | #FFE7B0           | Current sentence in Read along             |

### Type and shape

- **Fraunces** (Google Fonts, weights 400 and 600) for headlines, story titles and the reading text.
- **Inter** (weights 400, 500 and 600) for UI labels, metadata and buttons.
- Corner radii: 16 px on small controls, 20–24 px on cards, 999 px on pills. Touch targets are at least 44 × 44 px.
- Icons are 1.8 px stroke line icons. Any matching open set works, such as Lucide.

### Illustrations (AI-generated)

Use an image model (for example Midjourney, DALL·E or Ideogram) instead of hand-built SVG. Use WebP. Asset dimensions below are advisory.

- **Style prompt, reused for every image:** “soft painted storybook illustration, gentle gouache texture, calm night palette of periwinkle, lavender and deep navy with warm cream moonlight and small gold window lights, rolling hills, simple rounded shapes, no text, no people’s faces, cosy and quiet”.
- **Blend rule:** each image’s bottom edge must melt into the page colour behind it: #ECEAF6 under Home and Settings headers, #2A3060 under the story hero. Ask for a plain ground in the bottom third, then add a short CSS gradient on top to make the join seamless.
- **Safe zones:** keep the top-left area calm where the headline sits, and leave the bottom 40% of the story hero empty for the title and stats.

| Image                                                         | Size (pt)             | Where                                 |
| ------------------------------------------------------------- | --------------------- | ------------------------------------- |
| Home header: hills, little house, moon on the right           | 393 × 300             | Home                                  |
| Settings header: hills and moon, quieter                      | 393 × 220             | Settings                              |
| Story hero, one per story                                     | 393 × 620             | Story & chapters (cropped for covers) |
| Player art, one per story: big moon, story’s main character   | 393 × 400             | Now playing                           |
| Goodnight sky: stars, crescent moon, dark hills at the bottom | 393 × 852             | Goodnight                             |
| Story cover, cropped from the hero                            | 140 × 176 and 72 × 72 | Shelf cards, Continue card            |

The zip includes a ready-to-paste prompt for each image.

## Content, data and audio

The Expo app opens the signed-in listener’s edition after Firebase authentication. A shared base story can have different narration, timings and images for each customer. PostgreSQL stores the published catalog, ordered chapters, sentence timing, settings, bookmarks and listening progress. Device copies support offline use and sync on reconnect. All binary media belongs in a private GCS bucket behind a provider-independent object store interface.

### Publishing and listening

1. Prepare a base manifest. Supply finished MP3 files, artwork, chapter durations and optional timed sentences as per-customer overrides. The app and backend never synthesize audio.
2. Publish artwork and MP3s together under immutable customer and story object keys. Store keys in PostgreSQL. Missing narration is allowed for reading previews.
3. The authenticated API signs one-hour GET URLs only for objects in the current listener’s published edition. The device downloads directly from storage. Stream audio immediately and download a complete copy in the background. Prefer the device cache on replay. Cache images by stable key. Renew expired links when online.
4. A missing track shows an unavailable state with access to Read along. Cached chapters remain playable offline until the OS clears their cache.

### Data model

```
Library   { narrator, homeImage, settingsImage, goodnightImage, goodnightAudio?, stories[] }
Story     { id, title, blurb, tags[], heroImage, playerImage, coverImage, chapters[] }
Chapter   { id, number, title, audioUrl (object key or null), durationSec, transcript[] }
Sentence  { start, end, text, paragraph }      // seconds; paragraph groups sentences
Progress  { storyId, chapterId, positionSec, heardChapterIds[], saved, updatedAt }
Settings  { speed, sleepDefault, fadeOut, textSize, highlight, bedtimeNudge, goodnightNote }
```

- A chapter counts as heard once it plays past 95%.
- Progress saves every 5 s while playing, and on pause, chapter change, timer end and app close. Write through AsyncStorage and sync to PostgreSQL.
- The stories, chapter titles and blurbs in the mockups are placeholders. They can serve as seed data until the real stories are ready.
- “\[Your name\]” is a placeholder for the narrator’s name. Keep it in one config value so it can be changed in one place.

## Acceptance criteria

Phase 1 is done when every item below works on a real phone at 393 × 852 and still lays out correctly at 375 and 430 px wide.

- [ ] From Home, Play on the Continue card starts audio within 1 s and opens Now playing.
- [ ] Scrubbing, −15 s / +30 s, previous / next chapter and speed all work, and the time labels stay correct.
- [ ] Read along highlights the current sentence to within 0.3 s of the audio, auto-scrolls, and seeks when a sentence is tapped.
- [ ] The sleep timer fades out, stops, rewinds 30 s, and shows Goodnight. Keep listening resumes from that point.
- [ ] Closing and reopening the app restores the story, chapter, position and heard chapters.
- [ ] The Story page shows the right Heard / Up next / Unplayed state for each chapter, and Listen starts the right chapter.
- [ ] Every Settings control saves, survives a restart, and changes behaviour where it applies.
- [ ] Audio keeps playing with the screen locked, and lock-screen controls work where the platform supports them.
- [ ] All illustrations are AI-generated raster images that blend into the page with no visible seam.
- [ ] Text contrast meets WCAG AA (4.5:1), and every icon-only button has an accessible label.

## Handoff zip contents

| Path                           | What it is                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| PRD.md                         | This document as Markdown                                                                   |
| screens/\*.png                 | A screenshot of each of the six Phase One screens                                           |
| designs/\*.dc.html             | Source of each screen: exact copy, colours, spacing (layout reference, not production code) |
| design-tokens.json, tokens.css | Colours, fonts, radii                                                                       |
| image-prompts.md               | One prompt per AI image, with size and blend colour                                         |
| content/sample-story.json      | One example story in the data model above                                                   |
