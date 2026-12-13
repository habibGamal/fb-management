---
name: "turbo-pos-reel"
description: "Make a 9:16 Egyptian Arabic explainer reel for Turbo POS (Habib's restaurant POS): problem-to-solution story, real app screens, ElevenLabs voice, Remotion. Use whenever Habib asks for a Turbo POS reel or video."
---

# Turbo POS reel

Makes a vertical (1080x1920) explainer reel for Turbo POS, the restaurant POS in github.com/habibGamal/ai_rewrite_turbo_restaurant, for the Turbo Software Space Facebook page. Talk to Habib in Egyptian Arabic. Never post or publish the reel anywhere: deliver the mp4 for his review.

Long work: run it in a task thread, not in the main chat.

## 0. Start from the approved template
- The approved reel is `/mnt/project-files/turbo-videos/turbo-recipe-reel-v5.mp4`. Its Remotion source is `/mnt/project-files/turbo-videos/turbo-recipe-reel-v5-source.tgz` (project `recipe-reel3`). Untar it into a work folder and reuse it: `theme.ts`, `ui.tsx`, `fonts.ts`, `Captions.tsx`, `vo.ts`, `TurboReel.tsx`, `public/fonts`, `public/sfx`, `public/logo.svg`. Replace the scenes in `src/scenes/` with the new story.
- node_modules are not in the tgz: `npm ci` (or `npm i`) first. Render with chrome-for-testing: `npx remotion render <Comp> out/x.mp4 --chrome-mode=chrome-for-testing --props='{"withVo":true}'`.
- Earlier sources for reference: `turbo-reel-source-v3.tgz` (table-to-kitchen sample).

## 1. Learn the feature from the real code, then verify it in the app
- Read the repo for the feature (models, observers, Filament/admin screens, reports). Run the app locally (SQLite) with seeded demo data, restaurant name e.g. "مطعم الريّس", and click through the feature yourself before claiming anything.
- Capture real screens with puppeteer at 1280x800 @2x. Use real screens, not mockups.
- Only say in the VO what you verified in the app. If something is unverified (e.g. a purchase invoice auto-updating cost), leave the claim out or phrase it as the manual step you saw. If a number is computed by you and not shown by a system report, show it as your own card and tell Habib so.
- Tell Habib the numbers are demo data, not a real restaurant.
- Demo env quirks seen: PHP 8.3 needed a local vendor patch (symfony/html-sanitizer strip_tags fallback). Never commit or push anything to his repo.

## 2. Story: a journey from a real problem to a complete solution
- Structure: strong hook -> the problem growing -> the fix, shown in the real app across several features -> the proof in the system's real reports -> the decision made with numbers -> CTA.
- **Hook in the first 1-4 seconds**, must grab the viewer: a shocking real number plus a bold visual. Example that worked: kebab card, sales count up to 3300, then red "22" slams in with a "بس!" stamp; VO: "الكباب ده باع بتلات تلاف جنيه… وكسب اتنين وعشرين جنيه بس! إزاي؟". Callback to the hook later ("وفاكر الكباب؟") to close the loop.
- Show where the result appears in the system's reports (e.g. تقرير اليوم, أداء المنتجات, سجلات تغيير التكلفة). Real reports available: daily/shift, period compare, peak hours, sales channels, cashier commission, product profit details, tax, cost change logs; Excel export.
- Give some detail; don't stay shallow. The approved recipe reel was about 90s. If Habib wants a shorter cut, offer one.
- CTA: "ابعتلنا رسالة ونجرّبه على مطعمك". No prices, free-trial or customer-count claims.
- Good deep story ideas: the busy restaurant that loses money (recipes, product profit, waste/stocktaking); the partner who stopped trusting (expected cash, permissions, audit log, shift report); the second branch (central platform, period compare, warehouse transfers); delivery app commission (own ordering site, online pay, sales-channel report).

## 3. Voiceover (ElevenLabs)
- Default voice: **Khaled - Egyptian storyteller**, voice_id `vH0eogIcZsW3TIhM0JK6`, Egyptian Arabic, model eleven_v4. (Alternative he tried first: Adam - Warm & Classic `9SPZl4Mlgwj7QT4gVprb`.)
- **Before generating, send Habib the full spoken script and wait for his OK.** Then generate once. Every change to the spoken text means a full new take, and credits are limited (free tier, 10000/month; a 90s take costs about 1500).
- Do **not** run creative_transcribe_audio after generating: it costs credits too. Get timings from the generation's own word timings if returned, from the script you wrote, and from local `ffmpeg -af silencedetect`.
- Never retry a generation call; it charges again.
- Audio tags: use few, only where needed (e.g. [curious] at the hook, [surprised] at the reveal, [excited] at the Turbo name). **No [sighs]**: it landed in the wrong places. There is no auto-tag switch in the connector; add tags by hand.
- Pronunciation:
  - Put tashkeel in the TTS input text on words that can be misread; captions on screen stay without tashkeel.
  - Prefer swapping a hard word for one that reads right over heavy tashkeel. Known fixes: use "سجلات تغيير التكلفة" not "سجل"; "بيظهر" not "بيطلع"; "بيكلّف" / "هو بيكلّف فعلاً" not "تكلفته"; "بيكسّبك كام" not "كسبك كام"; "بالتكلفة بتاعته من الريسبي".
  - Read the whole script for other risky words before the one generation.
- Download: the connector returns a link; download it yourself from elevenlabsusercontent.com (allowed in Network access). Don't ask Habib to download files; he wants every step done without him. If a host is blocked, say exactly which one.
- Loudness: VO around -19 LUFS, final mix around -16 LUFS, peak limited (alimiter about -1.5 dB).

## 4. Edit: the video follows the voice
- One continuous VO track from frame 0, unedited. Never split the voice to fit pre-timed scenes.
- Cut scenes inside the voice's natural pauses (silencedetect mid-points), so each cut lands as its sentence starts.
- Land animations on the words (a stamp as its word is said, a total lighting up on its phrase, a timer on "بعدّاد وقت").
- Word-by-word highlighted Arabic captions (RTL), timed to the voice.
- Quiet SFX under the voice (click, pop, whoosh, ding, boom in public/sfx). No music unless asked.

## 5. Look: no AI slop
- Flat paper background `#F4F1EA`, ink `#1B1A17`, Turbo orange `#F7931E` only as an accent (step numbers, key boxes, the button). Red only for a loss/shock number.
- Fonts: Alexandria (and Cairo) bold. Ink borders and hard offset shadows.
- No gradients, glow, neon, purple/blue AI palettes, glassmorphism, emoji-style icons or progress bars.

## 6. Deliver
- Save to `/mnt/project-files/turbo-videos/turbo-<topic>-reel[-vN].mp4` plus `-source.tgz`, and attach the mp4 for Habib.
- Report in Egyptian Arabic: length, the story beats, what was verified vs computed, which voice, credits used/left. Say it wasn't posted anywhere.
- Iterate on his notes the same way: collect all text changes into one script, get his OK, generate once, rebuild cuts to the new voice.
