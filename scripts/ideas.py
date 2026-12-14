#!/usr/bin/env python3
"""Suggest fresh content ideas for Turbo POS, starting from real scenes.

Samples (scene × angle × format × feature) from playbook/idea-axes.yml,
weighted by `weight`, and keeps variety: it skips combinations already in
playbook/idea-bank.md, rests the clusters and angles used in the last few
ideas, and never repeats a cluster or angle inside one batch. Claude then
writes the hook line for each (playbook/idea-engine.md). Nothing is written.

Usage:
    python scripts/ideas.py                    # 6 suggestions
    python scripts/ideas.py -n 10 --format carousel
    python scripts/ideas.py --cluster kitchen
    python scripts/ideas.py --seed 42          # reproducible
"""

from __future__ import annotations

import argparse
import random
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
AXES = ROOT / "playbook" / "idea-axes.yml"
BANK = ROOT / "playbook" / "idea-bank.md"
COLS = ["id", "status", "format", "scene", "feature", "angle", "hook", "post", "result"]


def bank_rows() -> list[dict]:
    rows = []
    for line in BANK.read_text(encoding="utf-8").splitlines():
        if not re.match(r"^\|\s*I\d+", line):
            continue
        cells = [c.strip().strip("`") for c in line.strip().strip("|").split("|")]
        rows.append(dict(zip(COLS, cells)))
    return rows


def weighted(rng: random.Random, items: dict, keys: list[str]) -> str:
    return rng.choices(keys, weights=[float(items[k].get("weight", 1)) for k in keys], k=1)[0]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-n", type=int, default=6)
    ap.add_argument("--format", choices=["explainer", "motion", "carousel"])
    ap.add_argument("--cluster")
    ap.add_argument("--seed", type=int)
    args = ap.parse_args()

    axes = yaml.safe_load(AXES.read_text(encoding="utf-8"))
    scenes, angles = axes["scenes"], axes["angles"]
    if args.cluster and args.cluster not in axes["clusters"]:
        sys.exit(f"unknown cluster {args.cluster!r}; choose from: {', '.join(axes['clusters'])}")

    rows = bank_rows()
    live = [r for r in rows if r.get("status") != "dropped"]
    used = {(r["scene"], r["angle"], r["format"]) for r in live}
    recent = live[-4:]
    rest_clusters = {scenes[r["scene"]]["cluster"] for r in recent if r["scene"] in scenes}
    rest_angles = {r["angle"] for r in recent}
    next_id = max([int(r["id"][1:]) for r in rows if r["id"][1:].isdigit()] or [0]) + 1

    rng = random.Random(args.seed)
    out: list[dict] = []
    for _ in range(5000):
        if len(out) >= args.n:
            break
        pool = [k for k in scenes if not args.cluster or scenes[k]["cluster"] == args.cluster]
        scene = weighted(rng, scenes, pool)
        cluster = scenes[scene]["cluster"]
        batch_clusters = {scenes[o["scene"]]["cluster"] for o in out}
        if not args.cluster and (cluster in batch_clusters or
                                 (cluster in rest_clusters and rng.random() < 0.8)):
            continue
        angle_pool = [a for a in scenes[scene].get("angles") or angles
                      if not args.format or args.format in angles[a]["formats"]]
        if not angle_pool:
            continue
        angle = weighted(rng, angles, angle_pool)
        if angle in {o["angle"] for o in out} or (angle in rest_angles and rng.random() < 0.8):
            continue
        fmt = args.format or rng.choice(angles[angle]["formats"])
        if (scene, angle, fmt) in used:
            continue
        used.add((scene, angle, fmt))
        out.append({"id": f"I{next_id + len(out):03d}", "scene": scene, "angle": angle, "format": fmt,
                    "feature": rng.choice(scenes[scene]["features"])})
    if not out:
        print("No fresh combination left for these filters: add scenes or angles to idea-axes.yml.")
        return 1

    print("Fresh ideas (write a hook line for each, then paste the rows into playbook/idea-bank.md):\n")
    for o in out:
        s, a = scenes[o["scene"]], angles[o["angle"]]
        print(f"- {o['id']} [{o['format']} · {o['angle']}] {s['scene']}\n"
              f"    angle: {a['how']}\n    feature: {o['feature']} · source: {s.get('source', '?')}")
    print("\nRows:\n")
    for o in out:
        print(f"| {o['id']} | new | {o['format']} | {o['scene']} | {o['feature']} | {o['angle']} | "
              f"<hook line> | | |")
    return 0


if __name__ == "__main__":
    sys.exit(main())
