# Social media content

Plans and posts for our Facebook Page and Instagram (TikTok and LinkedIn
later), kept as Markdown so Claude can write them and a small script can
publish them through Meta's free Graph API.

```
posts/          one .md file per post (see docs/post-format.md)
  _template.md  copy this to start a post
media/          images and videos used by posts
scripts/        publish.py (publish), insights.py (analytics), ideas.py (idea generator)
analytics/      performance snapshots written by insights.py
playbook/       the daily content system for Turbo POS: start at playbook/README.md
docs/           post format, brand profile, performance baseline
```

## Daily content

A Claude session runs [`playbook/daily-run.md`](playbook/daily-run.md) once a day:
publish what's due, measure, engage, gather ideas, produce the next piece
(explainer reel, motion reel or carousel), and report to Habib.

## Publishing

Publishing runs on a computer or Claude session, not GitHub Actions.

1. One-time setup:
   ```bash
   pip install -r scripts/requirements.txt
   cp .env.example .env      # then fill in FB_PAGE_TOKEN and FB_PAGE_ID
   ```
   `.env` is gitignored. Never commit it or paste the token into a post, issue or chat.
   Instead of `.env` you can export `FB_PAGE_TOKEN` and `FB_PAGE_ID` as environment variables.
2. Check what would go out:
   ```bash
   python scripts/publish.py --dry-run
   ```
3. Publish everything that is `status: ready` and due:
   ```bash
   python scripts/publish.py
   ```
   Or publish specific files right now: `python scripts/publish.py posts/2026-12/x.md`.
4. Commit and push the post files the script updated (it records the post ids,
   so nothing is published twice).

### Token permissions

The Page token needs `pages_manage_posts` and `pages_read_engagement` for
Facebook. For Instagram it also needs `instagram_basic` and
`instagram_content_publish`, and the Instagram professional account must be
linked to the Page.

### From a Claude session

Add `FB_PAGE_TOKEN` and `FB_PAGE_ID` as environment variables (or network
secrets) in the project's cloud environment, and allow the host
`graph.facebook.com` in its network access. GitHub repository secrets are only
visible to GitHub Actions, so a Claude session can't read them.
