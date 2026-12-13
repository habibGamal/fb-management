---
name: "turbo-pos-motion-video"
description: "Make a Dribbble-style UI motion video (one morphing shape, cursor, springs, 120 BPM, seamless loop) of Turbo POS restaurant screens. Use when Habib asks for a POS motion/promo video."
---

# Turbo POS motion video

A silent-UI promo loop of Habib's restaurant POS (repo habibGamal/ai_rewrite_turbo_restaurant, app in `larament/`). One shape never cuts: it morphs (size, radius, color) into each real POS component while its content swaps with a short blur. A cursor (finger tap on the kitchen screen) drives every change. The camera zooms so each state fills the frame. The last frame equals the first frame.

The working source of the approved version lives in the project folder `/mnt/project-files/pos-motion-video/`:
- `source/index.html`, `source/timeline.js` (all states, cursor, camera, pacing), `source/icons.js`, `source/audio.py`, `source/render.js`
- `refs/01..11*.png`: real screenshots of every screen
- `prompt.md`: the beat-grid brief
- `turbo-pos-motion-1440-v4.mp4`: the version Habib approved

Start from that source. Do not rebuild it from scratch.

## Habib's preferences (learned the hard way)
- Pacing: the first 20 s version was a bit too fast, and 40 s was far too slow. He approved **v4: original speed, with only the detailed scenes slowed slightly (×1.25–1.5)**. Simple scenes (login, toasts, buttons, popconfirm) stay fast. Ask which scenes to slow; never slow everything.
- **No motion blur.** Blending 4 subframes (ffmpeg tmix) caused ghosted copies of text, numbers and camera pans, and he disliked it. Render one sharp frame per video frame (SUB=1).
- Use the real UI only: exact Arabic labels from the code (keep the app's spelling, e.g. «انهاء الطلب», «الاجمالي»), real colors, Ant Design Outlined icons. All UI text is Modern Standard Arabic, RTL. Chat with Habib in simple English.

## Real design tokens
- Cashier (Ant Design 5): primary purple `#7E57C2` (`resources/js/theme/cashierTheme.ts`), canvas `#F9FAFB`, white cards with border `#E5E7EB` and radius 8–12, product tiles navy `#1E293B` with white bold text, green ribbon «تحت التشغيل» `#52C41A`, price tag `#F6FFED`/`#52C41A`.
- KDS (dark): tokens in `resources/js/Components/Kitchen/kdsTokens.ts`. Page `#090C12`, card `#141B27`, radius 16, blue strip `#3B82F6`, «جديد» `#34D399`, «تم الاطلاع» amber `#F59E0B`, «تم» green `#16A34A`, qty chip `#253349`.
- Admin reports (Filament): blue `#3B82F6`, red «إغلاق اليوم», stat cards, Chart.js bar + line chart «أداء المبيعات حسب الساعة».
- Prices: «150.0 ج.م» on cashier screens (`formatCurrency`), «504.00 جنيه» on reports.
- Fonts: the app has no Arabic webfont. Use Noto Sans Arabic for Arabic and Inter for digits, with tabular numbers. Get them with `npm pack @fontsource/noto-sans-arabic @fontsource/inter`.
- Icons: `npm pack @ant-design/icons-svg`, then turn the needed `lib/asn/*Outlined.js` files into inline SVG strings (icons.js).
- Logo: `larament/public/images/turbo_logo.png`.

## Scene list of the approved video (story time on a 20 s, 120 BPM grid)
Badge login (dots fill) → «النقود المتوفرة» 500 → «بداية الوردية» → order-type tabs with a liquid indicator → «إضافة طاولة جديدة» → table 7 → «عدد الأفراد» 4 → order screen (categories, dishes كباب لحمة ×2 / فراخ مشوية / حمص شامي, stepper, totals) → «تغييرات الطلب» → «حفظ وطباعة في المطبخ» → toast → dark KDS ticket #42 (ack, tick items, «تم») → «انهاء الطلب» → payment «الحساب» 504.0 (radio, «المبلغ كامل», spinner, check) → «تم إنهاء الطلب بنجاح» → «طلب أونلاين جديد» → web order «قبول الطلب» → stats → hourly chart with tooltip → «انهاء الشيفت» → popconfirm → «النقدية الفعلية» 1004 → back to badge login.

## How the engine works (timeline.js)
1. `seek(t)` computes every style from time. There are no CSS transitions, no timers, and no state carried between frames.
2. Springs are closed-form step responses `S(t, w, z)`. A property that changes many times is a **cyclic** sum of springs (`cyc(keys, t)`), which includes the previous cycle's tail, so the loop is pixel-identical. Check this by diffing frame 0 against frame T.
3. `G` holds each state's geometry and colors, and `SEQ` holds the entry time of each state. `R.<state>(lt)` renders the content with absolute positions (local time `lt`). Layers cross-fade with blur and keep their own enter and exit timing.
4. Cursor: `CLICKS` = [time, state, x, y, touch?] in content coordinates of that state. Each move starts at max(previous click + 0.04, click − 0.4), with spring w≈22. Run `chk.js` (seek to each click and measure the cursor-to-target distance) and keep every miss under ~25 px.
5. Camera: the default scale is min(1.9, 1160/W, 1080/H). The order screen gets extra pan/zoom keys toward the area being used. The cursor counter-scales by 1/cam.
6. Pacing: `SEGS = [[storyStart, storyEnd, slowFactor], ...]` maps real time to story time, so one scene can be slowed without touching the others. `WK` sets spring speed in story time (1.0 is the original feel). `window.EVENTS` are converted to real time with `toReal`.
7. Two-edge springs (leading edge faster than trailing) for the tab indicator and the payment radio dot.
8. Numbers count up from spring values, rounded, with tabular digits. Clamp anything that must not overshoot (e.g. remaining amount ≥ 0). Never animate letter-spacing on Arabic. Never use will-change.

## Audio (audio.py)
The cloud proxy blocks Mixkit, so the music is synthesized with numpy: 120 BPM, kick / clap / hats, bass, pad and a 16th-note arpeggio. The chord list must cover a whole number of bars equal to the real length (T/2 bars) and resolve back to Am. UI sounds (click, tap, key, badge scan/beep, cash drawer, receipt and kitchen printers, kitchen bell, notify, chime, whoosh) are placed so each sound's measured peak lands on its event time. Render two cycles and keep the second, so sound tails wrap across the loop. If Habib gives a song, use it instead: detect the beat with numpy and start on a downbeat.

## Render steps
1. Put fonts in `fonts/`, plus `icons.js`, `turbo_logo.png`, `index.html` and `timeline.js`, in one folder.
2. Run `node getev.js` to dump `window.EVENTS`, then `python3 audio.py` to write `audio.wav`.
3. Before the full render, snapshot one frame per beat (`snap.js`), make a contact sheet, and compare it with `refs/`. Fix anything off the grid, cramped, with a wrong label, or with broken Arabic joining.
4. Full render: 3 parallel Playwright workers `node render.js <i> 3 60 1 frames/`, at 1440×1440 JPEG q93, one frame per video frame. 22 s takes about 1 minute.
5. Encode: `ffmpeg -framerate 60 -i frames/sub_%06d.jpg -i audio.wav -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4`.
6. Check stills with `-ss` before `-i`, then deliver the MP4 from `/mnt/project-files/pos-motion-video/`.

## Refreshing real screenshots (only if the UI changed)
In a cloud session:
1. Run `bash larament/scripts/cloud-setup.sh`, then `npm ci && npm run build`.
2. Set `.env` to `DB_CONNECTION=sqlite` with a /tmp file. Run `migrate --seed`, then the Category, Printer and Product seeders.
3. Open the inventory day with `app(InventoryDailyAggregationService::class)->openDay()`.
4. Serve with `php -S 127.0.0.1:8000 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php` from `public/`. Never use `artisan serve`.
5. Log in with Playwright as admin@example.com / password. Restore `.env` afterwards.

## Variants to offer
- 9:16 for Reels: same timeline, 1080×1920 viewport, and re-frame the camera.
- Swap in Habib's own song.
- Change the slow factor of one scene in `SEGS`.