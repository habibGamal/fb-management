# Performance: Turbo Software Space (FB + IG)

Snapshot pulled from the Graph API on 2026-12-13 (all 13 posts on each
platform; the same content is cross-posted). Qualitative brand notes live in
`docs/brand-profile.md` (branch `claude/project-thread-cx8b0c`). Refresh these
numbers before any big decision.

## Access check (2026-12-13)

Page token (non-expiring) has: `read_insights`, `pages_read_engagement`,
`pages_read_user_content`, `pages_manage_posts`, `pages_manage_engagement`,
`instagram_basic`, `instagram_manage_insights`, `instagram_manage_comments`,
`instagram_content_publish`, `business_management`. Nothing missing.

What works: FB post insights, FB reel `video_insights` (plays, avg watch time,
retention graph), FB page insights, IG account insights, IG media insights
(reach, views, saves, shares, reel watch time), comments on both.

Meta API notes (v21): `post_impressions*`, `page_impressions*`,
`post_engaged_users` and `page_fans` are retired. Use `post_media_view` /
`page_media_view` ("views") instead. FB per-post unique reach
(`post_total_media_view_unique`) returns 0 for this Page, so FB has views but
no reach; IG has both.

## Accounts

| | Facebook | Instagram |
|---|---|---|
| Followers | 15 (8 in June, 6 in late March) | 7 |
| Activity last 28 days | 2 views, 0 engagements | 0 reach |

## Every post

FB eng = reactions + comments + shares. IG eng = total_interactions. Avg watch
is per play, against video length.

| Date | Format | Topic | FB views | FB avg watch | FB eng | FB clicks | IG reach | IG views | IG avg watch | IG eng | IG saves |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-10-23 | Reel | بتدفع فلوس في الإعلانات عشان تجيب عملاء  | 34 | 11.7s / 76s | 2 | 3 | 120 | 129 | 3.4s | 5 | 0 |
| 2026-10-20 | Reel | إزاي ده ممكن يحصل؟ وإيه علاقة بطء الموقع | 347 | 4.9s / 86s | 5 | 7 | 106 | 107 | 3.9s | 1 | 0 |
| 2026-10-18 | Reel | ازاي تخلي موقعك سريع بدون ما تدفع فلوس ز | 268 | 3.5s / 68s | 5 | 1 | 144 | 179 | 6.7s | 9 | 1 |
| 2026-05-15 | Reel | (no caption) | 158 | 2.8s / 40s | 2 | 3 | 108 | 122 | 1.4s | 1 | 0 |
| 2026-05-10 | Image | السيستم مش شغل بس… تجربة 👀 | 53 | - | 2 | 0 | 5 | 11 | - | 1 | 0 |
| 2026-05-05 | Reel | (no caption) | 270 | 1.5s / 40s | 3 | 5 | 67 | 74 | 1.8s | 1 | 0 |
| 2026-05-01 | Image | ليه Turbo؟ 🚀 | 50 | - | 2 | 1 | 3 | 8 | - | 1 | 0 |
| 2026-04-26 | Reel | (no caption) | 246 | 2.8s / 40s | 3 | 0 | 30 | 34 | 2.4s | 1 | 0 |
| 2026-04-21 | Image | زمان… الشراء كان مشوار | 91 | - | 3 | 0 | 9 | 13 | - | 4 | 0 |
| 2026-04-19 | Image | المحل بيقفل… | 126 | - | 3 | 1 | 4 | 8 | - | 1 | 0 |
| 2026-04-07 | Reel | بنحوّل التعقيد… لحلول سهلة (IG caption only) | 250 | 3.7s / 45s | 2 | 0 | 108 | 115 | 2.7s | 1 | 0 |
| 2026-04-07 | Image | لسه شغلك ماشي بالورق؟ وبتضيع وقتك بين مل | 88 | - | 3 | 3 | 4 | 4 | - | 0 | 0 |
| 2026-04-01 | Image | مش كل شركة برمجة… تقدر تبقى شريك نجاح 👀 | 108 | - | 5 | 4 | 6 | 6 | - | 0 | 0 |

## Rankings

**FB by views:** Oct 20 double-charge reel (347) > May 5 reel (270) > Oct 18
slow-site reel (268) > Apr 7 reel (250) > Apr 26 reel (246) > May 15 reel
(158) > best image, Apr 19 "المحل بيقفل" (126). Worst: Oct 23 ads/GA4 reel (34).

**IG by reach:** Oct 18 slow-site reel (144, 4 likes, 1 save, 6.7 s avg watch,
the only save ever) > Oct 23 ads/GA4 reel (120, 2 comments, 1 share) > May 15
and Apr 7 reels (108) > Oct 20 reel (106). Images reached 3 to 9 accounts.

**Overall winner:** the October "tech problem that costs business owners
money" reels (Oct 18 and Oct 20). Oct 20 is the only post that gained
followers (4 on FB) and had the most link/post clicks (7).

## Lessons

1. **Reels are the only thing that travels.** FB reels average ~250 views vs
   ~85 for images (3x). On IG reels reach ~100 vs ~5 for images (20x). With 7 to
   15 followers, almost all reach is from non-followers via Reels distribution.
   Stop single-image posts, or turn them into carousels/reels.
2. **The hook is the bottleneck.** Retention falls off a cliff in the first
   seconds on every reel (e.g. Oct 20: 97%, 48%, 29% at retention points 1, 3 and 8;
   note FB's graph has 41 points over the whole video, so on this 86 s reel those are
   about 2, 6 and 17 s, see `scripts/insights.py`). Average watch
   is 1.5 to 5 s on 40 to 86 s videos. First 2 seconds must show the pain point
   on screen with text, no intro or logo.
3. **Shorter is safer.** Viewers who passed the hook on the 40 s May 15 reel
   stayed (60% still watching at 12 s). 80 s explainers lose nearly everyone
   by 30 s. Aim for 20 to 35 s, one idea per reel.
4. **Concrete money pain wins.** "Customer charged twice" and "your site is
   slow" beat generic "why Turbo" and service lists on both platforms. Name a
   loss in EGP or customers in the first line.
5. **Engagement is near zero and from friends.** Max 9 interactions on any
   post; comments are emojis from people who know the team. No buyer
   questions yet, so add one clear CTA per post (comment a keyword, DM, or
   visit the site) and reply to every comment.
6. **Consistency matters more than volume.** The Page went silent 5 months
   (May to Oct) and again since Oct 23; FB views in the last 28 days are 2.
   Followers grew only while posting. Target 3 reels a week at a fixed time.
7. **FB and IG reward different posts.** Oct 23 got 34 FB plays but 120 IG
   reach with the best IG conversation. Don't judge a topic on one platform.
8. **Captions likely help IG.** Two of the three caption-less reels (Apr 26,
   May 5) were the weakest on IG (30 and 67 reach). Always ship a caption.
