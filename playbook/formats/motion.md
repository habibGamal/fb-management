# Format: motion-graphics reel

**Production method: the `turbo-pos-motion-video` skill**
(`.claude/skills/turbo-pos-motion-video/SKILL.md`, source in its `source/`).
Start from its v4 timeline. This page only adds the daily-pipeline rules.

## Daily-pipeline overrides

- **Aspect:** 9:16, 1080×1920 (the skill's "Variants to offer": same timeline,
  1080×1920 viewport, re-framed camera). Square 1440×1440 only for a feed post.
- **One flow per video, 12–20 s.** Don't re-render the whole 22 s tour every time.
  Pick 2–4 consecutive scenes that tell the idea's story, e.g. I003 = scenes 5–7
  (order → kitchen → «تم»), I007 = scene 10 (hourly chart). Keep the seamless loop:
  end on the first frame of the chosen flow.
- **Hook overlay for the first 2.5 s:** a big Arabic line in Alexandria Black on the
  paper colour `#F4F1EA` with ink text (same look as the carousel kit), e.g.
  «من الكاشير للمطبخ في 3 ثواني». It fades out as the UI starts moving. Motion videos
  have no voice, so this line and the caption carry the message.
- **Pacing:** keep Habib's approved pacing (detailed scenes ×1.25–1.5, simple ones
  fast). No motion blur.
- **Sound:** the synthesized 120 BPM track from `audio.py`, or a song Habib gives.

## Variety without new engineering

Each new motion video changes at least one of: the scenes chosen, the hook line,
the sample data (dishes, table number, totals; keep them realistic Egyptian menu
items), or the final scene (report, KDS, online order). New screens (inventory,
recipes, stocktaking) need new real screenshots first (skill: "Refreshing the real
screenshots") and a new state in `timeline.js`: budget a full session for that.

## Files and caption

Same as `explainer.md` (`media/…mp4`, `-cover.jpg` from the hook frame, post file
with `video:`). Caption: hook line, one line on the feature, «مع Turbo 🚀 …», CTA, 5–8
hashtags.
