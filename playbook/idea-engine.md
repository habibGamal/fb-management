# Idea engine: endless Turbo POS ideas from real restaurant scenes

Goal: ideas that a restaurant owner recognises from his own day, told in many
different ways, never the same twice. Every idea ends on the real Turbo POS
screen that fixes it.

**The rule that matters most: start from a real scene, never from a feature.**
The first bank (I001–I015) started from features ("recipes", "KDS") and invented
a pain for each. Habib rejected it: not real problems, not attractive, all alike.

## 1. The idea = scene × angle × format

| Part | What it is | Where it comes from |
|---|---|---|
| **Scene** | One real moment: who, when, what happened, how much it cost | `idea-axes.yml` → `scenes`, found and checked with `pain-library.md` |
| **Angle** | How the story is told: tricks list, math reveal, wrong suspect, detective, POV skit, news reaction, myth bust, quiz, day in the life, owner's voice, speed demo, before/after | `idea-axes.yml` → `angles` |
| **Format** | explainer reel, motion reel or carousel (each angle lists the formats it fits) | `formats/` |
| **Feature** | The real Turbo screen that shows or prevents the scene. Chosen **last** | `features.md` |
| **Hook line** | The first 2 seconds / slide 1, in Egyptian Arabic | You write it (§4) |

## 2. Where ideas come from (daily step 4)

1. **Generator:** `python scripts/ideas.py -n 6`. It samples scene × angle ×
   format with weights, rests the clusters and angles used in the last 4 ideas, and
   never repeats a cluster or angle in one batch. 30 scenes × 12 angles × 3 formats
   is over 1,000 combinations before any new scene is added.
2. **New scenes (Friday, 20 min):** follow `pain-library.md`: our comments, Egyptian
   restaurant news with real numbers, consultants' recurring questions, POS blogs,
   Turbo's own FAQ/CHANGELOG, the season. Add 2+ new scenes a week; this is what
   keeps the engine infinite and current.
3. **Remix winners:** a top-20% post (analytics/latest.csv) gets two remixes: same
   scene with a new angle, and same angle with a new scene from the same cluster.
4. **Audience words:** a real owner's comment or DM becomes a scene, using his
   wording as the hook.

## 3. Keep only ideas that pass all of these

- [ ] The scene passes the scene test in `pain-library.md` (filmable, a person, a
      number, only-restaurant, Turbo ends it).
- [ ] An owner would say «ده بيحصل عندي» in the first 2 seconds.
- [ ] The number is real with a source, or an example calculation shown as one.
- [ ] Different from the last 4 ideas in cluster **and** angle.
- [ ] The Turbo feature is verified (`features.md` claim rule) or marked "verify".

Score what's left 1–5 on **Recognition** (would he say «ده أنا»?), **Curiosity**
(does he need to see the end?) and **Proof** (verified on a screen); multiply. Produce
the highest first; under 30, rework the hook or drop it.

## 4. Hook rules (all formats)

- Open **inside the scene**, not with the product: «الزبون دفع 320… والفاتورة 240»,
  not «مع Turbo تقدر…».
- The number and the person on screen in the first 2 seconds. No logo or intro.
- A question the viewer can't answer yet («الـ 80 راحوا فين؟»), a twist («وطلع
  بريء»), or a number that grows («= 2,658 في اليوم»).
- Egyptian colloquial, short, the owner's own words («يا معلم»، «يا ريس»،
  «عملنا كام؟»).
- Turbo appears only after the scene has hurt; close by calling back to the hook number.
- CTA: «ابعتلنا رسالة ونجرّبه على مطعمك» (no prices, free trials or client counts).

## 5. Mixing the three formats

One strong scene can feed all three, spread out so they don't cannibalise each
other (October: 3 videos in 6 days killed the last one):

| Day | Piece | Job |
|---|---|---|
| D | **Explainer reel** (story angle: detective, wrong suspect, POV) | Reach |
| D+3 to D+5 | **Carousel** (list/math/quiz angle on the same cluster) | Saves and shares |
| D+7 to D+10 | **Motion reel** (speed demo or before/after of the fix) | Desire for the product |

Hybrids: motion clips inside an explainer's solution part; a carousel's slide 1
reusing the reel's hook number; the most-saved carousel becomes next week's
explainer. Recurring series: «فلوس المطعم» (money leaks), «حيل الدرج» (cashier
tricks), «جوه المطبخ» (kitchen), «خبر وتعليق» (news reaction), «سؤال صاحب مطعم».

## 6. The bank

`idea-bank.md` holds every idea, one row: `new` → `planned` (date in
`calendar.md`) → `approved` (Habib OK'd the script/text) → `produced` →
`published` → `scored` or `dropped`. `scripts/ideas.py` parses it, so keep the
column order.
