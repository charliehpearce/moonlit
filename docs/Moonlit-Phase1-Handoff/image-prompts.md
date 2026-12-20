# Moonlit — AI image prompts (Phase 1)

Replace every SVG scene in the mockups with a generated image. Use the screenshots in `screens/` for composition only.

## How to use

1. Paste the **style prompt** at the start of every prompt below, unchanged, so all the images match.
2. Generate at 3× the listed size (for example 1170 × 900 for a 390 × 300 header), then export WebP at quality 80–85.
3. Each image must end in a flat **blend colour** along its bottom edge. In code, add a 40–60 px CSS gradient from transparent to that colour over the bottom edge so there is no seam.
4. Keep the **safe zone** clear: text goes there in the app.
5. No text, logos, letters or faces in any image.

## Style prompt (reuse for every image)

> Soft painted storybook illustration, gentle gouache texture, calm night palette of periwinkle, lavender and deep navy (#2A3060) with warm cream moonlight (#FFF4D6) and tiny gold window lights (#FFD98A), rolling layered hills, simple rounded shapes, quiet and cosy, flat even lighting, no text, no letters, no people's faces

## Images

| File | Size (pt) | Blend colour (bottom) | Safe zone |
| --- | --- | --- | --- |
| `home-header.webp` | 390 × 300 | #ECEAF6 | Top-left 260 × 180 (headline) |
| `settings-header.webp` | 390 × 220 | #ECEAF6 | Left 240 × 140 (title) |
| `goodnight-sky.webp` | 390 × 844 | #1A1F45 | Centre band y 380–560 (text), bottom 120 (button) |
| `story-<id>-hero.webp` | 390 × 620 | #2A3060 | Bottom 40% (title, stats) and top corners (buttons) |
| `story-<id>-player.webp` | 390 × 400 | #F3F1FA | Top corners (buttons) |
| `story-<id>-cover.webp` | 140 × 176 | none (cropped from the hero) | none |

### home-header.webp

> [style prompt], wide landscape at dusk, pale periwinkle sky fading lighter towards the horizon, a soft glowing full moon on the right third, a few faint stars, three layers of gentle lavender hills, one tiny cottage with a single warm lit window and two small pine trees on the middle hill, the bottom fifth a smooth flat pale lavender (#ECEAF6) ground, the top left area empty sky

### settings-header.webp

> [style prompt], short wide strip of evening sky, pale periwinkle, small glowing moon on the right, a single soft hill line near the bottom, the bottom quarter flat pale lavender (#ECEAF6), very calm and sparse

### goodnight-sky.webp

> [style prompt], tall portrait night sky in very deep navy (#12152E), scattered tiny stars, a slim cream crescent moon upper centre with a faint halo, two low dark navy hills along the bottom, almost no detail, restful, the bottom edge flat deep navy (#1A1F45)

### story-lighthouse-hero.webp (The Lighthouse Keeper's Cat)

> [style prompt], tall portrait, dusky blue sky, glowing moon top right, a striped white and red lighthouse on a gentle hill on the left half with its lamp lit and a soft beam across the sky, a small black cat sitting at its base, calm sea strip behind the hill, the hill becomes a large smooth deep navy (#2A3060) ground filling the entire bottom 45% with a few soft darker pebbles, top corners plain sky

### story-fox-hero.webp (The Fox Who Borrowed the Moon)

> [style prompt], tall portrait, indigo night sky, a very large low cream moon resting just above a pine on a hill, a small orange fox sitting on the hilltop looking up at it, distant harbour lights below, the hill becomes a large smooth deep navy (#2A3060) ground filling the bottom 45%, top corners plain sky

### story-<id>-player.webp

> [style prompt], wide image, the same story's main scene closer up: big glowing moon centred, the story's main character small on the hilltop, layered navy hills, the bottom tenth flat very pale lavender (#F3F1FA)

Make one hero, one player image and one cover crop for each launch story. Copy the lighthouse or fox prompt and change only the scene in the middle.
