# Daily run: what Claude does every day

One session a day runs this file top to bottom. It takes 1–3 hours depending on
the day's production. Work on `master` and commit straight to it (project rule:
no branches, no PRs). Talk to Habib in Egyptian Arabic.

Before step 1, read: `playbook/README.md` (approval mode, blockers),
`playbook/learnings.md`, `playbook/calendar.md`, the last 10 rows of
`playbook/idea-bank.md`.

## Step 0: set up (5 min)

```bash
git checkout master && git pull --ff-only origin master
pip install -r scripts/requirements.txt -q
python scripts/publish.py --dry-run          # all post files valid?
git clone --depth 1 https://github.com/habibGamal/ai_rewrite_turbo_restaurant /tmp/pos   # product repo (or git -C /tmp/pos pull)
```

`FB_PAGE_TOKEN` / `FB_PAGE_ID` come from the cloud environment (or `.env`).
Never print them. If they're missing, do steps 2–6 and tell Habib publishing
was skipped.

## Step 1: publish what's due (5 min)

```bash
python scripts/publish.py --dry-run   # see what's due
python scripts/publish.py             # publishes status: ready posts whose time has passed
git add posts && git commit -m "Publish <slugs>" && git push origin master
```

Only `status: ready` posts go out. Who may set `ready` is decided by the approval
mode in `playbook/README.md`. A `failed` post: read its `error`, fix the cause,
set `status: ready` again, re-run. Videos and images must already be pushed
(Instagram and Facebook fetch them from GitHub).

Then set the idea's status to `published` in `idea-bank.md` and fill the
calendar's `Post` cell.

## Step 2: measure (5 min)

```bash
python scripts/insights.py --comments 3
git add analytics && git commit -m "Analytics <date>" && git push origin master
```

For every post that is now 2 days or 7 days old, write its numbers into the
`Result` cell of its idea-bank row, e.g. `48h: FB 310 plays, IG 140 reach, avg 6.2 s
(21%), 2 saves`. At 7 days set the status to `scored`. KPIs and "good" bars:
`learnings.md`.

## Step 3: engage (10 min)

From the comment list in step 2:

- Draft a short Egyptian-Arabic reply for every real comment (not for emoji-only
  ones from friends), and list them in the daily report for Habib. Replies are
  public, so **don't post them** unless Habib approved that reply or the approval
  mode is `autopilot`.
- A question from a restaurant owner becomes an idea (`idea-engine.md` source 4).

## Step 4: gather ideas (15 min)

Follow `idea-engine.md` §2–3: run `python scripts/ideas.py -n 6`, remix this
week's winners, turn real comments into scenes. Keep only ideas that pass the
checklist in §3; write their hook lines and add 2–4 to `idea-bank.md`. Keep at
least **10 `new` ideas** in the bank at all times.

## Step 5: produce (most of the session)

Find the calendar slot that is **2 days from today** (if it isn't produced yet,
also anything earlier that slipped). Its idea must be `approved` in the bank
(or the approval mode is `autopilot`). Then produce it:

| Format | Method |
|---|---|
| explainer | `playbook/formats/explainer.md` + `turbo-pos-reel` skill |
| motion | `playbook/formats/motion.md` + `turbo-pos-motion-video` skill |
| carousel | `playbook/formats/carousel.md` + `playbook/carousel-kit` |

Long renders: run them in the foreground with a long timeout; don't leave them
running when the session ends.

Create the post file from `posts/_template.md` (`docs/post-format.md`):
`publish_at` = the slot time with `+02:00`, `platforms: [facebook, instagram]`,
`status: draft` (or `ready` only as the approval mode allows). Then:

```bash
python scripts/publish.py --dry-run
git add posts media playbook && git commit -m "Produce <idea id> <slug>" && git push origin master
```

Set the idea to `produced`. If you can't finish, leave it `approved`, say why in
the report, and pick it up tomorrow (the calendar keeps 2 days of buffer).

## Step 6: report (2 min)

One short message to Habib in Egyptian Arabic:

1. What went out today (link), and what's ready for his review (attach the mp4 or
   the carousel contact sheet, and the caption).
2. Yesterday's numbers in one line, plus anything surprising.
3. Comment replies waiting for his OK.
4. Anything blocked (credits, token, missing files), with the exact ask.

Keep it under 120 words. Habib approves with one word («تمام» / «انشر») or edits.
When he approves a draft, set it to `ready`, commit, push.

---

## Friday: weekly review + plan (instead of step 5)

1. **Review** (`analytics/latest.csv`, `analytics/history.csv`): rank the week's
   posts by the KPIs in `learnings.md`. Write 1–3 findings with evidence in the
   `learnings.md` log, and adjust `weight` values in `playbook/idea-axes.yml`
   (+1 for a scene/angle that won, −1 for one that lost twice in a row;
   minimum 1).
2. **New scenes:** spend 20 min on `pain-library.md` "Where to look" and add 2+
   new scenes (with sources) to `idea-axes.yml`.
3. **Product check:** read `CHANGELOG.md` "Unreleased" in the product repo; update
   `features.md` and `idea-axes.yml` for new user-facing features.
4. **Plan** next week's 5 slots in `calendar.md` from the highest-scoring `new`
   ideas, following the mixing rules in `idea-engine.md` §5 (no format twice in a
   row, same atom spread over 7–10 days). Set them `planned`.
5. **Approval batch:** send Habib one message with the 5 items: for reels the full
   spoken script (explainer) or the hook line + scenes (motion); for carousels the
   slide texts; plus captions. When he answers, set each OK'd idea to `approved`
   and note his edits. Ask once; if he hasn't answered by Saturday's run, produce
   only carousels (no voice credits spent) and ask again in the report.
6. Commit and push.

## Monthly (first Friday)

- ElevenLabs: check usage with `mcp__ElevenLabs__account_get_usage`. ~500 credits a
  30 s explainer; 8–9 explainers a month fit the free 10,000.
- Refresh `docs/performance.md` with a new snapshot section if 15+ new posts.
- Prune `idea-bank.md`: `dropped` for ideas below score 20 or older than 2 months.

## Guardrails (always)

- Never print, log or commit `FB_PAGE_TOKEN`. Never edit `published`/`error` by hand.
- Never change a published post's text expecting Facebook to update.
- Claims only from verified features (`features.md` claim rule). Demo numbers are
  never presented as a real client's.
- No prices, free trials or client counts in content.
- Page posts are public: no test posts on the Page.
- If something new would publish without Habib's OK, stop and ask.
