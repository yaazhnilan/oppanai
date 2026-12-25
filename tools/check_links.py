#!/usr/bin/env python3
"""Check every video and source link in lessons.js. Changes nothing.

Usage: python3 tools/check_links.py
Exit code: 0 all fine, 1 something needs a look, 2 some links could not be checked.
"""
import json, pathlib, re, sys, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

TEXT = (pathlib.Path(__file__).resolve().parent.parent / "lessons.js").read_text(encoding="utf-8")
AGENT = {"User-Agent": "Mozilla/5.0 (compatible; link-check)"}


def links():
    head, body = TEXT.split("const L=[", 1)
    for title, url in re.findall(r"^ \w+:\['((?:[^'\\]|\\.)*)','(?:[^'\\]|\\.)*','(https://[^']+)'\]", head, re.M):
        yield "source", title, url
    for block in re.findall(r"^ v:\[(.*?)\],r:\[", body, re.M):
        for vid, title in re.findall(r"\['([\w-]{11})','((?:[^'\\]|\\.)*)','(?:ta|en|)'\]", block):
            yield "video", title, "https://www.youtube.com/watch?v=" + vid


def check(item):
    kind, title, url = item
    # YouTube answers 200 for removed videos, so ask its oEmbed service instead of the page.
    target = url if kind == "source" else "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(url, safe="")
    try:
        with urllib.request.urlopen(urllib.request.Request(target, headers=AGENT), timeout=20) as r:
            if kind == "video":
                now = json.loads(r.read())
                return "ok", kind, title, url, f'now "{now.get("title")}" by {now.get("author_name")}'
            return "ok", kind, title, url, "" if r.url == url else "moved to " + r.url
    except urllib.error.HTTPError as e:
        if e.code in (404, 410) or (kind == "video" and e.code == 400):
            return "GONE", kind, title, url, f"HTTP {e.code}"
        if kind == "video" and e.code in (401, 403):
            return "LOOK", kind, title, url, f"HTTP {e.code}: private, or embedding is off"
        return "unchecked", kind, title, url, f"HTTP {e.code}: the site refused an automatic check"
    except Exception as e:  # network blocked, timed out, bad reply
        return "unchecked", kind, title, url, str(e)[:120]


def main():
    items = list(links())
    with ThreadPoolExecutor(8) as pool:
        rows = list(pool.map(check, items))
    for state, kind, title, url, more in sorted(rows, key=lambda r: ["GONE", "LOOK", "unchecked", "ok"].index(r[0])):
        print(f"{state:10}{kind:7}{title}\n{'':17}{url}" + (f"\n{'':17}{more}" if more else ""))
    n = {s: sum(r[0] == s for r in rows) for s in ("ok", "GONE", "LOOK", "unchecked")}
    print(f"\n{len(rows)} links: {n['ok']} ok, {n['GONE']} gone, {n['LOOK']} to look at, {n['unchecked']} not checked")
    return 1 if n["GONE"] or n["LOOK"] else 2 if n["unchecked"] else 0


if __name__ == "__main__":
    sys.exit(main())
