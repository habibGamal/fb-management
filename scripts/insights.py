#!/usr/bin/env python3
"""Pull post performance from the Facebook Page and Instagram account.

Writes:
    analytics/latest.csv    one row per post per platform (overwritten each run)
    analytics/history.csv   the same rows with the pull date appended, so trends
                            over time can be read (one snapshot per day is enough)

and prints a short ranking. Read-only: it never changes anything on Facebook or
Instagram. Uses the same FB_PAGE_TOKEN / FB_PAGE_ID (env or .env) as publish.py.

Usage:
    python scripts/insights.py              # last 30 posts per platform
    python scripts/insights.py --limit 100
    python scripts/insights.py --no-history # don't append to history.csv
    python scripts/insights.py --comments 14  # also list comments of the last 14 days

Metric notes (Graph API, Dec 2026):
- FB "views" is post_media_view; FB per-post reach is not available for this Page.
- FB reels: plays = fb_reels_total_plays, avg watch from post_video_avg_time_watched.
- hold_3s = share of viewers still watching at second 3, from the reel's
  retention graph (41 buckets spread over the whole video, not one per second).
- IG: reach, views, saved, shares, total_interactions, ig_reels_avg_watch_time.
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publish import ROOT, Graph, Post, PublishError, find_posts, load_dotenv  # noqa: E402

OUT_DIR = ROOT / "analytics"
FIELDS = ["platform", "date", "format", "repo_file", "caption", "length_s", "views", "reach",
          "avg_watch_s", "hold_3s", "reactions", "comments", "shares", "saves", "clicks",
          "id", "permalink"]


def metric_values(res: dict) -> dict:
    out = {}
    for d in res.get("data", []):
        vals = d.get("values") or [{}]
        out[d["name"]] = vals[0].get("value")
    return out


def hold_at(retention: dict | None, length: float | None, second: float = 3.0) -> float | None:
    """Share still watching at `second`, from FB's 41-bucket retention graph."""
    if not retention or not length:
        return None
    pts = sorted((int(k), float(v)) for k, v in retention.items())
    last = pts[-1][0] or 1
    pos = second / length * last
    for (k0, v0), (k1, v1) in zip(pts, pts[1:]):
        if k0 <= pos <= k1:
            return round(v0 + (v1 - v0) * (pos - k0) / ((k1 - k0) or 1), 3)
    return round(pts[-1][1], 3)


def safe(fn, default=None):
    try:
        return fn()
    except PublishError:
        return default


def repo_index() -> dict[str, str]:
    """Map published ids (full and bare) to repo post files."""
    idx = {}
    for path in find_posts():
        try:
            post = Post(path)
        except Exception:  # noqa: BLE001 - a broken file shouldn't stop analytics
            continue
        for info in post.published().values():
            pid = str(info.get("id", "")) if isinstance(info, dict) else ""
            if pid:
                idx[pid] = post.rel
                idx[pid.split("_")[-1]] = post.rel
    return idx


def facebook_rows(g: Graph, page_id: str, limit: int, idx: dict) -> list[dict]:
    videos = {}
    for v in g.call("GET", f"{page_id}/videos",
                    {"fields": "id,post_id,length", "limit": limit}).get("data", []):
        if v.get("post_id"):
            videos[str(v["post_id"])] = v
    rows = []
    posts = g.call("GET", f"{page_id}/posts", {
        "fields": "id,created_time,message,permalink_url,"
                  "reactions.summary(total_count).limit(0),comments.summary(true).limit(0),shares",
        "limit": limit}).get("data", [])
    for p in posts:
        bare = p["id"].split("_")[-1]
        video = videos.get(bare)
        ins = metric_values(safe(lambda: g.call("GET", f"{p['id']}/insights",
                                                {"metric": "post_media_view,post_clicks"}), {}))
        row = {
            "platform": "facebook", "date": p["created_time"][:10],
            "format": "reel" if video else "post",
            "repo_file": idx.get(p["id"]) or idx.get(bare) or (video and idx.get(video["id"])) or "",
            "caption": (p.get("message") or "").replace("\n", " ")[:60],
            "views": ins.get("post_media_view"), "clicks": ins.get("post_clicks"),
            "reactions": p.get("reactions", {}).get("summary", {}).get("total_count"),
            "comments": p.get("comments", {}).get("summary", {}).get("total_count"),
            "shares": (p.get("shares") or {}).get("count", 0),
            "id": p["id"], "permalink": p.get("permalink_url", ""),
        }
        if video:
            vi = metric_values(safe(lambda: g.call("GET", f"{video['id']}/video_insights"), {}))
            length = video.get("length")
            row["length_s"] = round(length, 1) if length else None
            row["views"] = vi.get("fb_reels_total_plays") or row["views"]
            avg = vi.get("post_video_avg_time_watched")
            row["avg_watch_s"] = round(avg / 1000, 1) if avg else None
            row["hold_3s"] = hold_at(vi.get("post_video_retention_graph"), length)
        rows.append(row)
    return rows


def instagram_rows(g: Graph, page_id: str, limit: int, idx: dict) -> list[dict]:
    ig = os.environ.get("IG_USER_ID") or g.call(
        "GET", page_id, {"fields": "instagram_business_account"}).get(
        "instagram_business_account", {}).get("id")
    if not ig:
        return []
    rows = []
    media = g.call("GET", f"{ig}/media", {
        "fields": "id,caption,media_type,media_product_type,timestamp,permalink,like_count,comments_count",
        "limit": limit}).get("data", [])
    for m in media:
        is_reel = m.get("media_product_type") == "REELS"
        metrics = "reach,views,saved,shares,total_interactions" + (",ig_reels_avg_watch_time" if is_reel else "")
        ins = metric_values(safe(lambda: g.call("GET", f"{m['id']}/insights", {"metric": metrics}), {}))
        avg = ins.get("ig_reels_avg_watch_time")
        fmt = "reel" if is_reel else ("carousel" if m.get("media_type") == "CAROUSEL_ALBUM" else "post")
        rows.append({
            "platform": "instagram", "date": m["timestamp"][:10], "format": fmt,
            "repo_file": idx.get(m["id"], ""),
            "caption": (m.get("caption") or "").replace("\n", " ")[:60],
            "views": ins.get("views"), "reach": ins.get("reach"),
            "avg_watch_s": round(avg / 1000, 1) if avg else None,
            "reactions": m.get("like_count"), "comments": m.get("comments_count"),
            "shares": ins.get("shares"), "saves": ins.get("saved"),
            "id": m["id"], "permalink": m.get("permalink", ""),
        })
    return rows


def print_comments(g: Graph, rows: list[dict], days: int) -> None:
    """List recent comments on both platforms (read-only), newest posts first."""
    since = (dt.date.today() - dt.timedelta(days=days)).isoformat()
    print(f"\nComments since {since}:")
    found = 0
    for r in rows:
        if r["date"] < since or not int(r.get("comments") or 0):
            continue
        if r["platform"] == "facebook":
            data = safe(lambda: g.call("GET", f"{r['id']}/comments",
                                       {"fields": "from{name},message,created_time", "limit": 50}), {})
            items = [((c.get("from") or {}).get("name", "?"), c.get("message", ""), c.get("created_time", ""))
                     for c in data.get("data", [])]
        else:
            data = safe(lambda: g.call("GET", f"{r['id']}/comments",
                                       {"fields": "username,text,timestamp", "limit": 50}), {})
            items = [(c.get("username", "?"), c.get("text", ""), c.get("timestamp", ""))
                     for c in data.get("data", [])]
        for who, text, when in items:
            found += 1
            print(f"- [{r['platform']}] {when[:16]} {who}: {text.replace(chr(10), ' ')[:200]}"
                  f"  (post {r['date']}: {r['caption'][:30]})")
    if not found:
        print("- none")


def write_csv(path: Path, rows: list[dict], fields: list[str], append: bool = False) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    new = not path.exists() or not append
    with path.open("a" if append else "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        if new:
            w.writeheader()
        w.writerows(rows)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--limit", type=int, default=30)
    ap.add_argument("--no-history", action="store_true")
    ap.add_argument("--comments", type=int, metavar="DAYS", help="also list comments from the last DAYS days")
    args = ap.parse_args()

    load_dotenv(ROOT / ".env")
    token = os.environ.get("FB_PAGE_TOKEN", "").strip()
    page_id = os.environ.get("FB_PAGE_ID", "").strip()
    if not token or not page_id:
        print("FB_PAGE_TOKEN and FB_PAGE_ID must be set (environment or .env).")
        return 2
    g = Graph(token, os.environ.get("GRAPH_API_VERSION", "v26.0"))
    idx = repo_index()
    try:
        rows = facebook_rows(g, page_id, args.limit, idx) + instagram_rows(g, page_id, args.limit, idx)
    except PublishError as exc:
        print(f"✗ {exc}")
        return 1
    rows.sort(key=lambda r: (r["date"], r["platform"]), reverse=True)

    write_csv(OUT_DIR / "latest.csv", rows, FIELDS)
    if not args.no_history:
        today = dt.date.today().isoformat()
        write_csv(OUT_DIR / "history.csv", [{**r, "pulled": today} for r in rows],
                  ["pulled"] + FIELDS, append=True)

    print(f"{len(rows)} rows → analytics/latest.csv\n")
    print(f"{'date':10} {'plat':4} {'fmt':8} {'views':>6} {'reach':>6} {'avg':>5} {'hold3':>5} "
          f"{'eng':>4} {'save':>4}  caption")
    for r in rows:
        eng = sum(int(r.get(k) or 0) for k in ("reactions", "comments", "shares"))
        print(f"{r['date']:10} {r['platform'][:4]:4} {r['format']:8} {r.get('views') or '':>6} "
              f"{r.get('reach') or '':>6} {r.get('avg_watch_s') or '':>5} {r.get('hold_3s') or '':>5} "
              f"{eng:>4} {r.get('saves') or '':>4}  {r['caption'][:40]}")
    if args.comments:
        print_comments(g, rows, args.comments)
    return 0


if __name__ == "__main__":
    sys.exit(main())
