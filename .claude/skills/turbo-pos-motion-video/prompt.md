<inputs>
Ask me only for: my logo as SVG, and a royalty-free song around 120 BPM (e.g. Mixkit, free for commercial use).
The colors, fonts, screens and Arabic labels below are fixed: they come from the real product. I will attach reference screenshots named 01-badge-login.png … 11-admin-topbar-cmdk.png. Match them; do not invent new UI.
</inputs>

<product>
Turbo POS for restaurants. The video follows one real dine-in order through the real screens: badge login, start shift, the cashier home with order-type tabs, new table + guest count, the order screen, send to kitchen, the kitchen screen (KDS), payment, a new online order, the day report, and closing the shift.
All UI text is Modern Standard Arabic, right-to-left, copied exactly as written below (keep the app's own spelling, e.g. «انهاء الطلب» without hamza, «الاجمالي»). Numbers use Western digits. Prices are shown as the app shows them: «150.0 ج.م» on cashier screens, «504.00 جنيه» on reports.
</product>

<design-system>
Rebuild the real components (Ant Design 5 look on the cashier, Filament look on reports). Do not restyle them.
- Canvas: light gray #F9FAFB. Cards: white, 1px #E5E7EB border, radius 8, very soft shadow.
- Accent (cashier primary): purple #7E57C2. Used for primary buttons («حفظ», «انهاء الطلب», «تم», «دخول», «بداية الوردية»), the selected category chip, the active tab text, radio dots and the «إضافة طاولة جديدة» tile.
- Product tiles: dark navy #1E293B, white bold text, radius 6, in a 4-column grid.
- Order lines: white card with product name, ⊖ [qty] ⊕ stepper, price on a light-green tag (#F6FFED bg, #52C41A text), and three small icon buttons: edit (purple filled), % (outlined), delete (red filled).
- Status ribbon: green ribbon «تحت التشغيل» on the top-left corner of the order header and table cards.
- Success toast: white pill at top center with a green check, e.g. «تم حفظ الطلب بنجاح».
- Kitchen screen (KDS) is dark: page #090C12, card #141B27, radius 16, blue top strip #3B82F6, green badge «جديد» #34D399, quantity chips #253349, amber button «تم الاطلاع» #F59E0B with dark text, green button «تم» #16A34A.
- Reports (admin): white stat cards, radius 12, primary blue #3B82F6, red button «إغلاق اليوم», blue button «الكاشير», search field with «META+K» hint, sidebar on the right.
- Icons: Ant Design Outlined set only (home, shopping, car, mobile, bank, printer, edit, user-add, team, percentage, save, check-circle, clock, bell). One stroke weight everywhere.
- Font: Noto Sans Arabic (closest free match to the screenshots); tabular digits for every number.
</design-system>

<direction>
Dribbble-level UI motion. One shape, never cut: every state is the same element morphing its size, radius and color while its content swaps with a short blur. The shape changes into the real components above (card → button → modal → tile → order line → dark KDS card → payment modal → toast → stat card → chart → field). A cursor drives every change with real clicks, taps and drags; on the KDS use a finger tap. The camera zooms so each state fills the frame. RTL everywhere: the cursor enters from the right, lists build right to left, tab indicators move right to left. Springs everywhere, a tiny overshoot at most. The last frame is the first frame, so it loops.
Banned: bouncy easing, particle bursts, glows, gradients on UI chrome, mismatched icon strokes, dead time, food stock photos, any color or label not in this brief, anything that looks like a template.
</direction>

<structure>
120 BPM, 10 bars (20 s), something happens on every beat. Format: bar.beat → state → action → sound.

Bar 1 · Badge login (ref 01)
1.1 Card «الدخول لنقطة البيع بالبادج» with the field «امسح البادج أو اكتب الرقم السري» → cursor enters from the right → soft tick
1.2–1.4 The field fills with dots, one group per beat (badge scan) → scanner beep on 1.4
Bar 2 · Start shift → home (refs 02, 03)
2.1 Button «دخول» presses; the card morphs into «النقود المتوفرة» → click
2.2 Digits type «500» → three key taps
2.3 «بداية الوردية» presses → cash drawer pop
2.4 Card widens into the tab bar «صالة · تيك أواي · دليفري · طلبات · شركات» with icons; the active indicator lands on «صالة» → whoosh
Bar 3 · New table + guests (refs 03, 04)
3.1 The purple tile «إضافة طاولة جديدة» (big + icon) grows in → tap
3.2 It becomes the modal «الطاولة»: «رقم الطاولة» types «7», «إضافة» → tap
3.3 Modal morphs into «عدد الأفراد»: a 4×2 grid 1–8; «4» highlights → tap
3.4 «فتح الطلب» → the modal stretches into the order header «صالة - 7 > طلب رقم 42» with the green ribbon «تحت التشغيل» → whoosh
Bar 4 · Build the order (ref 05)
4.1 Category chips; «الطعام الرئيسي» fills purple → tap
4.2 Dark tile «كباب لحمة» → tap; the tile shrinks and slides into an order line under «تفاصيل الطلب», price tag «150.0 ج.م» → pop
4.3 ⊕ on the stepper: 1 → 2, price counts 150.0 → 300.0 ج.م → tap
4.4 «فراخ مشوية» (120.0) and «حمص شامي» (30.0) drop in as lines on the off-beat and beat → two pops
Bar 5 · Send to kitchen (ref 06)
5.1 «حفظ» presses → tap
5.2 The lines fold into the modal «تغييرات الطلب»: columns «المنتج · الكمية السابقة · الكمية الجديدة · التغيير», rows build top to bottom with green tags +2, +1, +1 → three ticks
5.3 «حفظ وطباعة في المطبخ» → tap
5.4 Toast «تم إرسال التغييرات للمطبخ»; header gains a blue tag «(0 من 3)» → kitchen printer chirp
Bar 6 · Kitchen screen (ref 08)
6.1 The toast drops into a dark KDS card: «#42» + green «جديد», «صالة · طاولة صالة - 7», timer «00:20» counting, «الهدف 10د», blue strip → kitchen bell
6.2 Finger taps «تم الاطلاع» (amber); the «جديد» badge leaves → tap
6.3 Three item checkboxes tick on the 8th notes; «تجهيز الأصناف 0 / 3» counts to «3 / 3» and turns green → three ticks
6.4 Green «تم» → card slides out and morphs back to light → done chime
Bar 7 · Payment (ref 07)
7.1 Order header shows green tag «جاهز»; «انهاء الطلب» presses → tap
7.2 Modal «الحساب»: rows count up together: «المجموع 450.0 ج.م», «الخدمة 54.0 ج.م», «الخصم 0.0 ج.م», «الاجمالي 504.0 ج.م» → soft roll
7.3 Radio «كاش / فيزا / فيزا طلبات»: the dot slides from «فيزا» to «كاش»; «المبلغ كامل» fills «504» and «المبلغ المتبقي : 0.0 ج.م» → tap
7.4 «تم» → button morphs into a spinner, then a check; toast «تم إنهاء الطلب بنجاح» → cash drawer + receipt printer
Bar 8 · Online order (cashier notification)
8.1 The toast shrinks into a top-left notification with a blue bell: «طلب أونلاين جديد» → notification sound
8.2 It expands: «رقم الطلب: 43», «نوع الطلب: اونلاين دليفري», «الإجمالي: 285 جنيه», small button «عرض الطلب» → tap
8.3 It opens into the web order card; «قبول الطلب» → tap
8.4 Popconfirm «هل أنت متأكد من قبول الطلب؟» → «نعم» → toast «تم قبول الطلب بنجاح» → confirm tick
Bar 9 · Day report (refs 09, 10)
9.1 The toast morphs into the admin stat card «المبيعات · 504.00 جنيه · إجمالي المبيعات المكتملة» → whoosh
9.2 Two more cards split from it: «النقود المدفوعة كاش · 504.00 جنيه» and «متوسط الفرد · 126.00 جنيه · 4 فرد في 1 طلب»; numbers count up → soft roll
9.3 The cards merge into the chart «أداء المبيعات حسب الساعة»: blue bars draw from the baseline, the green line draws on top → rising tone
9.4 Cursor hovers the tallest bar; tooltip «21:00 · المبيعات (ج.م) 504» → soft tick
Bar 10 · Close the shift → loop (refs 03, 11)
10.1 The chart collapses into the cashier button «انهاء الشيفت» → tap
10.2 Popconfirm «هل انت متأكد؟» → «نعم» → tap
10.3 Modal «انهاء الشيفت», field «النقدية الفعلية» types «1004» → key taps
10.4 «تم» presses; the modal shrinks back into the badge card from 1.1, same position, size and cursor speed → loop seam
</structure>

<build>
1. One HTML file, square 1440x1440 (also export 1080x1920 by re-framing the camera, same timeline). Every style is computed from time inside seek(t): no CSS transitions, no timers, no state carried between frames. Set dir="rtl" and lang="ar" on the root.
2. Springs are closed-form step responses. A value that changes target many times is the sum of one spring per change, so it stays a pure function of time.
3. The tab indicator and the payment radio dot have two edges on different springs, so the leading edge stretches ahead of the trailing one.
4. Drags and taps are direct manipulation: while the cursor is held, the value comes from its position; on release it springs back from wherever it was.
5. Counting numbers (prices, totals, the KDS timer, report cards) are rounded from the spring value with tabular digits, so they never jitter in width. Keep the app's formats: «300.0 ج.م», «504.00 جنيه», «00:20».
6. Analyze the song with numpy for the beat grid and start on a downbeat. Place every UI sound (tap, badge beep, cash drawer, receipt printer, kitchen printer, kitchen bell, notification) by its measured peak.
7. Render with Playwright: 4 subframes per frame, blended with ffmpeg tmix for motion blur at 60fps.
8. Before the full render, render one frame per beat and lay them next to the matching reference screenshot. Fix anything off the grid, cramped, hard to read, with a wrong label or color, or with broken Arabic letter joining.
</build>

<gotchas>
Never put will-change on anything the camera scales or the text renders blurry. Never animate letter-spacing on Arabic text; it breaks the joined letters. Text that swaps inside a morphing container needs its own enter and exit timing or it overlaps. The KDS is the only dark scene: cross-fade the canvas from #F9FAFB to #090C12 and back on the beat, never a hard cut. Load fonts and wait for document.fonts.ready before the first frame. Make the last frame identical to the first, cursor position and speed included, or the loop stutters.
</gotchas>

<start>
Ask me for the inputs, then show me the state list on the beat grid (bar.beat → state → cursor action → sound) next to the reference screenshot for each bar before you write any code.
</start>
