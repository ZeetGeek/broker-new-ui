# Ad art: prompts for AI image generation

Save every file in `video/public/ads-art/` with the exact name shown. Claude wires them into the
ads (`src/ads/`). No text, logos or watermarks in any image: all words are added in the video.

## Shared lines

Style (add to every prompt):

> Photorealistic commercial advertising photography, shot on a full-frame camera, soft natural
> light, warm cream (#FAF8F3) and deep forest green (#0F3D2E / #1B7A5A) colour palette with small
> lime-yellow (#C9F24D) accents, clean, premium, calm. No text, no logos, no watermarks, no
> readable writing.

Character (add to every character prompt, word for word, so it's the same person):

> Arjun, an Indian real estate broker in his early 30s, medium-brown skin, short neat black hair,
> short trimmed beard, warm and trustworthy face. Wearing a forest-green overshirt, open, over a
> plain white crew-neck T-shirt, with beige chinos and a brown leather watch.

For ads aimed at the US or elsewhere, swap the first sentence for the market you target.

Consistency: make `char-phone.png` first, then give it to the tool as a character reference for
the other three (Midjourney `--cref`, ChatGPT "the same man as in this image", Ideogram or Leonardo
character reference).

## Backgrounds: no people, JPG

Make each one at 9:16 (2160×3840, or at least 1080×1920) and 16:9 (3840×2160, or at least
1920×1080). The 4:5 Feed version is cropped from the 9:16 one.

| File                                     | Used for                                |
| ---------------------------------------- | --------------------------------------- |
| `bg-night-9x16.jpg`, `bg-night-16x9.jpg` | Meta hook: the late-night mess          |
| `bg-day-9x16.jpg`, `bg-day-16x9.jpg`     | Phone sections of both ads, Google quiz |
| `bg-end-9x16.jpg`, `bg-end-16x9.jpg`     | End card behind the Start free button   |

**bg-night**

> A home office at night in a modern city apartment. A wooden desk covered in clutter: an open
> paper diary full of scribbled phone numbers, scattered yellow sticky notes, loose property
> papers, a cold cup of tea. A warm desk lamp on one side, cool blue city lights through the
> window behind. Very shallow depth of field, the whole scene softly blurred into bokeh, darker at
> the edges, a calm empty area in the centre for overlays. No people. [style]

**bg-day**

> A bright, airy modern apartment living room in the morning: cream walls, large windows with
> soft sunlight, a few green plants, light oak wood, a sofa in the far background. Softly blurred,
> low contrast, lots of clean empty space in the centre and the upper third. Feels fresh, calm and
> organised. No people. [style]

**bg-end**

> Abstract premium background: a smooth gradient from deep forest green (#0F3D2E) at the edges to
> emerald (#1B7A5A) in the centre, with a soft glow of light from the top centre. Along the bottom,
> a very faint, blurred silhouette of modern houses and apartment towers. Minimal, elegant, lots of
> empty space in the middle. No people. [style]

## Character: transparent PNG

Waist up, 2:3 portrait, at least 2048 px tall, **transparent background**. If your tool can't do
transparency: a flat plain light-grey background, then cut it out with remove.bg (not white: the
T-shirt is white).

| File                | Used for                                           |
| ------------------- | -------------------------------------------------- |
| `char-stressed.png` | Meta hook, beside the chat, diary and memory cards |
| `char-phone.png`    | Phone sections of both ads                         |
| `char-thinking.png` | Google "Quick test" questions and "Had to think?"  |
| `char-pointing.png` | End cards, pointing at the Start free button       |

**char-stressed**

> [character] Stressed and overwhelmed late at night: holding a smartphone in one hand, frowning
> at it, the other hand clutching an open paper diary stuffed with yellow sticky notes, shoulders
> tense. Warm lamp light from the left, cool blue rim light from behind. Waist-up, facing slightly
> left. Transparent background. [style]

**char-phone**

> [character] Relaxed and confident, a genuine easy smile, looking down at a smartphone held at
> chest height in his right hand. Bright soft daylight. Waist-up, body turned slightly to the
> right. Transparent background. [style]

**char-thinking**

> [character] Thinking hard: one hand on his chin, eyes looking up and to the side, eyebrows
> slightly raised, a small puzzled half-smile, as if trying to remember something. Bright soft
> daylight. Waist-up, facing the camera. Transparent background. [style]

**char-pointing**

> [character] Big friendly smile, looking straight at the camera, pointing with his index finger
> towards the upper right of the image, as if pointing at a button. Bright soft daylight. Waist-up,
> body turned slightly to the right. Transparent background. [style]

## Props: optional, transparent PNG

These replace the flat diary card in the Meta hook with real objects.

**prop-diary.png**

> An open, worn brown leather diary seen from a three-quarter top view, pages full of scribbled,
> illegible handwritten phone numbers, some crossed out, three yellow sticky notes stuck out of the
> pages, a pen lying across it. Isolated object, transparent background, soft shadow. [style]

**prop-notes.png**

> Four square yellow sticky notes, slightly curled and overlapping at different angles, each with
> scribbled, illegible handwriting and a question mark. Isolated, transparent background, soft
> shadow. [style]
