# Content playbook: daily premium content for Turbo POS

This folder tells a Claude session exactly what to do every day to plan, produce
and publish premium content for **Turbo POS** (the restaurant POS in
`habibGamal/ai_rewrite_turbo_restaurant`) on the Turbo Software Space Facebook
Page and Instagram `@turbo.software01`.

**Start every session with [`daily-run.md`](daily-run.md).**

## The system

```
            analytics/ (insights.py)  ──►  learnings.md ──► weights in idea-axes.yml ◄── pain-library.md (real scenes)
                    ▲                                              │
                    │                                              ▼
   publish.py ◄── posts/ + media/ ◄── produce (formats/) ◄── calendar.md ◄── idea-bank.md ◄── ideas.py + idea-engine.md
                                                                                  ▲
                                      features.md (product repo docs + CHANGELOG) ┘
```

| File | What it is |
|---|---|
| [`daily-run.md`](daily-run.md) | The runbook: publish → measure → engage → ideas → produce → report; Friday review + plan |
| [`idea-engine.md`](idea-engine.md) | How ideas are generated, scored and mixed across the three formats; hook rules |
| [`pain-library.md`](pain-library.md) | How to find and check real restaurant scenes, and the sources behind them |
| [`idea-axes.yml`](idea-axes.yml) | Scenes (real moments), angles, features, formats, with weights |
| [`idea-bank.md`](idea-bank.md) | Every idea and its status and results |
| [`calendar.md`](calendar.md) | Weekly rhythm, next week's plan, season hooks |
| [`learnings.md`](learnings.md) | What works, with evidence, and the KPIs |
| [`features.md`](features.md) | Turbo POS features, guide pages, screens, claim rule |
| [`formats/explainer.md`](formats/explainer.md) | Problem → solution reel (uses the `turbo-pos-reel` skill) |
| [`formats/motion.md`](formats/motion.md) | Motion-graphics reel (uses the `turbo-pos-motion-video` skill) |
| [`formats/carousel.md`](formats/carousel.md) | Carousel method + [`carousel-kit/`](carousel-kit/) renderer |
| [`expansion.md`](expansion.md) | Next formats and channels, with a recommendation |

Scripts (in `scripts/`): `publish.py` (posts, albums/carousels, and now video
reels), `insights.py` (performance + comments into `analytics/`), `ideas.py`
(fresh idea combinations).

Inputs it builds on: `docs/brand-profile.md`, `docs/performance.md`,
`docs/post-format.md`, and the two skills in `.claude/skills/`.

## Approval mode

```
approval_mode: review
```

- `review` (current, chosen by Habib on 2026-12-14): Claude produces everything as `status: draft` and only
  sets `ready` after Habib approves (the Friday batch approves scripts/texts; the
  daily report shows the finished piece for a final «تمام»). Comment replies are
  drafted, not posted.
- `autopilot`: a piece whose script/text Habib approved in the Friday batch is set
  to `ready` as soon as it passes QA, with no final check. Comment replies to
  simple questions may be posted. Only Habib changes this line.

## Blockers to clear

- **Explainer reel source: in place since 2026-12-14.** Habib uploaded
  `turbo-recipe-reel-v5-source.tgz` (Remotion project `recipe-reel3`), now at
  `/mnt/project-files/turbo-videos/` as the `turbo-pos-reel` skill expects. The
  final v5 mp4 isn't there; `turbo-recipe-reel-v3.mp4` is, for reference.
- **Video publishing is new and untested live.** `publish.py` sends videos to
  Facebook (`/videos`) and Instagram (`REELS`) by public GitHub URL. The first
  real reel post is its test: check both platforms right after.
- **Daily trigger.** Nothing runs by itself yet: a scheduled Claude session (or
  Habib) has to start `daily-run.md` each day.
