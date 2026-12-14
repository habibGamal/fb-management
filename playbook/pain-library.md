# Pain library: where real scenes come from

An idea is only as good as its scene. A scene is **one real moment** in a
restaurant owner's day: who did what, when, and how much it cost. The scenes
themselves live in `idea-axes.yml` (`scenes:`), so `scripts/ideas.py` can sample
them. This page is how to find new ones, check them, and where the current ones
come from.

## The scene test (all five, or it's not a scene)

1. **Filmable:** you can picture the moment (the drawer, the paper ticket, the
   phone call at 2 am). "Bad inventory management" is not a scene.
2. **A person:** the cashier, the chef, the delivery driver, the partner, the customer.
3. **A number:** EGP, kilos, minutes, orders. Real (with a source) or a stated
   example calculation; never an invented statistic.
4. **Only a restaurant:** if it could be about any business, drop it.
5. **Turbo ends it:** a real feature in `features.md` shows or prevents it. The
   feature comes **last**; never start from a feature and invent a pain for it.

## Where to look (weekly, Friday, 20 min)

| Source | How | What to take |
|---|---|---|
| Our own comments and DMs | `python scripts/insights.py --comments 7` | Exact wording of a real owner's question: the best hook there is |
| Egyptian news on restaurants | WebSearch in Arabic: `أصحاب المطاعم` + this week's topic (أسعار اللحوم، الزيت، طلبات، عمولة، الإيجار) | Real numbers with a date and a link (e.g. today's كندوز price) |
| Restaurant-consulting creators | WebSearch `restaurant_clinic` / `مطاعم` consultants on TikTok/YouTube (titles and descriptions only) | Recurring problems owners ask them about |
| POS / restaurant blogs in Arabic | WebSearch `عجز الدرج`, `هالك المطبخ`, `فود كوست` | Concrete leak mechanisms (how the 80 EGP disappears) |
| The product's own support side | Product repo `docs/guide/faq.md` and `CHANGELOG.md` "Fixed …" lines | What real users of Turbo got stuck on |
| Season | `calendar.md` season table | Ramadan iftar rush, Eid meat prices, summer delivery |

Facebook groups for restaurant owners can't be read from a cloud session. If
Habib forwards screenshots or posts from groups he's in, they're the richest
source: turn each into a scene and note "Habib, group post, date".

Add each new scene to `idea-axes.yml` with a `source` key, and add the source here.
Re-check any price or statistic older than 3 months before using it on screen.

## Sources behind the current scenes (checked 2026-12-14)

| Key | Source | What it says |
|---|---|---|
| `luqmah` | [luqmahpos.com/blog/cash-drawer-variance](https://luqmahpos.com/blog/cash-drawer-variance) | Drawer-shortage mechanisms in EGP: removing an item after payment, cancelling a paid invoice, fake discounts, delivery fees counted wrong; worked example 8,200 cash sales, 500 float, 300 cash refunds, 450 expenses, 275 driver fees → expected 7,675, counted 7,600, real shortage 75 (600 if you only count sales, "and an honest cashier gets accused") |
| `alcashier` | [alcashier.com: الأخطاء الخفية التي تدمر هوامش ربح المطاعم](https://alcashier.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%B7%D8%A7%D8%A1-%D8%A7%D9%84%D8%AE%D9%81%D9%8A%D8%A9-%D8%A7%D9%84%D8%AA%D9%8A-%D8%AA%D8%AF%D9%85%D8%B1-%D9%87%D9%88%D8%A7%D9%85%D8%B4-%D8%B1%D8%A8%D8%AD-%D8%A7%D9%84%D9%85/) | Fake discounts for friends and family, unrecorded orders, invoice manipulation; small items (bread, drinks, packaging) adding up; food cost 28–35% of sales |
| `enterprise` | [Enterprise: delivery apps a "modern day mafia"?](https://enterprise.press/?p=154192) | Talabat charges Egyptian restaurants 15–25% commission per order |
| `ahlmasr` | [Ahl Masr, 2021-09-09](https://ahlmasrnews.com/news/technology/1233695/) | Owner of Abu Hamza / Bilal / Halima restaurants: 35% of app orders get complaints, orders arrive partly eaten, the app doesn't compensate so restaurants send replacement orders at their own cost (2021: say "اشتكى صاحب سلسلة مطاعم", not as current news) |
| `banker` | [banker.news, Dec 2026](https://www.banker.news/165515) | الكندوز 443 جنيه، البتلو 497 جنيه the kilo |
| `egyptianstreets` | [Egyptian Streets, 2026-02-18](https://egyptianstreets.com/2026/02/18/egyptian-restaurants-struggle-to-survive-as-preparation-lags-behind/) | Industry estimate: up to 60% of Egyptian restaurants fail in year one; rent should be 10–18% of revenue; margins 5–15% |
| `approved_reel` | Habib's approved recipe reel (demo data) | Kebab sold 3,300, earned 22 |
| `math` | Our own example calculation, shown as such | e.g. 30 g × 200 sandwiches = 6 kg × 443 = 2,658 EGP |
| `common` | Widely reported situation, no single source | Use as a story ("بيحصل كتير إن…"), never as a statistic |
| `season` | Calendar | Ramadan, Eid, summer |
