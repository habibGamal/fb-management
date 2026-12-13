---
name: turbo-pos-motion-video
description: Make a Dribbble-style UI motion video (one morphing shape, cursor, springs, 120 BPM, seamless loop) of Turbo POS restaurant screens. Use when Habib asks for a POS motion/promo video.
---

# Turbo POS motion video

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

## Variants to offer
- 9:16 for Reels: same timeline, 1080×1920 viewport, and re-frame the camera.
- Swap in Habib's own song.
- Change one scene's slow factor in `SEGS`.
