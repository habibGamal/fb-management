# Format: explainer reel (problem → solution)

**Production method: the `turbo-pos-reel` skill** (`.claude/skills/turbo-pos-reel/SKILL.md`).
Follow it fully. This page only adds the rules for the daily pipeline, which win
where they differ.

## Daily-pipeline overrides

| Topic | Skill says | Daily pipeline |
|---|---|---|
| Length | approved recipe reel was ~90 s | **Standard cut 25–35 s, one idea** (performance.md lessons 2–3: retention drops at 3–4 s, 80 s reels lose almost everyone by 30 s). A 60–90 s "deep cut" is allowed at most once every 2 weeks, for a topic whose short cut was a top-20% post. |
| Hook | first 1–4 s | Pain + EGP number **on screen in the first 2 s**, spoken by second 3. No logo or intro. |
| Script approval | send the script, wait for OK | Batched: the week's scripts go to Habib in the Friday plan (`daily-run.md`). An approved script is produced without asking again. A changed script needs a new OK. |
| Delivery | deliver mp4 for review, never post | Deliver as a post file (`status: draft`) plus the mp4 in `media/`. Publishing only happens through `scripts/publish.py` and the approval mode in `playbook/README.md`. |

## Story beats for 25–35 s

1. **0–2 s hook**: the number and the pain on screen ("باع بـ 3300… كسب 22").
2. **2–8 s the problem grows**: why it happens, one concrete reason.
3. **8–25 s the fix**: 2–3 real Turbo screens, one per beat, each landing on its word.
4. **25–30 s proof**: the report where the owner sees it (أداء المنتجات, تقرير اليوم…).
5. **last 3 s CTA**: callback to the hook number + «ابعتلنا رسالة ونجرّبه على مطعمك».

About 70–90 spoken words in Egyptian Arabic for 30 s. ElevenLabs cost is about
500 credits per 30 s take (free tier 10,000/month): check
`mcp__ElevenLabs__account_get_usage` before generating, and stop if under 1,500.

## Files

- Video: `media/YYYY-MM/<slug>.mp4` (H.264, AAC, 1080×1920, under 95 MB; aim < 30 MB).
- Cover: `media/YYYY-MM/<slug>-cover.jpg` (1080×1920 JPEG of the hook frame, `ffmpeg -ss 1.2 -i x.mp4 -frames:v 1 -q:v 3`).
- Source: `/mnt/project-files/turbo-videos/<slug>-source.tgz` (not in git).
- Post: `posts/YYYY-MM/YYYY-MM-DD-<slug>.md` with `video:`, `cover:` and `ai_generated: true` (the voice is ElevenLabs, so Instagram shows its AI label), see `docs/post-format.md`.

## Caption template (FB and IG)

```
<hook line, same words as the first 2 seconds>

<2–3 short lines: the problem and how Turbo shows it>

مع Turbo 🚀 <one benefit with a number>

📩 ابعتلنا رسالة ونجرّبه على مطعمك

#إدارة_المطاعم #نقاط_بيع #كاشير #مطاعم_مصر #TurboPOS
```

Always ship a caption (lesson 8). 5–8 hashtags, Arabic first.
