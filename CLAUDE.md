# Notes for Claude

- Posts live in `posts/YYYY-MM/YYYY-MM-DD-slug.md`. Follow `docs/post-format.md` exactly; start from `posts/_template.md`.
- Create new posts with `status: draft` unless the person says they are approved; `ready` means they will be published on the next run.
- Never edit the `published` or `error` fields by hand, and never change a `published` post's text expecting it to update on Facebook (it won't).
- Validate with `python scripts/publish.py --dry-run` before committing.
- Publishing: `python scripts/publish.py` with `FB_PAGE_TOKEN` and `FB_PAGE_ID` in the environment or `.env`. Never print, log or commit the token. Commit and push the post files it updates.
- Instagram posts need JPEG images that are already pushed to GitHub.
- Daily content work (ideas, production, publishing, analytics) follows `playbook/daily-run.md`; start there. Work directly on `master` (no branches or PRs).
- Stories live in `stories/` and go out only with `python scripts/publish.py --stories` (see "Stories" in `docs/post-format.md`). Same approval rule as posts: `draft` until the person approves.
