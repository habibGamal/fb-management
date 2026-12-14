---
name: turbo-pos-motion-video
description: Make Turbo POS motion/promo videos: the square morphing-UI loop, or the approved 9:16 kinetic-type reel cut to a music track's beats with live animated POS screens. Use when Habib asks for a POS motion/promo video or reel.
---

# Turbo POS motion video

There are two approved formats. Ask which one if it is not clear, and default to **B** when Habib sends a reference video or a song.
- **A. Square UI loop** (below, first): 1440×1440, one morphing shape, cursor, 20–22 s. Source in `source/`.
- **B. 9:16 kinetic-type reel cut to a track** (section "Format B" at the end): approved as "perfect" on 2026-12-14. Source in `source-reel/`. The final file is in the SaaS POS project files at `pos-motion-video/turbo-pos-kinetic-9x16-live-screens-v2.mp4`.

## Format A: square UI loop

A UI promo loop of Habib's restaurant POS (repo habibGamal/ai_rewrite_turbo_restaurant, app in `larament/`). One shape never cuts: it morphs (size, radius, color) into each real POS component while its content swaps with a short blur. A cursor drives every change; on the kitchen screen it becomes a finger tap. The camera zooms so each state fills the frame. The last frame equals the first.

Everything needed is in this skill folder:
- `source/index.html`, `source/timeline.js`: all states, cursor, camera and pacing.
- `source/audio.py`: the music and UI sounds.
- `source/render.js`, `source/snap.js`, `source/getev.js`, `source/chk.js`, `source/loopchk.js`, `source/geticons.js`, `source/icons.js`: render and check helpers.
- `refs/01..11*.png`: real screenshots of every screen.
- `prompt.md`: the beat-grid brief.

The approved result is v4, 22 s at 1440×1440 / 60fps (also kept in the SaaS POS project files at `pos-motion-video/turbo-pos-motion-1440-v4.mp4`). Start from this source. Do not rebuild it from scratch.

## Habib's preferences (learned the hard way)
- **Pacing:** 20 s was a bit too fast, and 40 s was far too slow. He approved original speed with only the detailed scenes slowed slightly (×1.25–1.5): tabs, building the order, report numbers, and the «انهاء الشيفت» modal. Simple scenes (login, toasts, buttons, popconfirm) stay fast. Ask which scenes to slow; never slow everything.
- **No motion blur.** Blending 4 subframes (ffmpeg tmix) caused ghosted copies of text, numbers and camera pans, and he disliked it. Render one sharp frame per video frame (SUB=1).
- **Real UI only:** exact Arabic labels from the code, keeping the app's own spelling (e.g. «انهاء الطلب», «الاجمالي»). Use real colors and Ant Design Outlined icons. UI text is Modern Standard Arabic, RTL. Talk to Habib in simple English.

## Real design tokens
- **Cashier (Ant Design 5):**
  - Primary purple `#7E57C2` (`resources/js/theme/cashierTheme.ts`) and canvas `#F9FAFB`.
  - White cards with a `#E5E7EB` border and radius 8–12.
  - Product tiles in navy `#1E293B` with white bold text.
  - Green ribbon «تحت التشغيل» `#52C41A`, and price tags `#F6FFED` / `#52C41A`.
- **KDS (dark):** tokens are in `resources/js/Components/Kitchen/kdsTokens.ts`.
  - Page `#090C12`, card `#141B27`, radius 16, blue strip `#3B82F6`.
  - «جديد» `#34D399`, «تم الاطلاع» amber `#F59E0B`, «تم» green `#16A34A`, quantity chip `#253349`.
- **Admin reports (Filament):** blue `#3B82F6`, red «إغلاق اليوم», stat cards, and the Chart.js bar + line chart «أداء المبيعات حسب الساعة».
- **Prices:** «150.0 ج.م» on cashier screens (`formatCurrency`), «504.00 جنيه» on reports.
- **Fonts:** the app has no Arabic webfont. Use Noto Sans Arabic for Arabic and Inter for digits, with tabular numbers.
- **Logo:** `larament/public/images/turbo_logo.png`.

## Scenes (story time on a 20 s, 120 BPM grid)
1. Badge login (dots fill).
2. «النقود المتوفرة» 500, then «بداية الوردية».
3. Order-type tabs with a liquid indicator.
4. «إضافة طاولة جديدة», table 7, «عدد الأفراد» 4.
5. Order screen: categories, dishes كباب لحمة ×2 / فراخ مشوية / حمص شامي, stepper, totals.
6. «تغييرات الطلب», «حفظ وطباعة في المطبخ», then a toast.
7. Dark KDS ticket #42: acknowledge, tick the items, «تم».
8. «انهاء الطلب» and payment «الحساب» 504.0: radio, «المبلغ كامل», spinner, check, then «تم إنهاء الطلب بنجاح».
9. «طلب أونلاين جديد», then the web order and «قبول الطلب».
10. Stats, then the hourly chart with a tooltip.
11. «انهاء الشيفت», popconfirm, «النقدية الفعلية» 1004, then back to badge login.

## How the engine works (timeline.js)
1. **Pure function of time.** `seek(t)` computes every style from time. There are no CSS transitions, no timers, and no state carried between frames.
2. **Springs.** Springs are closed-form step responses `S(t, w, z)`. A property that changes many times is a cyclic sum of springs, `cyc(keys, t)`, which includes the previous cycle's tail. That makes the loop pixel-identical; `loopchk.js` diffs frame 0 against frame T.
3. **States.** `G` holds each state's geometry and colors, and `SEQ` holds each state's entry time. `R.<state>(lt)` renders that state's content with absolute positions, where `lt` is local time. Layers cross-fade with blur and keep their own enter and exit timing.
4. **Cursor.**
   - `CLICKS` = [time, state, x, y, touch?], in the content coordinates of that state.
   - Each move starts at max(previous click + 0.04, click − 0.4), with spring w≈22.
   - `chk.js` measures how far the cursor is from each target; keep every miss under ~25 px.
5. **Camera.**
   - The default scale is min(1.9, 1160/W, 1080/H).
   - The order screen has extra pan/zoom keys toward the area in use.
   - The cursor counter-scales by 1/cam so its size stays constant.
6. **Pacing.** `SEGS = [[storyStart, storyEnd, slowFactor], ...]` maps real time to story time, so one scene can be slowed without touching the others. `WK` sets spring speed in story time (1.0 is the original feel). `window.EVENTS` are converted to real time with `toReal`.
7. **Two-edge springs.** The tab indicator and the payment radio dot have a leading edge that moves faster than the trailing edge.
8. **Numbers and text.** Numbers count up from spring values, rounded, with tabular digits. Clamp anything that must not overshoot, such as the remaining amount (≥ 0). Never animate letter-spacing on Arabic, and never use will-change.

## Audio (audio.py)
The cloud proxy blocks Mixkit, so the music is synthesized with numpy.
- **Music:** 120 BPM with kick, clap, hats, bass, a pad and a 16th-note arpeggio. The chord list must cover a whole number of bars equal to the real length (T/2 bars) and resolve back to Am.
- **UI sounds:** click, tap, key, badge scan and beep, cash drawer, receipt and kitchen printers, kitchen bell, notify, chime and whoosh. Each one is placed so its measured peak lands on its event time.
- **Loop:** render two cycles and keep the second, so sound tails wrap across the loop.
- **Habib's own song:** if he provides one, use it instead. Detect the beat with numpy and start on a downbeat.

## Render steps
The scripts use `/tmp/mv` as their working folder.
1. Set up the working folder:
   - `mkdir -p /tmp/mv && cp source/* /tmp/mv/`
   - In `/tmp/mv/fonts`, run `npm pack @fontsource/noto-sans-arabic @fontsource/inter` and extract each tgz into a folder named after the package and version (the paths are in index.html).
   - Copy `turbo_logo.png` into `/tmp/mv`.
   - If an icon is missing, use `npm pack @ant-design/icons-svg` with `geticons.js`.
2. Make the audio: `node getev.js` dumps `window.EVENTS`, then `python3 audio.py` writes `audio.wav`.
3. Check before rendering:
   - Snapshot one frame per beat with `node snap.js <t...>` and make a contact sheet.
   - Compare it with `refs/`. Fix anything off the grid, cramped, with a wrong label, or with broken Arabic joining.
   - Run `node chk.js` and `node loopchk.js`.
4. Full render: run 3 parallel workers `node render.js <i> 3 60 1 /tmp/mv/frames` (1440×1440, JPEG q93, one frame per video frame). Set the frame count in render.js to the video length. 22 s takes about 1 minute.
5. Encode: `ffmpeg -framerate 60 -i frames/sub_%06d.jpg -i audio.wav -map 0:v -map 1:a -vf format=yuv420p -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4`
6. Check a few stills (put `-ss` before `-i`), then deliver the MP4.

## Refreshing the real screenshots (only if the POS UI changed)
In a cloud session with the POS repo:
1. Run `bash larament/scripts/cloud-setup.sh`, then `npm ci && npm run build`.
2. Set `.env` to `DB_CONNECTION=sqlite` with a /tmp file. Run `migrate --seed`, then the Category, Printer and Product seeders.
3. Open the inventory day with `app(InventoryDailyAggregationService::class)->openDay()`.
4. Serve from `public/` with `php -S 127.0.0.1:8000 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php`. Never use `artisan serve`.
5. Log in with Playwright as admin@example.com / password. Restore `.env` afterwards.

## Variants to offer (Format A)
- 9:16 for Reels: same timeline, 1080×1920 viewport, and re-frame the camera.
- Swap in Habib's own song.
- Change one scene's slow factor in `SEGS`.

## Format B: 9:16 kinetic-type reel cut to a track (approved 2026-12-14)

Style copied from a design-agency promo Habib sent ("1,500+ Shopify stores designed"): big bold words on a light canvas, one small brand-colored square that travels with the text, liquid dome wipes between scenes, then a dark half with sliding screens, stacking words, a multiplying dot grid, a tilted wall of screens, and a typed wordmark. You cannot watch video, so study a reference by taking stills: `ffmpeg -i ref.mp4 -vf "fps=2,scale=180:-1,tile=8x4" sheet_%02d.jpg`. Tell Habib you went by stills.

### Files (in `source-reel/`)
- `index.html`: the 1080×1920 stage. Layers in order: `#bg`, `<canvas id=cv>` (dot grid), `#F` (6 persistent screen cards holding iframes, with `filter:url(#mb)`), `#L` (all text and shapes, rebuilt each frame). SVG filter `#mb` = `feGaussianBlur id=mbg` is used for the horizontal motion blur.
- `timeline.js`: everything is a pure function `seek(t)`. Scene functions `s1..s9`, `wipe()`, `header()`, `vis()` (spring reveal/hide: opacity, blur, translateY), and `tr()`/`tl()` (right/left-anchored text). Word widths come from canvas `measureText` (`mw()`), so the purple square always sits at the left end of Arabic words.
- `old/`: Format A's source with `SEGS = [[0, 20, 1]]` (real speed) and `#logo` hidden. It is loaded in the card iframes.
- `shots/`: cleaned crops of the real screenshots (`prep.py` paints out toasts). These are a fallback only: Habib wants animated screens, not stills.
- `beats.py`: beat map of any track. `render.js`, `snap.js`: Playwright frame renderer and stills checker. `icons2.js` + `mkicons.js`: Ant Design Outlined icons as SVG. `audio2.py`: synth music, used only when there is no track.
- The track is not in this repo, because it is the reference's own soundtrack and may be copyrighted (warn Habib). It is kept in the SaaS POS project files at `pos-motion-video/source-reel/audio/track.mp3`.

### Look
- Light canvas `#F2F1F6`, ink `#14121C`, dark `#0E1020`, soft text `#9C9DB2`, brand purple `#7E57C2` (wipe gradient down to `#3E2479`).
- Fonts: **IBM Plex Sans Arabic** 400–700 for Arabic (`npm pack @fontsource/ibm-plex-sans-arabic`) and **Inter** 400–800 for Latin and digits (`@fontsource/inter`). Old cards need `@fontsource/noto-sans-arabic` in `old/fonts/`. The font stack is `Inter,Plex`. Wait for `document.fonts.load` of every weight before `ready`.
- All on-screen text is Modern Standard Arabic, RTL, right-anchored at 80–90 px from the edge. Never letter-space Arabic. The purple square (size ≈ 0.15 × font size) sits at the end (left) of the latest word.
- Headers: small line 30 px soft color plus big line 66 px at the top right, with a 14 px square.

### Scene list (times in seconds on the 31.16 s track)
1. 0–1.84 light: the "Turbo" wordmark (Inter 800, 300 px) fills with purple liquid (a clip-path wave polygon rising from 0.34 to 1.84). Small header «نظام نقاط البيع», subline «نُدير مطعمك بسرعة» at 0.84.
2. Purple dome wipe: in 1.84→2.34 (dome edge rises), out 2.34→2.84 (bottom dome edge rises and reveals).
3. «أهلاً» pops at 2.84 (330 px, spring scale 0.75→1), the square drops in. 3.34–3.7 it shrinks into line 1, then words stack: «نحن» 3.84, «Turbo POS» (purple, Inter) 4.34, «لإدارة» 4.59, «المطاعم» 4.84; the square hops to each new word.
4. 5.09 «نُدير», 5.34 «مطعمك» as an outline (`-webkit-text-stroke`) that fills right→left (5.4–5.84), 5.84 «بالكامل.», 6.09–6.45 shrinks into the header «نُدير / مطعمك».
5. Modules carousel with faint crosshair guide lines: icon 180 px + name 104 px + square, index «01 الكاشير» at the bottom left. Items on 6.59, 7.09, 7.59, 8.09, 8.59, 9.09, 9.34: الكاشير، الطاولات، شاشة المطبخ، التوصيل، الطلب أونلاين، المخزون، التقارير. Each one blurs out as the next blurs in.
6. 9.59 purple box «Turbo POS» pops in, pulses on the drum roll (9.84, 10.09), and at 10.34 floods the whole screen (10.34–10.7) while turning dark. From here the background is dark.
7. **Live screen cards** 10.59–16.59, header «نبني لك / تجربة بيع أسرع». 6 cards, 980×700, radius 28, centered at y≈1010. Whips on 10.84, 11.84, 12.84, 13.84, 14.84, 15.84, then out at 16.59, so each card holds 1 s (Habib asked for this focus). Card x comes from `steps()` springs (w 21, z 0.92). Horizontal blur `stdDeviation = |velocity| × 0.012 × pitch` (cap 60) only while moving. Captions «01 شاشة الكاشير» … under the cards. Cards: order build, kitchen changes, kitchen screen, payment, sales stats, hourly chart.
8. Stacking words 16.59–19.84, header «نغطي / كل خطوة». A new word every 0.5 s (Habib: faster here): «استقبال» 17.09, «تحضير» 17.59, «محاسبة» 18.09, «متابعة» 18.59, «نمو» 19.09. The newest is 160 px white; older ones shrink to 50 px soft and stack above.
9. Dot grid on the canvas, 20.09–22.84 (the densest part of the track). Levels at 20.09, 20.59, 21.09, 21.59, 21.84, 22.09: pitch 640/2^L, new squares ripple out from the center, one purple marker square, center cell left empty. Counter box counts 2 → 8 → 32 → 128 → 512 → 2,048 «طلب», then at 22.59 shows «بلا حدود» with «طلبات · أصناف · فروع».
10. 22.84 (the music drops) to 27.84: a wall of animated screens rotated −14°, zoomed 1.5→1. **Rows step sideways on every beat** (23.095 + 0.5k), with alternate rows going opposite ways (297 px per beat). The bottom fades to dark. Text «كل ما يحتاجه مطعمك،» 24.59, «في نظامٍ واحد» 25.09.
11. «Turbo POS» types in Inter 800 170 px, one letter every 0.19 s from 27.84, with the purple square as caret. Subline «نظام نقاط البيع للمطاعم والمقاهي», then `turbo_logo_dark_mode.png` at the bottom.
12. Purple wipe 30.59→30.84→31.16 reveals frame 0 again, so the video loops.

### Beat sync (the part Habib cares about most)
1. Run `python3 -I beats.py track.mp3`. For the approved track: 120 BPM, 8th grid = 0.095 + 0.25k, strong hits 0.84, 2.84, 3.34, 5.09, 5.84, a roll 8.84–10.34, 12.84, 14.09–15.34, a dense block 20.09–22.59, then near-silence 22.84–30.6.
2. Snap every reveal, whip, grid level and letter onto grid slots, and put scene changes on the strongest hits.
3. `ACC` lists the accent times. On each one, `#L`, `#F` and the canvas get a zoom punch `scale(1 + 0.018·e^(−9Δt))`. The wall beats are in `ACC` too.
4. Use the track as the only audio (no extra sound effects). Make the video length equal the track length (`T`, frames = `T × 60`).

### Animated screens = the Format A engine, locked to the beat
- Habib rejected still screenshots and also pasted video clips. Each card is an `<iframe src="old/index.html" 1440×1440>`, scaled 0.6806 and shifted up 140 px. Every frame the parent calls `iframe.contentWindow.seek(OLD0[i] + (t − S5K[i] − 0.005))`. That is real speed, so Format A's 120 BPM grid (its clicks are on multiples of 0.25 s) lands on the track's grid.
- `OLD0 = [7.0, 9.0, 10.5, 12.75, 16.25, 17.25]` (order build, «تغييرات الطلب», kitchen ticket #42, «الحساب», stats, hourly chart). Keep each value a multiple of 0.25 so the phase holds.
- iframes need same-origin access: serve the build folder with `python3 -m http.server 8123 --bind 127.0.0.1` and open `http://127.0.0.1:8123/index.html`. `file://` blocks it. `window.ready` waits for each iframe's own `ready`.
- Wall tiles (≈30) are too many for iframes, so they use frames of the Format A video (`turbo-pos-motion-1440.mp4`, 20 s, in the SaaS POS project files): `ffmpeg -i turbo-pos-motion-1440.mp4 -vf scale=480:480 -q:v 5 clip/S/%04d.jpg` (frame = round(ct × 60) + 1). Each tile loops one segment of `WSEG` with phase `u = t − 0.345 + k·0.5`, so the clicks stay on beat. If that video is missing, render Format A from `old/` first.
- Hide the cards (`display:none`) outside scene 7.

### Build and render
1. Copy `source-reel/` to a build dir (e.g. `/tmp/mv2`). Add `fonts/` (Plex + Inter), `old/fonts/` (Noto Sans Arabic + Inter), `clip/S/` and the track. Start the http server there. `render.js` and `snap.js` open `http://127.0.0.1:8123/index.html`.
2. Check stills before rendering: `node snap.js 1.0,2.9,4.7,... outdir`, then a contact sheet. Fix overlaps such as a header drawn twice (scene 4 → 5 hand-off at 6.45), cramped words or broken Arabic joining.
3. Render 4 workers: `for i in 0 1 2 3; do node render.js $i 4 60 frames & done; wait` (about 2 minutes). `render.js` awaits `img.decode()` after each `seek`. Set its frame count to `T × fps`.
4. Encode with the track: `ffmpeg -framerate 60 -i frames/f_%06d.jpg -i track.mp3 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -af apad -t <T> -movflags +faststart out.mp4`.
5. Check stills with `-ss` before `-i`, then deliver into the SaaS POS project files `pos-motion-video/`. Never overwrite an approved file: use a new name.

### For a new song or a new reference
- Run `beats.py`, then remap the scene table above onto the new track's sections: a calm intro for scenes 1–4, a groove for modules and cards, the busiest part for the dot grid, and the drop or outro for the wall and the logo. Keep the holds: about 1 s per screen card, 0.5 s per stacked word.
- If the song is not 120 BPM, set the iframe playback rate to `newBPM / 120`, and keep `OLD0` on that grid.
- Change words and modules freely, but keep them in فصحى.
