#!/usr/bin/env python3
"""IndexNow: tells Bing (and other IndexNow search engines) which pages are new or changed.

  indexnow.py changed OLD_SITEMAP NEW_SITEMAP   prints URLs that are new, or whose lastmod changed
  indexnow.py submit HOST KEY URL...            sends those URLs to IndexNow

The key is public by design: the site serves it at /<key>.txt to prove it owns the host.
Standard library only, so it runs on a bare GitHub runner.
"""
import json, sys, urllib.request, xml.etree.ElementTree as ET

NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"

def pages(path):
    try:
        root = ET.parse(path).getroot()
    except (ET.ParseError, FileNotFoundError):
        return {}
    out = {}
    for url in root.iter(NS + "url"):
        loc = url.findtext(NS + "loc", "").strip()
        if loc and "/tags/" not in loc:          # tag lists are thin pages; not worth pinging
            out[loc] = url.findtext(NS + "lastmod", "").strip()
    return out

def changed(old, new):
    before, after = pages(old), pages(new)
    for loc, lastmod in after.items():
        if loc not in before or before[loc] != lastmod:
            print(loc)

def submit(host, key, urls):
    if not urls:
        print("IndexNow: nothing new to send"); return
    body = json.dumps({"host": host, "key": key, "keyLocation": f"https://{host}/{key}.txt", "urlList": urls}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body,
                                 headers={"Content-Type": "application/json; charset=utf-8"})
    with urllib.request.urlopen(req, timeout=30) as r:   # 200 or 202 means accepted
        print(f"IndexNow: HTTP {r.status} for {len(urls)} URL(s)")
        for u in urls: print("  " + u)

if __name__ == "__main__":
    cmd, *args = sys.argv[1:]
    if cmd == "changed": changed(*args)
    elif cmd == "submit": submit(args[0], args[1], args[2:])
    else: sys.exit(__doc__)
