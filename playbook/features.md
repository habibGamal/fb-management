# Turbo POS feature map (fuel for ideas)

Source of truth is the product repo `habibGamal/ai_rewrite_turbo_restaurant`:
the Arabic user guide in `docs/` (`start/`, `guide/`, `admin/`, `integrations/`),
`CHANGELOG.md` (new features land under "Unreleased") and the app in `larament/`.
Keys match `playbook/idea-axes.yml`.

**Claim rule:** the user guide is enough to *pick* an idea. Before a reel or
carousel *states* something, confirm it in the guide page named here, and for
reels also in the running app (see the `turbo-pos-reel` skill, step 1). Features
marked "support-enabled" are off by default and turned on by Turbo's support;
say "متاحة" not "موجودة عند الكل".

Screens: `motion-refs` = real screenshots in
`.claude/skills/turbo-pos-motion-video/refs/` (cashier, KDS, payment, today
report, hourly chart). Anything else needs a fresh capture (see the motion skill,
"Refreshing the real screenshots").

| Key | Feature (Arabic UI words) | Guide page | Notes / screens |
|---|---|---|---|
| cashier_speed | شاشة الكاشير، تبويبات أنواع الطلبات، طاولات، صالة/تيك أواي/دليفري | guide/cashier.md | motion-refs 03–05 |
| guests | عدد الأفراد ومتوسط صرف الفرد | guide/guests.md | motion-refs 04; «متوسط الفرد» in today report |
| order_changes | «تغييرات الطلب»، «حفظ وطباعة في المطبخ» | guide/cashier.md, kitchen.md | motion-refs 06 |
| kitchen_print | طباعة المطبخ حسب محطة كل فئة | guide/kitchen.md, admin/products.md | |
| kds | شاشة المطبخ: جديد ← تم الاطلاع ← تم، عدّاد وقت | guide/kitchen.md | motion-refs 08 |
| captain_mode | وضع الكابتن: تابلت مشترك في الصالة | guide/captain-mode.md | support-enabled |
| shift_cash | بداية الوردية، النقدية المتوقعة، انهاء الشيفت، العجز/الزيادة | guide/shifts.md | motion-refs 02; formula in the guide |
| expenses | مصروف من تبويب «مصاريف» ينقص نقدية الدرج | admin/expenses-revenues.md | |
| credit | الدفع الآجل وتحصيل الباقي | guide/payment.md | |
| customers | العملاء بالتليفون، طلبات كل عميل، التوصيل | admin/customers-delivery.md | |
| fees | رسوم إضافية (تغليف، خدمة، حجز) | guide/fees.md | support-enabled |
| equipment | المعدات بالوقت: شيشة، بلايستيشن، بلياردو | guide/equipment.md | support-enabled; cafés |
| web_orders | طلبات الموقع تصل للكاشير بتنبيه، «قبول الطلب»، موقع طلبات خاص | guide/web-orders.md, integrations/website.md | motion-refs (online order scene) |
| recipes | مكونات المنتج (الريسبي) وتكلفته من المخزن | admin/products.md, admin/inventory.md | shown in the approved recipe reel |
| product_profit | أداء المنتجات: المبيعات، التكلفة، الربح لكل صنف | admin/reports.md | approved recipe reel |
| cost_history | سجلات تغيير التكلفة | admin/reports.md | approved recipe reel |
| products_report | تقرير أداء المنتجات والفئات، هامش الربح | admin/reports.md | |
| stocktaking | الجرد، الجرد الأعمى (بدون رؤية رصيد السيستم) | admin/inventory.md | blind count is new (CHANGELOG) |
| waste | الهالك | admin/inventory.md | |
| stock_report | تقرير المخزون، حركة صنف، كشف حركة صنف | admin/reports.md | |
| transfers | تحويلات بين المخازن، صرف مخزني | admin/inventory.md | |
| today_report | تقرير اليوم: المبيعات، الأرباح، النقدية، متوسط الطلب | admin/reports.md | motion-refs 09 |
| shift_report | تقرير الوردية، تقرير فترة، سجل أنشطة الوردية | admin/reports.md | |
| period_compare | مقارنة الأيام والفترات | admin/reports.md | |
| peak_hours | أداء المبيعات حسب الساعة / ساعات الذروة | admin/reports.md | motion-refs 10 |
| channels_report | أداء القنوات (صالة، تيك أواي، دليفري، موقع) | admin/reports.md | |
| cashier_commission | تقرير عمولات الكاشير | admin/reports.md | |
| excel_export | تصدير Excel لكل التقارير | admin/reports.md | |
| permissions | المستخدمون والأدوار والصلاحيات: «إلغاء الطلبات»، «تطبيق خصم على الطلبات والأصناف»، الخصم لكل نوع طلب | admin/users.md | |
| discount_by_type | «الخصم حسب نوع الطلب» | admin/users.md, CHANGELOG | new |
| item_changes | «تعديلات وحركات الأصناف للكاشير»: كل صنف اتشال أو كميته قلّت بعد الحفظ، الكمية قبل وبعد، القيمة، الوقت، مع تصدير | admin reports (CashierItemChangesTableWidget) | verify the screen and who sees it before claiming |
| audit_log | «سجل التعديلات»: كل تعديل حساس (مصروفات، إيرادات، حذف رسوم، حذف منتج) مين ومتى وليه، ولا يمكن تعديله أو حذفه | admin/expenses-revenues.md | verify the screen first |
| tax_rules | قواعد ضرائب لكل فئة ونوع طلب | admin/tax-rules.md | |
| tax_report | تقرير الضرائب | admin/tax-report.md | |
| platform | المنصة المركزية: تقارير كل الفروع من مكان واحد | integrations/platform.md | |
| ai_assistant | المساعد الذكي: اسأل ChatGPT/Claude/Gemini عن مبيعاتك (قراءة فقط) | admin/ai-assistant.md, integrations/mcp.md | strong "wow" angle, never shown yet |

Retail-only features (barcode instant sale, labels, sizes/colors) exist too
(`guide/instant-sale.md`, `labels.md`, `admin/variants.md`). Keep them out of
restaurant content.

## Keeping this current

Weekly (see `daily-run.md`, Friday): read `CHANGELOG.md` "Unreleased" in the
product repo. A new user-facing feature becomes a row here, a key in
`idea-axes.yml` (`features`, plus the scenes it solves) and, if a real scene
fits it, an idea in `idea-bank.md`.
