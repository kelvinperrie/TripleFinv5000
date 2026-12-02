# NZ Triplefin Guide – development notes

*I dunno, they all look the same to me.*

A plain-language, read-only field guide for identifying New Zealand triplefins. It's a static website:
plain HTML, CSS and JavaScript, with no server and no build tools beyond Python.

## Folders

| Folder | What's in it |
|---|---|
| `REQUIREMENTS.md` | Requirements and decisions |
| `content/` | The source of truth: species write-ups, filter features, photo credits, references |
| `tools/` | Python scripts (standard library only) that turn `content/` into site data |
| `site/` | The website itself. This is the folder to publish |
| `sources/` | The Fricke (1994) reference PDF |

## Viewing the site

Open `site/index.html` in a browser. It works straight from the file system.

## After editing content

```
python tools/build_data.py      # rebuilds site/js/data.js from content/
```

To add or replace photos, edit `content/images/credits.json` (only `status: "verified"` photos are used), then:

```
python tools/fetch_images.py    # downloads any missing photos into site/images/
python tools/build_data.py
```

## Publishing

Upload the contents of `site/` to any static host (e.g. GitHub Pages or Netlify).
Most photos are licensed CC BY-NC (non-commercial), so the site must stay non-commercial.
