#!/usr/bin/env python3
"""Download the selected iNaturalist photos listed in content/images/credits.json into site/images/.

Only photos with status "verified" (licence confirmed) are downloaded. Photos are fetched at
iNaturalist's "medium" size (max 500 px). The credits file is updated with the local file name
and a description of the modification. Standard library only.

Usage:  python tools/fetch_images.py
"""
import json, os, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CREDITS = os.path.join(ROOT, "content", "images", "credits.json")
OUT_DIR = os.path.join(ROOT, "site", "images")
HEADERS = {"User-Agent": "nz-triplefin-guide/1.0 (static field guide build script)"}
MODIFICATION = "Resized by iNaturalist to its 'medium' size (max 500 px). Not cropped or otherwise altered."


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    credits = json.load(open(CREDITS, encoding="utf-8"))
    got = skipped = failed = 0
    for c in credits:
        if c.get("status") != "verified":
            skipped += 1
            continue
        url = c["photo_original_url"].replace("/original.", "/medium.")
        ext = os.path.splitext(url)[1].lower() or ".jpg"
        name = f"{c['image_id']}{ext}"
        path = os.path.join(OUT_DIR, name)
        if not os.path.exists(path):
            try:
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=60) as r:
                    data = r.read()
                if not data[:4] in (b"\xff\xd8\xff\xe0", b"\xff\xd8\xff\xe1", b"\xff\xd8\xff\xdb", b"\xff\xd8\xff\xee") and not data.startswith((b"\x89PNG", b"GIF8")):
                    raise ValueError("not a JPEG/PNG/GIF image")
                open(path, "wb").write(data)
                got += 1
                time.sleep(0.5)
            except Exception as e:  # keep going; the site falls back to the placeholder
                print("FAILED", c["image_id"], url, e)
                failed += 1
                continue
        c["local_file"] = f"images/{name}"
        c["modifications"] = MODIFICATION
    json.dump(credits, open(CREDITS, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    print(f"downloaded {got}, failed {failed}, skipped (not verified) {skipped}")


if __name__ == "__main__":
    main()
