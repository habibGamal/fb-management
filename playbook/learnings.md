# Learnings

What we know about what works, newest first. The Friday review adds to this from
`analytics/latest.csv`; every rule here should point to evidence. Read it before
writing any hook or script. Baseline numbers: `docs/performance.md`.

## Standing rules (from the 2026-12-13 baseline of 13 posts)

1. Reels only travel: FB reels ~250 plays vs ~85 views for images; IG reels reach ~100 vs ~5.
2. The hook is the bottleneck: average watch was 1.5–6.7 s on 40–86 s reels. Pain +
   number on screen in the first 2 s.
3. 20–35 s, one idea. Long explainers lose almost everyone by 30 s.
4. Concrete money pain with EGP numbers wins (the "charged twice" reel: most plays,
   only post that gained followers).
5. Space reels out: 3 in 6 days cannibalised the last one (34 plays).
6. FB and IG disagree: judge a topic on both before dropping it.
7. Always ship a caption: caption-less reels were weakest on IG.

## KPIs to judge a post (48 h and 7 days after posting)

| Format | Main KPI | Good (starting bar) | Also watch |
|---|---|---|---|
| Reel | avg watch ÷ length | > 25% | FB plays, IG reach, follows |
| Reel | hold_3s (FB retention) | above the page's median | |
| Carousel | IG saves + shares | ≥ 3 | IG reach, FB views |
| Any | comments from non-friends / DMs | ≥ 1 | |

Raise the "good" bars once we have 10 posts in the new system.

Note: FB's retention graph has 41 points spread over the whole video, not one per
second, and its viewers aren't exactly the ones in avg watch. `scripts/insights.py`
interpolates hold_3s correctly; compare it only between reels.

## Log

| Week | Finding | Evidence | Change made |
|---|---|---|---|
| 2026-12-13 | Baseline set | docs/performance.md | Framework started |
