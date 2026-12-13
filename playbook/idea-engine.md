# Idea engine: endless Turbo POS ideas that mix the three formats

Goal: never run out of ideas, never repeat ourselves, and keep every idea on the
one thing that works for this page: **a restaurant owner's money pain, solved in
the real Turbo POS** (see `docs/performance.md`, lessons 2 and 4).

## 1. The idea atom

Every idea is one atom with six parts. Fill all six or it isn't an idea yet.

| Part | Question | Example |
|---|---|---|
| Pain | What costs the owner money, time or trust? | الكباب بيبيع كتير ومش بيكسب |
| Proof number | Which number in EGP/minutes makes it hurt? | باع بـ 3300 وكسب 22 جنيه |
| Feature | Which real Turbo screen ends the pain? | الريسبي + أداء المنتجات |
| Persona | Whose restaurant is this? | كبابجي في وسط البلد |
| Hook | How do the first 3 seconds stop the thumb? | رقم صادم + «بس!» |
| Format + frame | explainer / motion / carousel × story / math / checklist / howto / compare / flow | explainer × story |

Numbers are demo or illustrative unless a real report shows them. Say so in the
production notes, never claim a real client.

## 2. Where atoms come from (run in this order, daily step 4)

1. **The generator.** `python scripts/ideas.py -n 6` samples weighted
   combinations from `idea-axes.yml` that aren't in the bank yet. Pains × features
   × personas × hooks × frames × formats is tens of thousands of combinations, and
   the weights move every week, so it never runs dry. Keep only combos where you can
   write a hook line in Egyptian Arabic that you'd stop for. Discard the rest; don't
   force them.
2. **Remix winners.** Any post in the top 20% of `analytics/latest.csv` (FB plays,
   IG reach, avg watch, saves) gets 2 remixes: same pain with a new hook, and same
   hook with a new persona. Mark them `remix-of: I0xx` in the title cell.
3. **New in the product.** New user-facing items in the POS repo's `CHANGELOG.md`
   "Unreleased" (`git -C <pos> pull` then read it). Angle: «جديد في Turbo».
4. **Audience words.** New comments and DMs (read with the Graph API, see
   `daily-run.md` step 3). A question from a real owner is the best possible hook;
   reuse their wording.
5. **Season.** `calendar.md` → "Season hooks" (Ramadan, Eid, summer, school, White
   Friday). Start seasonal ideas 3 weeks before the date.
6. **Trend scan (weekly, 15 min max).** WebSearch for what Egyptian restaurant
   owners are talking about (prices of meat/oil, delivery-app commissions, new
   e-invoice/tax rules). Only use what you can tie to a real feature.

## 3. Scoring (write the score in the bank)

Score 1–5 on each, multiply the first three, add the last two:

- **Pain** (5 = loses money every day, 1 = nice to have)
- **Visual** (5 = a number or screen that explains itself without sound)
- **Proof** (5 = verified in the app/report today, 1 = we'd have to assume)
- **Fresh** (+2 if not done in 4 weeks, +0 otherwise)
- **Signal** (+3 if it's a remix of a winner or a real audience question)

Produce the highest score first. Anything with Proof ≤ 2 waits until it's verified.

## 4. Mixing the three formats

One strong atom feeds all three formats, spread out so they don't cannibalise each
other (lesson from Oct: 3 videos in 6 days killed the last one):

| Day | Piece | Job |
|---|---|---|
| D | **Explainer reel** (turbo-pos-reel) | Reach: the story, the shock, the fix |
| D+3 to D+5 | **Carousel** | Save/share: the math or checklist from the same story, slide by slide |
| D+7 to D+10 | **Motion reel** (turbo-pos-motion-video) | Desire: the feature flow in 12–20 s, no talking |

Hybrids worth using:

- **Motion inside explainer:** in the solution part of an explainer, use clips
  rendered from the motion engine instead of still screenshots.
- **Carousel cover from a reel:** slide 1 of the carousel reuses the reel's hook
  frame and number, so people who saw the reel recognise it.
- **Carousel → reel:** a carousel that gets the most saves in a week becomes next
  week's explainer script (saves = people want the detail).
- **Series:** name recurring series so people expect them: «فلوس المطعم» (money
  leaks), «جوه المطبخ» (kitchen flow), «سؤال صاحب مطعم» (audience questions),
  «جديد في Turbo» (changelog).

## 5. Hook rules (all formats)

- The pain and a number are **on screen in the first 2 seconds**: no logo, no intro,
  no "أهلاً بيكم".
- One idea per piece. If the hook needs "و" twice, split it.
- Egyptian colloquial, short. Speak to the owner as «إنت».
- Write 3 hook lines per idea and keep the one that names a loss in EGP fastest.
- Close the loop: the CTA or last line calls back to the hook number.
- CTA: one, clear: «ابعتلنا رسالة ونجرّبه على مطعمك» (no prices, free trials or
  client-count claims, see the reel skill).

## 6. The bank

`idea-bank.md` holds every idea, one table row, with a status:
`new` → `planned` (has a date in `calendar.md`) → `approved` (Habib OK'd the
script/text) → `produced` (post file exists) → `published` → `scored` (result
written) or `dropped`. `scripts/ideas.py` reads it to avoid repeats, so keep its
column order.
