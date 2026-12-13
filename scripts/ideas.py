#!/usr/bin/env python3
"""Suggest fresh content-idea combinations for Turbo POS.

Samples (pain × feature × persona × hook × frame × format) from
playbook/idea-axes.yml, weighted by each item's `weight`, and skips
combinations already in playbook/idea-bank.md. Prints ready-to-paste
idea-bank rows; Claude then writes the actual hook line and title for each
(see playbook/idea-engine.md). Nothing is written to disk.

Usage:
    python scripts/ideas.py                 # 6 suggestions
    python scripts/ideas.py -n 10 --format carousel
    python scripts/ideas.py --pain drawer_short
    python scripts/ideas.py --seed 42       # reproducible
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
COLS = ["id", "status", "format", "pain", "feature", "persona", "hook", "title", "post", "result"]


def bank_rows() -> list[dict]:
    rows = []
    for line in BANK.read_text(encoding="utf-8").splitlines():
        if not re.match(r"^\|\s*I\d+", line):
            continue
        cells = [c.strip().strip("`") for c in line.strip().strip("|").split("|")]
        rows.append(dict(zip(COLS, cells)))
    return rows


def pick(rng: random.Random, items: dict, keys: list[str] | None = None) -> str:
    keys = keys or list(items)
    weights = [float((items.get(k) or {}).get("weight", 1)) if isinstance(items.get(k), dict) else 1.0
               for k in keys]
    return rng.choices(keys, weights=weights, k=1)[0]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-n", type=int, default=6)
    ap.add_argument("--format", choices=["explainer", "motion", "carousel"])
    ap.add_argument("--pain")
    ap.add_argument("--seed", type=int)
    args = ap.parse_args()

    axes = yaml.safe_load(AXES.read_text(encoding="utf-8"))
    rows = bank_rows()
    used = {(r["pain"], r["feature"], r["format"]) for r in rows if r.get("status") != "dropped"}
    recent_pains = [r["pain"] for r in rows[-6:]]
    next_id = max([int(r["id"][1:]) for r in rows if r["id"][1:].isdigit()] or [0]) + 1

    if args.pain and args.pain not in axes["pains"]:
        sys.exit(f"unknown pain {args.pain!r}; choose from: {', '.join(axes['pains'])}")
    rng = random.Random(args.seed)
    out, tries = [], 0
    while len(out) < args.n and tries < 5000:
        tries += 1
        pain = args.pain or pick(rng, axes["pains"])
        if not args.pain and pain in recent_pains and rng.random() < 0.7:
            continue  # rest pains used in the last 6 ideas
        fmt = args.format or pick(rng, axes["formats"])
        feature = rng.choice(axes["pains"][pain]["features"])
        if (pain, feature, fmt) in used:
            continue
        used.add((pain, feature, fmt))
        out.append({
            "id": f"I{next_id + len(out):03d}", "status": "new", "format": fmt, "pain": pain,
            "feature": feature, "persona": pick(rng, axes["personas"]),
            "hook": pick(rng, axes["hooks"]),
            "frame": rng.choice(axes["formats"][fmt]["frames"]),
        })
    if not out:
        print("No fresh combination left for these filters: add pains/features to idea-axes.yml.")
        return 1

    print("Fresh combinations (write the hook line and title, then paste into playbook/idea-bank.md):\n")
    for o in out:
        p, h = axes["pains"][o["pain"]], axes["hooks"][o["hook"]]
        print(f"- {o['id']} [{o['format']}/{o['frame']}] pain: {p['label']} · feature: {o['feature']} · "
              f"persona: {axes['personas'][o['persona']]['label']} · hook: {h['label']} (e.g. {h['example']})")
    print("\nRows:\n")
    for o in out:
        print(f"| {o['id']} | new | {o['format']} | {o['pain']} | {o['feature']} | {o['persona']} | "
              f"{o['hook']} | <hook line + title> | | |")
    return 0


if __name__ == "__main__":
    sys.exit(main())
