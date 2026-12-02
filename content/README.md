# Content – status

Drafted 2026-12-02. Source of truth for site content; the site build will convert these into its data files.

- `species/*.md` – one file per species (24). The top block holds structured data (names, ids, size, depth, region,
  draft filter features); the body is the plain-language write-up.
- `images/credits.json` – 70 photos (up to 3 per species) from iNaturalist with acceptable licences (47 CC BY-NC, 23 CC BY).
  28 are the site owner's own photos, which are preferred where a clear one exists. Replaced photos are logged in `images/replaced.json`.
- `sources.json` – source register (S1 Fricke 1994, S2 iNaturalist NZ, S3 WoRMS).

- `features.json` – filter vocabulary (10 categories). Each species file lists its values under `features:`.

Conventions:
- `**unverified**` after a statement = shown on the site as a "needs to be confirmed" label (REQUIREMENTS R2.6).
  A trailing `?` on a feature value means the same thing.
- The "Photos (candidates)" and "Still to confirm" sections are working notes and are not shown on the site.
- `max_body_length_cm` is the largest specimen measured in Fricke 1994, tail fin not included.

## Done (2026-12-02)

- Look-alikes: ordered by iNaturalist corrected-ID counts (`/v1/identifications/similar_species`, NZ), plus look-alikes
  from the book. 9 links are deliberately one-way (rare species point to common ones, but not the reverse).
- Filter features: all values checked against `features.json` (no unknown values, every option used).

## Still to do

1. **Second source for colour in life**: S1 only gives preserved ("in alcohol") colours for Giant, Cryptic, Ocellate and
   Kermadec triplefins, and doesn't separate the Spectacled from the Longfinned Triplefin.
2. **Māori names**: S1 gives Kokopili (Mottled, Estuarine, Robust), Kokopu (Longfinned) and Hetarua (Brown Topknot).
   iNaturalist gives "Heratua"/"Hetarua" for both topknots and "Kekegop" for the Common Triplefin, which looks wrong.
   They may be shown tagged **unverified**; "Kekegop" is not shown. Verify against Te Papa / Te Aka.
3. **Photo ID checks**: photos flagged `id_check: pending` in credits.json (Obscure, Brown Topknot, Thripenny, Robust)
   need a closer look; Obscure Triplefin may need to use the placeholder.
4. ~~Download photos~~ done 2026-12-02 (tools/fetch_images.py, iNaturalist "medium" size).
