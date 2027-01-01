# Post file format

Every post is one Markdown file under `posts/`, for example
`posts/2026-12/2026-12-15-winter-offer.md`. Files whose name starts with `_`
(like `posts/_template.md`) and `README.md` files are ignored.

Name files `YYYY-MM-DD-short-slug.md` inside a `YYYY-MM` folder, so they sort by date.

## Layout

```markdown
---
title: Winter offer announcement
platforms: [facebook, instagram]
status: ready
publish_at: 2026-12-15T18:00:00+02:00
link: https://example.com/offer
images: [media/2026-12/winter-offer.jpg]
instagram_text: Optional different caption for Instagram #hashtags
---

The post text. It is sent exactly as written: plain text, emojis and line
breaks are kept, Markdown is not rendered (no **bold**, no [links](...)).
```

## Front matter fields

| Field | Required | Meaning |
|---|---|---|
| `title` | no | Internal name, never published. |
| `platforms` | no | List from `facebook`, `instagram`. Default `[facebook]`. |
| `status` | yes | `draft` (not published), `ready` (publish when due), `published` and `failed` are set by the script. |
| `publish_at` | no | ISO date/time, e.g. `2026-12-15T18:00:00+02:00`. Without an offset it is read in `DEFAULT_TIMEZONE` (Africa/Cairo). Without the field the post is published on the next run. The post goes out on the first run **after** this time, so it is not exact to the minute. |
| `link` | no | URL. Text-only Facebook posts get a link preview. With images, the link is added to the end of the text instead. Ignored by Instagram. |
| `images` | no | List of repo paths (`media/...`) or `https://` URLs. 1 image = photo post; 2 to 10 = album on Facebook, carousel on Instagram. |
| `video` | no | Repo path (`media/...mp4`) or `https://` URL of an MP4 (H.264/AAC, 9:16 for Reels, under 95 MB). Facebook gets a Page video post, Instagram a Reel (also shown in the feed). Not together with `images`. |
| `cover` | no | JPEG used as the Instagram Reel cover (e.g. the hook frame). Ignored without `video`. |
| `facebook_text`, `instagram_text` | no | Replace the body text for that platform only. |
| `ai_generated` | no | `true` when the post was made with realistic AI, e.g. a reel with an ElevenLabs voiceover. Instagram then shows its "AI info" label (sent as `is_ai_generated` when the post is created; it can't be added after publishing). Facebook Page video posts don't support it, so it is ignored there. Default `false`. |

Fields the script writes back after a run (don't write them by hand):

```yaml
status: published
published:
  facebook: {id: '1234_5678', at: '2026-12-15T16:02:11+00:00'}
  instagram: {id: '1789...', at: '2026-12-15T16:02:20+00:00'}
error: 'instagram: ...'   # only when status is failed
```

A post is only published to platforms not already listed under `published`, so
re-running is safe. To retry a `failed` post, fix the problem and set
`status: ready` again (or run the script with that file path).

## Platform rules

- **Facebook**: needs text, a link, or images. PNG, JPG, GIF and WebP work.
- **Instagram**: needs 1 to 10 **JPEG** images or one `video` (no text-only
  posts), caption up to 2,200 characters and 30 hashtags. Instagram fetches media
  by URL, so a repo image or video must be **committed and pushed** (the repo must
  be public) before the publishing run; the script checks the URL first.
- **Video** (both platforms): Facebook also fetches the video by URL, so push it
  first too. Instagram processing can take a few minutes; the script waits up to 15.
- **AI label**: set `ai_generated: true` on every reel with an AI voice (explainer
  and management reels). Motion reels with synthesized music only and carousels
  don't need it.

## Media

Put images and videos in `media/YYYY-MM/` and reference them as `media/2026-12/name.jpg`.
Keep them under 8 MB; use 1080×1350 (4:5) or 1080×1080 for posts that also go to Instagram.

## Stories

Stories are separate files in their own folder, `stories/YYYY-MM/YYYY-MM-DD-HHMM-slug.md`,
and go out only with `python scripts/publish.py --stories`. The plain command publishes
posts and never stories, so the daily post run is not affected by them.

```markdown
---
title: Drawer 500, the question
platforms: [facebook, instagram]
status: draft
publish_at: 2027-01-03T10:00:00+02:00
video: media/stories/2027-01/d1-10-example.mp4
image: media/stories/2027-01/d1-10-example.jpg
ai_generated: true
---

A note for us. Stories have no caption, so this text is never published.
```

| Field | Required | Meaning |
|---|---|---|
| `publish_at` | yes | Same format as posts. |
| `max_delay_minutes` | no | How late a run may still publish it (default 90). Later than that the script sets `status: missed` and publishes nothing, so stories never go out late in a pile. |
| `video` | video or image | MP4, 9:16, 3 to 60 seconds, under 95 MB. |
| `image` | video or image | JPEG, 9:16, under 8 MB. Published only when there is no `video`. |
| `ai_generated` | no | Sent with the Instagram story and with a Facebook video story. |

- When a story has a `video`, both platforms get the video. The image never replaces it.
- **Facebook** takes story videos only through `rupload.facebook.com`, so the network must
  allow that host. If the upload fails, the story is marked `failed` for Facebook and nothing
  goes live there; Instagram is still published.
- Media must be pushed first, as for posts. A `draft` may name media that isn't pushed yet.
- The API can't add stickers (link, poll, question) or reshare a reel into a story. Add those by
  hand in the app.
- To retry a `failed` story, run the script with its path; it publishes only the missing platform.

Tests (fake API, nothing published): `python -m unittest discover tests`.
