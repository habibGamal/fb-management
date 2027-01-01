"""Story publishing, tested against a fake Graph API. Publishes nothing.

Run: python -m unittest discover tests
"""
import datetime as dt
import io
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import publish  # noqa: E402


def mp4(seconds):
    """Just enough of an MP4 for the duration check."""
    return (b"\0\0\0\x6cmvhd" + b"\0" * 12 + (1000).to_bytes(4, "big")
            + int(seconds * 1000).to_bytes(4, "big") + b"\0" * 80)


class FakeGraph:
    calls = []
    fail = ()

    def __init__(self, token, version):
        self.token = token

    def scrub(self, text):
        return text.replace(self.token, "***")

    def call(self, method, path, data=None, files=None):
        FakeGraph.calls.append((method, path, dict(data or {})))
        end = path.split("/")[-1]
        if end in FakeGraph.fail:
            raise publish.PublishError(f"{end} failed")
        if method == "GET":
            return {"status_code": "FINISHED", "instagram_business_account": {"id": "IG"},
                    "status": {"video_status": "processing", "uploading_phase": {"status": "complete"}}}
        return {"media": {"id": "C1"}, "media_publish": {"id": "S1"}, "photos": {"id": "P1"},
                "photo_stories": {"post_id": "FS1"}, "feed": {"id": "F1"},
                "video_stories": {"video_id": "V1", "upload_url": publish.RUPLOAD + "x", "post_id": "FV1"},
                }[end]


class Stories(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        for d in ("posts", "stories", "media"):
            (self.root / d).mkdir()
        (self.root / "media/s.mp4").write_bytes(mp4(12))
        (self.root / "media/long.mp4").write_bytes(mp4(61))
        (self.root / "media/s.jpg").write_bytes(b"jpg")
        FakeGraph.calls, FakeGraph.fail = [], ()
        self.upload_ok = True
        for p in (mock.patch.multiple(publish, ROOT=self.root, POSTS_DIR=self.root / "posts",
                                      STORIES_DIR=self.root / "stories", Graph=FakeGraph,
                                      public_url=lambda x: "https://raw/" + x),
                  mock.patch.dict(os.environ, {"FB_PAGE_TOKEN": "SECRET", "FB_PAGE_ID": "PAGE", "IG_USER_ID": "IG"}),
                  mock.patch.object(publish.requests, "post", self.upload)):
            p.start()
            self.addCleanup(p.stop)
        self.uploads = []

    def upload(self, url, **kw):
        self.uploads.append((url, kw["headers"]))
        if not self.upload_ok:
            raise publish.requests.ConnectionError("blocked")
        return mock.Mock(status_code=200)

    def write(self, name, minutes_ago, folder="stories", status="ready", **extra):
        when = dt.datetime.now(dt.timezone.utc) - dt.timedelta(minutes=minutes_ago)
        meta = {"title": name, "platforms": ["facebook", "instagram"], "status": status,
                "publish_at": when.isoformat(), **extra}
        path = self.root / folder / f"{name}.md"
        path.write_text("---\n" + publish.yaml.safe_dump(meta) + "---\n\nnote\n", encoding="utf-8")
        return path

    def run_script(self, *args):
        out = io.StringIO()
        with mock.patch.object(sys, "argv", ["publish.py", *map(str, args)]), redirect_stdout(out):
            code = publish.main()
        self.assertNotIn("SECRET", out.getvalue())
        return code, out.getvalue()

    def posts_made(self):
        return [c[1] for c in FakeGraph.calls if c[0] == "POST"]

    MEDIA = dict(video="media/s.mp4", image="media/s.jpg")

    def test_due_story_goes_out_once(self):
        p = self.write("a", 5, ai_generated=True, **self.MEDIA)
        self.assertEqual(self.run_script("--stories")[0], 0)
        self.assertEqual(self.posts_made(), ["PAGE/video_stories"] * 2 + ["IG/media", "IG/media_publish"])
        media = next(c[2] for c in FakeGraph.calls if c[1] == "IG/media")
        self.assertEqual(media, {"media_type": "STORIES", "is_ai_generated": "true",
                                 "video_url": "https://raw/media/s.mp4"})
        meta = publish.Story(p).meta
        self.assertEqual(meta["status"], "published")
        self.assertEqual({k: v["id"] for k, v in meta["published"].items()}, {"facebook": "FV1", "instagram": "S1"})
        FakeGraph.calls.clear()
        self.run_script("--stories")
        self.assertEqual(FakeGraph.calls, [])

    def test_failed_facebook_video_never_becomes_an_image(self):
        self.upload_ok = False
        p = self.write("a", 5, **self.MEDIA)
        self.assertEqual(self.run_script("--stories")[0], 1)
        self.assertEqual(self.posts_made(), ["PAGE/video_stories", "IG/media", "IG/media_publish"])
        meta = publish.Story(p).meta
        self.assertEqual((meta["status"], list(meta["published"])), ("failed", ["instagram"]))

    def test_image_only_story(self):
        self.write("a", 5, platforms=["facebook"], image="media/s.jpg")
        self.run_script("--stories")
        self.assertEqual(self.posts_made(), ["PAGE/photos", "PAGE/photo_stories"])
        self.assertEqual(FakeGraph.calls[0][2]["published"], "false")

    def test_facebook_video_story(self):
        self.write("a", 5, platforms=["facebook"], ai_generated=True, **self.MEDIA)
        self.run_script("--stories")
        self.assertEqual(self.posts_made(), ["PAGE/video_stories"] * 2)
        self.assertEqual(self.uploads[0][1]["file_url"], "https://raw/media/s.mp4")
        self.assertEqual(FakeGraph.calls[-1][2], {"upload_phase": "finish", "video_id": "V1", "is_ai_generated": "true"})

    def test_plain_run_ignores_stories_and_story_run_ignores_posts(self):
        self.write("s", 5, **self.MEDIA)
        post = self.write("p", 5, folder="posts", platforms=["facebook"])
        self.run_script("--stories")
        self.assertNotIn("PAGE/feed", self.posts_made())
        self.assertEqual(publish.Post(post).status, "ready")
        self.write("s", 5, **self.MEDIA)
        FakeGraph.calls.clear()
        self.run_script()
        self.assertEqual(self.posts_made(), ["PAGE/feed"])

    def test_late_stories_are_missed_not_piled_up(self):
        old = [self.write(f"o{h}", h * 60, **self.MEDIA) for h in (4, 8, 12)]
        self.run_script("--stories", "--dry-run")
        self.assertEqual({publish.Story(p).status for p in old}, {"ready"})
        self.run_script("--stories")
        self.assertEqual(FakeGraph.calls, [])
        self.assertEqual({publish.Story(p).status for p in old}, {"missed"})

    def test_draft_and_future_stay(self):
        self.write("d", 5, status="draft", **self.MEDIA)
        self.write("f", -30, **self.MEDIA)
        self.assertEqual(self.run_script("--stories")[0], 0)
        self.assertEqual(FakeGraph.calls, [])

    def test_partial_failure_retries_only_the_missing_platform(self):
        FakeGraph.fail = ("media",)
        p = self.write("a", 5, **self.MEDIA)
        self.assertEqual(self.run_script("--stories")[0], 1)
        self.assertEqual(publish.Story(p).status, "failed")
        FakeGraph.fail = ()
        FakeGraph.calls.clear()
        self.run_script("--stories")
        self.assertEqual(FakeGraph.calls, [])
        self.run_script(p)
        self.assertEqual(self.posts_made(), ["IG/media", "IG/media_publish"])
        self.assertEqual(publish.Story(p).status, "published")

    def test_validation(self):
        bad = [dict(video="media/long.mp4"), dict(image="media/s.png"), dict(), dict(video="media/none.mp4"),
               dict(image="media/s.jpg", max_delay_minutes=0)]
        for i, extra in enumerate(bad):
            self.write(f"b{i}", 5, **extra)
        code, out = self.run_script("--stories")
        self.assertEqual((code, FakeGraph.calls), (1, []))
        self.assertIn("5 file(s) with problems", out)
        for f in (self.root / "stories").iterdir():
            f.unlink()
        self.write("draft", 5, status="draft", video="media/none.mp4")
        self.assertIn("0 file(s) with problems", self.run_script("--stories")[1])


if __name__ == "__main__":
    unittest.main()
