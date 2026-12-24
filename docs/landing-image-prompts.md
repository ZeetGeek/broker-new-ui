# Landing page image prompts

Prompts for the generated artwork on `/`. Generate each image, save it under
`public/landing/art/` with the file name shown, then set its `src` in
`features/marketing/home/images.ts`. Until then, each slot shows a fallback.

Style: **photos** for the hero and closing, **3D objects** for the cards and
feature rows. Brand colours: green `#1B7A5A`, deep green `#0F3D2E`, lime
`#C9F24D`, warm cream `#EFEAE0`.

Rules for every image:

- No text, letters, logos, watermarks or UI screens in the image.
- No real brands (no WhatsApp logo, no phone maker logo).
- Final files: WebP. Photos about 2400px wide and under 250 KB. 3D objects
  1200×1200 with a transparent background and under 120 KB. (Send the PNG; we
  convert and compress it.)

---

## Photos

### 1. Hero — `hero.webp` (landscape 16:10, 2400×1500)

> Editorial lifestyle photograph, a real estate broker in their early thirties,
> smart-casual clothes, standing on a quiet residential street in front of a
> modern home, looking down at a smartphone in one hand with a calm, confident
> smile. Golden-hour sunlight from behind, soft warm rim light, shallow depth of
> field, background homes softly blurred. The person stands in the right third
> of the frame; the left half is open, softly blurred street and greenery with
> room for a headline. Warm, natural colour grade with deep greens and cream
> tones. Shot on a full-frame camera, 50mm lens, f/2. Authentic, not posed
> stock. No text, no logos, no visible phone screen.

### 2. Closing — `closing.webp` (wide 2:1, 2400×1200)

> Close-up photograph of a hand passing a set of house keys to another hand at
> the open front door of a bright modern home. Warm late-afternoon light, soft
> shadows, shallow depth of field, door and entrance plants softly blurred. The
> keys and hands sit in the centre-bottom of the frame, with calm, darker space
> above for a headline. Natural colour grade with deep green and warm cream
> tones. Authentic, editorial, not stock-looking. No text, no logos.

---

## 3D objects

Use this style line at the start of every 3D prompt so the set matches:

> **Style:** soft 3D render, smooth matte clay material with a slight satin
> sheen, rounded friendly shapes, brand palette of forest green `#1B7A5A`,
> deep green `#0F3D2E`, lime `#C9F24D` and warm cream `#EFEAE0`, soft studio
> lighting from top-left, gentle contact shadow, isometric three-quarter view,
> single centred object, transparent background, square 1:1, high detail, no
> text, no logos.

### "Where deals slip" cards (square 1:1)

3. **`slip-chats.png`** — _A client's number buried in chats_

    > [Style line] A tall tangled stack of rounded speech bubbles in cream and
    > green, with one small lime contact card gently pulled out of the stack,
    > glowing slightly.

4. **`slip-double-booked.png`** — _Two visits booked at once_

    > [Style line] A rounded desk calendar page with two cream clock faces
    > overlapping on the same slot, one clock tinted lime sliding cleanly to a
    > free slot beside it.

5. **`slip-shared.png`** — _Client goes straight to the owner_

    > [Style line] A small cream house model with a green roof, a lime padlock
    > resting on its front door, and a soft share arrow curving away from it.

6. **`slip-owner-calls.png`** — _Owner keeps calling for news_
    > [Style line] A rounded cream retro phone handset resting on its base, with
    > three small green notification dots floating above it and a lime check
    > mark badge beside it.

### "How it fits your day" rows (square 1:1, larger, more detail)

7. **`day-listings.png`** — _Listings_

    > [Style line] A modern two-storey house model in cream with a green roof,
    > a lime price tag on a string hanging from the corner, and a few small
    > photo frames floating around it like a gallery.

8. **`day-clients.png`** — _Clients and owners_

    > [Style line] Two rounded contact cards standing side by side, one cream
    > and one green, each with an abstract person silhouette, joined by a
    > small lime link loop, with a tiny cream phone handset leaning on them.

9. **`day-visits.png`** — _Site visits_

    > [Style line] A small desk calendar with one day marked in lime, a green
    > map pin standing beside it, and a cream alarm clock in front showing
    > a soft glow.

10. **`day-deals.png`** — _Deals_

    > [Style line] A set of house keys on a lime ring lying on a small rising
    > staircase of three green steps, with a check mark badge on the top step.

11. **`day-tasks.png`** — _Tasks_

    > [Style line] A rounded cream clipboard with three short green lines,
    > two ticked with lime check marks, and a green pencil resting across it.

12. **`day-earnings.png`** — _Earnings_
    > [Style line] A small stack of cream coins next to a rounded green bar
    > chart with three rising bars, the tallest bar topped in lime, and a
    > small lime upward arrow. No currency symbols.

---

## After you send an image

Tell me which number it is. I will convert it to WebP, compress it, put it in
`public/landing/art/`, set its `src` and `alt`, and check it on desktop and
phone.
