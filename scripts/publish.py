#!/usr/bin/env python3
"""Publish markdown posts from this repo to a Facebook Page (and Instagram).

Reads post files from posts/ (see docs/post-format.md), publishes the ones that
are due, and writes the result (post ids, time) back into each file's front
matter so a post is never published twice. Commit and push the changed files
afterwards.

Credentials come from environment variables, or from a gitignored .env file in
the repo root:

    FB_PAGE_TOKEN   Page access token (required for real publishing)
    FB_PAGE_ID      Facebook Page id (required for real publishing)
    IG_USER_ID      Instagram business account id (optional; looked up from
                    the Page when missing)
    GRAPH_API_VERSION  default v26.0
    MEDIA_BASE_URL  public base URL for repo files, used by Instagram (images
                    and reels) and Facebook videos, which are fetched by URL (default: raw.githubusercontent.com
                    for the current commit of origin)
    DEFAULT_TIMEZONE  zone for publish_at values without an offset
                      (default Africa/Cairo)

Usage:
    python scripts/publish.py --dry-run          # validate, show what is due
    python scripts/publish.py                    # publish everything due
    python scripts/publish.py posts/x.md         # publish these files now
                                                 # (ignores publish_at)

The token is never printed: every error message is scrubbed of it.
"""

from __future__ import annotations

import argparse
import datetime as dt
import mimetypes
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from zoneinfo import ZoneInfo

try:
    import requests
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("Missing dependencies. Run: pip install -r scripts/requirements.txt")

ROOT = Path(__file__).resolve().parent.parent
POSTS_DIR = ROOT / "posts"
PLATFORMS = ("facebook", "instagram")
STATUSES = ("draft", "ready", "published", "failed")
FRONT_MATTER_RE = re.compile(r"\A---\s*\n(.*?)\n---\s*\n?(.*)\Z", re.S)


# --------------------------------------------------------------------------
# Config and secrets
# --------------------------------------------------------------------------

def load_dotenv(path: Path) -> None:
    """Load KEY=VALUE lines into os.environ without overriding real env vars."""
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip().removeprefix("export ").strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


class PublishError(Exception):
    pass


class Graph:
    def __init__(self, token: str, version: str):
        self.token = token
        self.base = f"https://graph.facebook.com/{version}"
        self.session = requests.Session()

    def scrub(self, text: str) -> str:
        return text.replace(self.token, "***") if self.token else text

    def call(self, method: str, path: str, data: dict | None = None,
             files: dict | None = None) -> dict:
        data = dict(data or {})
        data["access_token"] = self.token
        url = f"{self.base}/{path.lstrip('/')}"
        try:
            if method == "GET":
                resp = self.session.get(url, params=data, timeout=60)
            else:
                resp = self.session.post(url, data=data, files=files, timeout=300)
        except requests.RequestException as exc:
            raise PublishError(self.scrub(f"Network error calling {path}: {exc}")) from None
        try:
            body = resp.json()
        except ValueError:
            body = {"raw": resp.text[:500]}
        if resp.status_code >= 400 or "error" in body:
            err = body.get("error", body)
            if isinstance(err, dict):
                msg = err.get("error_user_msg") or err.get("message") or str(err)
                code = err.get("code")
                msg = f"{msg} (code {code})" if code else msg
            else:
                msg = str(err)
            raise PublishError(self.scrub(f"Graph API {method} {path} failed: {msg}"))
        return body


# --------------------------------------------------------------------------
# Post files
# --------------------------------------------------------------------------

class _Loader(yaml.SafeLoader):
    """SafeLoader that keeps timestamps as strings (we parse them ourselves)."""


_Loader.yaml_implicit_resolvers = {
    k: [r for r in v if r[0] != "tag:yaml.org,2002:timestamp"]
    for k, v in yaml.SafeLoader.yaml_implicit_resolvers.items()
}


class Post:
    def __init__(self, path: Path):
        self.path = path
        text = path.read_text(encoding="utf-8")
        m = FRONT_MATTER_RE.match(text)
        if not m:
            raise PublishError("missing front matter (file must start with ---)")
        self.meta = yaml.load(m.group(1), Loader=_Loader) or {}
        if not isinstance(self.meta, dict):
            raise PublishError("front matter must be a YAML mapping")
        self.body = m.group(2).strip()

    @property
    def rel(self) -> str:
        return self.path.relative_to(ROOT).as_posix()

    @property
    def status(self) -> str:
        return str(self.meta.get("status", "draft")).lower()

    @property
    def platforms(self) -> list[str]:
        p = self.meta.get("platforms", ["facebook"])
        if isinstance(p, str):
            p = [p]
        return [str(x).lower() for x in p]

    @property
    def images(self) -> list[str]:
        imgs = self.meta.get("images") or []
        if isinstance(imgs, str):
            imgs = [imgs]
        return [str(i) for i in imgs]

    @property
    def video(self) -> str | None:
        v = self.meta.get("video")
        return str(v) if v else None

    @property
    def cover(self) -> str | None:
        c = self.meta.get("cover")
        return str(c) if c else None

    @property
    def link(self) -> str | None:
        return self.meta.get("link") or None

    @property
    def ai_generated(self) -> bool:
        """True when the post says it was made with AI (e.g. an ElevenLabs voice)."""
        return self.meta.get("ai_generated") is True

    def published(self) -> dict:
        p = self.meta.get("published")
        return p if isinstance(p, dict) else {}

    def pending_platforms(self) -> list[str]:
        done = self.published()
        return [p for p in self.platforms if p not in done]

    def publish_at(self, default_tz: ZoneInfo) -> dt.datetime | None:
        raw = self.meta.get("publish_at")
        if not raw:
            return None
        s = str(raw).strip().replace(" ", "T", 1)
        try:
            when = dt.datetime.fromisoformat(s)
        except ValueError:
            raise PublishError(f"publish_at {raw!r} is not an ISO date/time "
                               "like 2026-12-20T18:00:00+02:00") from None
        if when.tzinfo is None:
            when = when.replace(tzinfo=default_tz)
        return when

    def text_for(self, platform: str) -> str:
        override = self.meta.get(f"{platform}_text")
        return str(override).strip() if override else self.body

    def validate(self, default_tz: ZoneInfo) -> list[str]:
        errors = []
        if self.status not in STATUSES:
            errors.append(f"status must be one of {', '.join(STATUSES)}")
        for p in self.platforms:
            if p not in PLATFORMS:
                errors.append(f"unknown platform {p!r} (supported: {', '.join(PLATFORMS)})")
        try:
            self.publish_at(default_tz)
        except PublishError as exc:
            errors.append(str(exc))
        if "ai_generated" in self.meta and not isinstance(self.meta["ai_generated"], bool):
            errors.append("ai_generated must be true or false")
        for img in self.images + [x for x in (self.video, self.cover) if x]:
            if not img.startswith(("http://", "https://")) and not (ROOT / img).is_file():
                errors.append(f"file not found: {img}")
        if self.video:
            if self.images:
                errors.append("a post has either video or images, not both")
            if not self.video.lower().split("?")[0].endswith((".mp4", ".mov")):
                errors.append(f"video must be .mp4 (or .mov): {self.video}")
            local = local_file(self.video)
            if local and local.is_file() and local.stat().st_size > 95 * 1024 * 1024:
                errors.append("video is over 95 MB (GitHub refuses files over 100 MB)")
            if self.cover and not self.cover.lower().endswith((".jpg", ".jpeg")):
                errors.append(f"cover must be a JPEG: {self.cover}")
        if "facebook" in self.platforms and not (self.text_for("facebook") or self.images
                                                 or self.link or self.video):
            errors.append("facebook post needs text, a link, images or a video")
        if "instagram" in self.platforms and self.video:
            if len(self.text_for("instagram")) > 2200:
                errors.append("instagram caption is longer than 2200 characters")
        elif "instagram" in self.platforms:
            if not self.images:
                errors.append("instagram needs at least one image")
            elif len(self.images) > 10:
                errors.append("instagram carousels take at most 10 images")
            for img in self.images:
                if not img.lower().split("?")[0].endswith((".jpg", ".jpeg")):
                    errors.append(f"instagram only accepts JPEG images: {img}")
            if len(self.text_for("instagram")) > 2200:
                errors.append("instagram caption is longer than 2200 characters")
        return errors

    def save(self) -> None:
        front = yaml.safe_dump(self.meta, sort_keys=False, allow_unicode=True,
                               default_flow_style=None, width=1000).strip()
        self.path.write_text(f"---\n{front}\n---\n\n{self.body}\n", encoding="utf-8")


def find_posts() -> list[Path]:
    return sorted(p for p in POSTS_DIR.rglob("*.md")
                  if not p.name.startswith(("_", ".")) and p.name.lower() != "readme.md")


# --------------------------------------------------------------------------
# Publishers
# --------------------------------------------------------------------------

def local_file(img: str) -> Path | None:
    return None if img.startswith(("http://", "https://")) else ROOT / img


def fb_upload_photo(g: Graph, page_id: str, img: str, published: bool,
                    caption: str | None = None) -> dict:
    data: dict = {"published": "true" if published else "false"}
    if caption:
        data["message"] = caption
    path = local_file(img)
    if path is None:
        data["url"] = img
        return g.call("POST", f"{page_id}/photos", data)
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    with path.open("rb") as fh:
        return g.call("POST", f"{page_id}/photos", data,
                      files={"source": (path.name, fh, mime)})


def publish_facebook(g: Graph, page_id: str, post: Post) -> str:
    text = post.text_for("facebook")
    images = post.images
    if post.video:
        # Page video post: Facebook fetches the file from its public URL.
        # (The Reels upload API needs rupload.facebook.com, which the cloud
        # network blocks; /videos works through graph.facebook.com.)
        if post.link and post.link not in text:
            text = f"{text}\n\n{post.link}".strip()
        # No "title": the front matter title is an internal name and must
        # never be published. Facebook shows a video title in place of the
        # caption, so sending it hid the Arabic text and hashtags.
        # No AI disclosure either: Meta lists is_ai_generated for /video_reels
        # and /video_stories, not for /videos, so ai_generated only reaches
        # Instagram. On Facebook add the label in the app if needed.
        data = {"file_url": public_url(post.video), "description": text}
        res = g.call("POST", f"{page_id}/videos", data)
        return res.get("post_id") or res["id"]
    if images and post.link and post.link not in text:
        # Photo posts have no link preview; put the link in the text instead.
        text = f"{text}\n\n{post.link}".strip()
    if not images:
        data = {"message": text}
        if post.link:
            data["link"] = post.link
        return g.call("POST", f"{page_id}/feed", data)["id"]
    if len(images) == 1:
        res = fb_upload_photo(g, page_id, images[0], published=True, caption=text)
        return res.get("post_id") or res["id"]
    data = {"message": text}
    for i, img in enumerate(images):
        photo = fb_upload_photo(g, page_id, img, published=False)
        data[f"attached_media[{i}]"] = f'{{"media_fbid":"{photo["id"]}"}}'
    return g.call("POST", f"{page_id}/feed", data)["id"]


def media_base_url() -> str:
    base = os.environ.get("MEDIA_BASE_URL")
    if base:
        return base.rstrip("/")
    try:
        remote = subprocess.run(["git", "remote", "get-url", "origin"], cwd=ROOT,
                                capture_output=True, text=True, check=True).stdout.strip()
        sha = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT,
                             capture_output=True, text=True, check=True).stdout.strip()
    except (subprocess.CalledProcessError, FileNotFoundError):
        raise PublishError("cannot work out a public URL for repo images; set MEDIA_BASE_URL") from None
    m = re.search(r"github\.com[:/]([^/]+/[^/]+?)(?:\.git)?$", remote)
    if not m:
        raise PublishError("origin is not a GitHub repo; set MEDIA_BASE_URL")
    return f"https://raw.githubusercontent.com/{m.group(1)}/{sha}"


def public_url(img: str) -> str:
    if img.startswith(("http://", "https://")):
        return img
    url = f"{media_base_url()}/{img.lstrip('/')}"
    try:
        ok = requests.head(url, timeout=30, allow_redirects=True).status_code == 200
    except requests.RequestException:
        ok = False
    if not ok:
        raise PublishError(f"{img} is not reachable at {url}. Instagram and Facebook video need a "
                           "public URL: commit and push the file first (the repo must be public), "
                           "or use an https URL in images.")
    return url


def instagram_user_id(g: Graph, page_id: str) -> str:
    ig = os.environ.get("IG_USER_ID")
    if ig:
        return ig
    res = g.call("GET", page_id, {"fields": "instagram_business_account"})
    acct = res.get("instagram_business_account")
    if not acct:
        raise PublishError("this Page has no linked Instagram professional account "
                           "(or the token lacks instagram_basic); set IG_USER_ID")
    return acct["id"]


def wait_for_container(g: Graph, container_id: str, timeout: int = 300) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        status = g.call("GET", container_id, {"fields": "status_code"}).get("status_code")
        if status in (None, "FINISHED"):
            return
        if status in ("ERROR", "EXPIRED"):
            raise PublishError(f"Instagram media container {container_id} ended as {status}")
        time.sleep(5)
    raise PublishError(f"Instagram media container {container_id} not ready after {timeout}s")


def ai_disclosure(post: Post) -> dict:
    """Instagram's AI self-disclosure ("AI info" label), set when a container is
    created. It can't be added after publishing, and Instagram doesn't accept it
    on carousel children, only on the carousel itself."""
    return {"is_ai_generated": "true"} if post.ai_generated else {}


def publish_instagram(g: Graph, page_id: str, post: Post) -> str:
    ig = instagram_user_id(g, page_id)
    caption = post.text_for("instagram")
    if post.video:
        data = {"media_type": "REELS", "video_url": public_url(post.video),
                "caption": caption, "share_to_feed": "true", **ai_disclosure(post)}
        if post.cover:
            data["cover_url"] = public_url(post.cover)
        container = g.call("POST", f"{ig}/media", data)["id"]
        wait_for_container(g, container, timeout=900)
        return g.call("POST", f"{ig}/media_publish", {"creation_id": container})["id"]
    urls = [public_url(i) for i in post.images]
    if len(urls) == 1:
        container = g.call("POST", f"{ig}/media", {"image_url": urls[0], "caption": caption,
                                                   **ai_disclosure(post)})["id"]
    else:
        children = [g.call("POST", f"{ig}/media", {"image_url": u, "is_carousel_item": "true"})["id"]
                    for u in urls]
        for c in children:
            wait_for_container(g, c)
        container = g.call("POST", f"{ig}/media", {"media_type": "CAROUSEL",
                                                   "children": ",".join(children),
                                                   "caption": caption,
                                                   **ai_disclosure(post)})["id"]
    wait_for_container(g, container)
    return g.call("POST", f"{ig}/media_publish", {"creation_id": container})["id"]


PUBLISHERS = {"facebook": publish_facebook, "instagram": publish_instagram}


# --------------------------------------------------------------------------
# Main
# --------------------------------------------------------------------------

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="*", help="publish these post files now, ignoring publish_at")
    ap.add_argument("--dry-run", action="store_true", help="validate and list what would be published")
    args = ap.parse_args()

    load_dotenv(ROOT / ".env")
    tz = ZoneInfo(os.environ.get("DEFAULT_TIMEZONE", "Africa/Cairo"))
    now = dt.datetime.now(dt.timezone.utc)

    explicit = bool(args.files)
    paths = [Path(f).resolve() for f in args.files] if explicit else find_posts()

    due: list[Post] = []
    problems = 0
    for path in paths:
        try:
            post = Post(path)
        except (PublishError, yaml.YAMLError, OSError) as exc:
            print(f"✗ {path}: {exc}")
            problems += 1
            continue
        errors = post.validate(tz)
        if errors:
            print(f"✗ {post.rel}:\n    " + "\n    ".join(errors))
            problems += 1
            continue
        if post.status != "ready" and not (explicit and post.status == "failed"):
            print(f"· {post.rel}: {post.status}, skipped")
            continue
        if not post.pending_platforms():
            print(f"· {post.rel}: already published everywhere, skipped")
            continue
        when = post.publish_at(tz)
        if when and when > now and not explicit:
            print(f"· {post.rel}: scheduled for {when.isoformat()}, not due yet")
            continue
        due.append(post)
        print(f"→ {post.rel}: due for {', '.join(post.pending_platforms())}")

    if args.dry_run or not due:
        print(f"\n{len(due)} post(s) due, {problems} file(s) with problems"
              + (" (dry run, nothing published)" if args.dry_run else ""))
        return 1 if problems else 0

    token = os.environ.get("FB_PAGE_TOKEN", "").strip()
    page_id = os.environ.get("FB_PAGE_ID", "").strip()
    if not token or not page_id:
        print("FB_PAGE_TOKEN and FB_PAGE_ID must be set (environment or .env). Nothing published.")
        return 2
    g = Graph(token, os.environ.get("GRAPH_API_VERSION", "v26.0"))

    failures = 0
    for post in due:
        published = post.published()
        errors = []
        for platform in post.pending_platforms():
            try:
                post_id = PUBLISHERS[platform](g, page_id, post)
            except PublishError as exc:
                errors.append(f"{platform}: {exc}")
                print(f"✗ {post.rel} → {platform}: {exc}")
                continue
            published[platform] = {"id": str(post_id),
                                   "at": dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()}
            print(f"✓ {post.rel} → {platform}: {post_id}")
        if published:
            post.meta["published"] = published
        if errors:
            post.meta["status"] = "failed"
            post.meta["error"] = "; ".join(errors)
            failures += 1
        else:
            post.meta["status"] = "published"
            post.meta.pop("error", None)
        post.save()

    print(f"\nDone: {len(due) - failures} published, {failures} failed. "
          "Commit and push the updated post files.")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
