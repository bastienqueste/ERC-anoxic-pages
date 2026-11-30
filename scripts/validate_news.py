#!/usr/bin/env python3
"""Validate data/news.json (and basic sanity of team.json / timeline.json).

Usage:  python3 scripts/validate_news.py
Exit code 0 = OK, 1 = errors found. Standard library only.
"""
import datetime as dt
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CATEGORIES = {"project", "fieldwork", "publication", "team", "event", "outreach", "data"}
REQUIRED = ["id", "date", "title", "category", "summary"]
errors = []


def err(msg):
    errors.append(msg)


def load(name):
    path = ROOT / "data" / name
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        err(f"{name}: invalid JSON ({e})")
        return None


news = load("news.json")
if news is not None:
    items = news.get("items")
    if not isinstance(items, list):
        err("news.json: 'items' must be a list")
        items = []
    seen = set()
    today = dt.date.today()
    prev = None
    for i, it in enumerate(items):
        where = f"news.json item {i} ({it.get('id', '?')})"
        for k in REQUIRED:
            if not str(it.get(k, "")).strip():
                err(f"{where}: missing '{k}'")
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]{2,80}", str(it.get("id", ""))):
            err(f"{where}: id must be lowercase letters/digits/hyphens")
        if it.get("id") in seen:
            err(f"{where}: duplicate id")
        seen.add(it.get("id"))
        try:
            d = dt.date.fromisoformat(str(it.get("date")))
            if d > today + dt.timedelta(days=1):
                err(f"{where}: date is in the future")
            if prev and d > prev:
                err(f"{where}: items must be sorted newest first")
            prev = d
        except ValueError:
            err(f"{where}: date must be YYYY-MM-DD")
        if it.get("category") not in CATEGORIES:
            err(f"{where}: category must be one of {sorted(CATEGORIES)}")
        if len(str(it.get("summary", ""))) > 320:
            err(f"{where}: summary longer than 320 characters")
        if len(str(it.get("title", ""))) > 120:
            err(f"{where}: title longer than 120 characters")
        img = it.get("image")
        if img and not img.startswith("http") and not (ROOT / img).exists():
            err(f"{where}: image '{img}' not found")
        for k in ("link",):
            v = it.get(k)
            if v and not re.match(r"^(https?://|[a-z0-9_\-./#]+$)", v):
                err(f"{where}: '{k}' must be an http(s) URL or a relative path")
        if re.search(r"<\s*script", json.dumps(it), re.I):
            err(f"{where}: HTML/script is not allowed")

load("team.json")
tl = load("timeline.json")
if tl:
    for c in tl.get("conferences", []):
        if not re.fullmatch(r"\d{4}-\d{2}(-\d{2})?", c.get("start", "")):
            err(f"timeline.json conference '{c.get('name')}': bad start date")

if errors:
    print("Validation FAILED:")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print(f"OK: {len(news.get('items', [])) if news else 0} news items valid.")
