# Format: Instagram / Facebook carousel

There is no skill for this yet, so this page is the full method. The renderer is
`playbook/carousel-kit/render.mjs`: you write a JSON spec, it renders 1080×1350
JPEG slides in the same look as the approved reels (paper `#F4F1EA`, ink
`#1B1A17`, Turbo orange `#F7931E`, red `#D7263D` only for losses, Alexandria
Black, ink borders with hard offset shadows).

Worked example: `playbook/carousel-kit/examples/drawer-short.json` (idea I002).

## Why carousels

Reels bring reach; carousels earn **saves and shares** (people keep a checklist or
a calculation) and they sit in the IG grid as proof. One carousel per 2–3 reels.
They also go to the Facebook Page as an album (same images, `publish.py` handles both).

## 1. Write the slides (7 is the default, 5–10 allowed)

| # | Job | Slide type |
|---|---|---|
| 1 | **Hook**: the pain + a number, readable in 1 second. Dark slide by default. | `hook` |
| 2 | **Agitate**: why it happens (3 reasons max) | `list` with `x` marks |
| 3–5 | **The fix in Turbo**, one step per slide, real UI words | `text`, `list` (`check`), `screen`, `stat` |
| 6 | **Before / after** or the result number | `compare` or `stat` |
| 7 | **CTA**: callback to the hook + «ابعتلنا رسالة» | `cta` |

Writing rules:

- Egyptian colloquial, short lines, max ~25 words per slide. If the renderer warns
  "overflows", cut words; never shrink the font.
- Slide 1 must work alone in the feed: no "تعالى نشوف…", the number is the headline.
- Use the app's exact Arabic labels in «» when you name a screen or button
  (from `playbook/features.md` or the real UI).
- `**word**` = orange highlight, `~~word~~` = red highlight. Max 2 highlights a slide.
- Claims follow the claim rule in `features.md`.

## 2. Spec format

```json
{
  "series": "Turbo POS | فلوس المطعم",      // top-right label (optional)
  "handle": "@turbo.software01",          // optional
  "darkHook": true,                        // slide 1 dark (default true)
  "slides": [
    {"type": "hook", "kicker": "…", "number": "-350", "tone": "red", "title": "…", "sub": "…"},
    {"type": "list", "step": "01", "title": "…", "items": [{"mark": "x", "text": "…"}, {"mark": "check", "text": "…"}, "plain = numbered"]},
    {"type": "text", "step": "02", "title": "…", "body": ["line", "line"]},
    {"type": "stat", "step": "03", "label": "…", "value": "504", "unit": "جنيه", "tone": "orange", "note": "…"},
    {"type": "screen", "step": "04", "title": "…", "image": "media/2026-12/x/src/report-crop.png",
     "highlight": {"x": 5, "y": 20, "w": 40, "h": 25}, "caption": "…"},
    {"type": "compare", "title": "…", "before": {"label": "من غير سيستم", "items": ["…"]}, "after": {"label": "مع Turbo", "items": ["…"]}},
    {"type": "cta", "title": "…", "body": "…", "button": "ابعتلنا رسالة"}
  ]
}
```

(The real file is plain JSON: no comments.) Any slide can take `"dark": true|false`.
`tone` is `red`, `orange` or `ink`. `highlight` is in percent of the image.

**Screens:** use real screenshots only (motion-skill `refs/` or a fresh capture).
Crop to the part that matters (about 40% of the screen) before using it, so the
Arabic UI text is readable on a phone, e.g.
`python3 -c "from PIL import Image; Image.open('in.png').crop((x0,y0,x1,y1)).save('out.png')"`.
Keep crops in `media/YYYY-MM/<slug>/src/`.

## 3. Render

```bash
cd playbook/carousel-kit && npm install && cd -          # once per session (fonts)
node playbook/carousel-kit/render.mjs playbook/carousel-kit/specs/<slug>.json media/YYYY-MM/<slug>
```

Keep the spec in `playbook/carousel-kit/specs/<slug>.json` (committed, so it can be
re-rendered). Output: `media/YYYY-MM/<slug>/01.jpg …` plus a contact sheet in the
temp folder (path printed). Playwright and Chromium are pre-installed in cloud
sessions; don't install them.

## 4. QA (look at the contact sheet and each slide)

- [ ] Slide 1 readable at thumbnail size; number and pain visible.
- [ ] No overflow warnings; nothing touches the top bar or the footer.
- [ ] Arabic joins correctly, no broken RTL around numbers, `@handle` or English words.
- [ ] Every claim is in `features.md` / verified; demo numbers aren't presented as a client's.
- [ ] Highlights ≤ 2 per slide; only losses are red.
- [ ] 1080×1350 JPEG, each under 8 MB (`identify` or PIL).

## 5. Post file

```markdown
---
title: Carousel – <idea id> <slug>
platforms: [facebook, instagram]
status: draft
publish_at: 2026-12-19T16:30:00+02:00
images: [media/2026-12/<slug>/01.jpg, media/2026-12/<slug>/02.jpg, …]
---

<caption: hook line, 2–3 lines, «احفظ البوست ده» save prompt, CTA, 5–8 hashtags>
```

Instagram fetches images from GitHub, so **commit and push the JPEGs before the
publishing run**. Ask for the save in the caption («احفظه عشان ترجعله آخر الشهر»):
saves are the carousel's main metric.
