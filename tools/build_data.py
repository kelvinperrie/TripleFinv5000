#!/usr/bin/env python3
"""Build site/js/data.js from the content/ folder. Standard library only.

Reads:  content/species/*.md, content/features.json, content/images/credits.json, content/sources.json
Writes: site/js/data.js  (window.TRIPLEFIN_DATA = {...})

The data is embedded as a script (not fetched as JSON) so the site also works when opened
straight from the file system.

Usage:  python tools/build_data.py
"""
import glob, html, json, os, re, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
OUT = os.path.join(ROOT, "site", "js", "data.js")

HIDDEN_SECTIONS = ("Photos", "Still to confirm")   # working notes, not shown on the site
UNVERIFIED_HTML = '<span class="unverified" title="This needs to be confirmed">unverified</span>'


# ---------- front matter ----------
def split_top(s):
    parts, depth, cur = [], 0, ""
    for ch in s:
        if ch in "([{":
            depth += 1
        elif ch in ")]}":
            depth -= 1
        if ch == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    parts.append(cur)
    return [p.strip() for p in parts if p.strip()]


def scalar(v):
    v = v.strip()
    if v in ("", "null", "~"):
        return None
    if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
        return v[1:-1]
    if v.startswith("[") and v.endswith("]"):
        return [scalar(x) for x in split_top(v[1:-1])]
    if v.startswith("{") and v.endswith("}"):
        d = {}
        for p in split_top(v[1:-1]):
            k, _, val = p.partition(":")
            d[k.strip()] = scalar(val)
        return d
    if re.fullmatch(r"-?\d+", v):
        return int(v)
    if re.fullmatch(r"-?\d+\.\d+", v):
        return float(v)
    return v


def parse_front_matter(fm):
    data, key = {}, None
    for raw in fm.splitlines():
        line = re.sub(r"\s+#\s.*$", "", raw).rstrip()
        if not line.strip():
            continue
        if not line.startswith(" "):
            k, _, v = line.partition(":")
            key = k.strip()
            data[key] = scalar(v) if v.strip() else None
        else:
            s = line.strip()
            if s.startswith("- "):
                if not isinstance(data[key], list):
                    data[key] = []
                data[key].append(scalar(s[2:]))
            else:
                if not isinstance(data[key], dict):
                    data[key] = {}
                k, _, v = s.partition(":")
                data[key][k.strip()] = scalar(v)
    return data


# ---------- markdown (the small subset used in content files) ----------
def inline(s):
    s = html.escape(s, quote=False)
    s = s.replace("**unverified**", UNVERIFIED_HTML)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", s)
    return s


def parse_sections(body):
    sections, cur = [], None
    for line in body.splitlines():
        if line.startswith("## "):
            cur = {"title": line[3:].strip(), "blocks": []}
            sections.append(cur)
            continue
        if cur is None:
            continue
        blocks = cur["blocks"]
        if line.startswith("- "):
            if not blocks or blocks[-1][0] != "ul":
                blocks.append(["ul", []])
            blocks[-1][1].append(line[2:].strip())
        elif line.startswith("  ") and line.strip() and blocks and blocks[-1][0] == "ul":
            blocks[-1][1][-1] += " " + line.strip()
        elif not line.strip():
            if blocks and blocks[-1][0] == "p":
                blocks.append(["gap", None])
        else:
            if blocks and blocks[-1][0] == "p":
                blocks[-1][1] += " " + line.strip()
            else:
                blocks.append(["p", line.strip()])
    for s in sections:
        s["blocks"] = [b for b in s["blocks"] if b[0] != "gap"]
    return sections


def blocks_to_html(blocks, item_hook=None):
    out = []
    for kind, val in blocks:
        if kind == "p":
            out.append(f"<p>{inline(val)}</p>")
        else:
            items = [inline(x) for x in val]
            if item_hook:
                items = [item_hook(x) for x in items]
            out.append("<ul>" + "".join(f"<li>{x}</li>" for x in items) + "</ul>")
    return "".join(out)


# ---------- build ----------
def main():
    features = json.load(open(os.path.join(CONTENT, "features.json"), encoding="utf-8"))
    credits = json.load(open(os.path.join(CONTENT, "images", "credits.json"), encoding="utf-8"))
    sources = json.load(open(os.path.join(CONTENT, "sources.json"), encoding="utf-8"))
    vocab = {c["id"]: {o["id"] for o in c["options"]} for c in features["categories"]}

    raw = {}
    for f in sorted(glob.glob(os.path.join(CONTENT, "species", "*.md"))):
        text = open(f, encoding="utf-8").read()
        _, fm, body = text.split("---\n", 2)
        raw[os.path.basename(f)[:-3]] = (parse_front_matter(fm), body)
    name_to_id = {fm["common_name"]: sid for sid, (fm, _) in raw.items()}

    species, problems = [], []
    for sid, (fm, body) in raw.items():
        def link_lookalike(item, sid=sid):
            m = re.match(r"<strong>(.+?)</strong>:", item)
            if m and m.group(1) in name_to_id:
                other = name_to_id[m.group(1)]
                item = (f'<a href="#/species/{other}"><strong>{m.group(1)}</strong></a>:' + item[m.end():] +
                        f' <a class="compare-link" href="#/compare/{sid},{other}">Compare side by side</a>')
            return item

        sections, nutshell, key_feature, look_for = [], "", "", []
        for s in parse_sections(body):
            if s["title"].startswith(HIDDEN_SECTIONS):
                continue
            if s["title"] == "In a nutshell":
                nutshell = " ".join(inline(v) for k, v in s["blocks"] if k == "p")
                continue
            if s["title"] == "Look for":
                for k, v in s["blocks"]:
                    if k == "ul":
                        look_for += [inline(x) for x in v]
                key_feature = look_for[0] if look_for else ""
            hook = link_lookalike if s["title"] == "Easily confused with" else None
            title = "References" if s["title"] == "Sources" else s["title"]
            sections.append({"title": title, "html": blocks_to_html(s["blocks"], hook)})

        feats = {}
        for cat, vals in (fm.get("features") or {}).items():
            lst = []
            for v in vals or []:
                unv = v.endswith("?")
                vid = v.rstrip("?")
                if vid not in vocab.get(cat, ()):
                    problems.append(f"{sid}: {cat}={v} not in features.json")
                lst.append({"id": vid, "unverified": unv})
            feats[cat] = lst

        imgs = []
        for c in sorted((c for c in credits if c["species_id"] == sid), key=lambda c: c["order"]):
            if c.get("status") != "verified" or not c.get("local_file"):
                continue  # never show a photo without a confirmed licence (R5.3)
            if not os.path.exists(os.path.join(ROOT, "site", c["local_file"])):
                problems.append(f"{sid}: missing image file {c['local_file']}")
                continue
            imgs.append({
                "id": c["image_id"], "file": c["local_file"], "author": c["author"],
                "license": c["license_name"], "license_url": c["license_url"],
                "source": c["source_page"], "observation": c["observation_url"],
                "observed_on": c.get("observed_on"), "place": c.get("place"),
                "id_unverified": str(c.get("id_check", "")).startswith("pending"),
                "note": c.get("caption_note"),
            })

        maori = fm.get("maori_name")
        species.append({
            "id": sid,
            "common_name": fm["common_name"],
            "other_names": fm.get("other_names") or [],
            "maori_name": maori,  # all Māori names are unverified for now (R2.4a)
            "scientific_name": fm["scientific_name"],
            "authority": fm.get("authority"),
            "old_names": fm.get("old_names") or [],
            "inat_taxon_id": fm.get("inat_taxon_id"),
            "inat_observations": fm.get("inat_observations"),
            "how_often_seen": fm.get("how_often_seen"),
            "max_body_length_cm": fm.get("max_body_length_cm"),
            "depth_m": fm.get("depth_m"),
            "region_text": fm.get("region"),
            "features": feats,
            "look_alikes": fm.get("look_alikes") or [],
            "nutshell": nutshell,
            "key_feature": key_feature,
            "look_for": look_for,
            "sections": sections,
            "images": imgs,
        })

    if problems:
        print("PROBLEMS:\n  " + "\n  ".join(problems))
        sys.exit(1)

    data = {
        "built": datetime.date.today().isoformat(),
        "inat_snapshot": "2026-12-02",
        "features": features,
        "species": species,
        "sources": sources,
        "credits": [c for c in credits if c.get("status") == "verified" and c.get("local_file")],
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("// Generated by tools/build_data.py - do not edit by hand.\n")
        f.write("window.TRIPLEFIN_DATA = ")
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write(";\n")
    print(f"wrote {OUT}: {len(species)} species, {sum(len(s['images']) for s in species)} photos")


if __name__ == "__main__":
    main()
