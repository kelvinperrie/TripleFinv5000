# NZ Triplefin Guide – Requirements

Status: **v1.0 built** (2026-12-02). Site in `site/`; see README.md. Decisions in section 10.

Site name: **NZ Triplefin Guide**
Tagline (shown in smaller text under the name): *"I dunno, they all look the same to me"*

## 1. Purpose

A website that helps everyday people (snorkellers, divers, rock-poolers, students) identify the
triplefin fishes (family Tripterygiidae) commonly found in shallow New Zealand waters.

## 2. Audience & tone

- R2.1 Text is written in plain, everyday language. Scientific jargon is avoided.
- R2.2 Basic fish anatomy terms are allowed (dorsal fin, pectoral fin, pelvic fin, anal fin, tail fin,
  snout, gill cover, lateral line). A labelled triplefin diagram explains them, including the
  three separate dorsal fins that give triplefins their name.
- R2.3 Where a technical term is unavoidable, it is explained in plain words the first time it appears
  (or via a tooltip / glossary link).
- R2.4 Each species shows its common name first (as used on iNaturalist NZ), then its Māori name where
  one is known and verified, then the scientific name. Other common names are listed as "also known as",
  because names differ between sources (e.g. "mottled triplefin" refers to *F. capito* on iNaturalist
  but to *F. malcolmi* in Fricke 1994).
- R2.4a Māori names may be shown before they're checked against a trusted source (e.g. Te Papa, Te Aka Māori
  Dictionary), but must carry the **unverified** tag until then (see R2.6). Names that look wrong
  (e.g. "Kekegop") are not shown at all.
- R2.6 **Unverified information**: any displayed fact we're not sure about (e.g. taken from photos only, from
  descriptions of preserved specimens, or not yet confirmed by a second source) is followed by a visible
  **unverified** tag. In content files this is written as `**unverified**` straight after the statement.
  The site renders it as a small, clearly visible label, with a tooltip saying "This needs to be confirmed".
  In feature lists, unverified values are written with a trailing `?` (e.g. `red-orange?`); they still count for
  filtering, and the species page shows the tag next to that feature.
- R2.5 Features that need a microscope, a dead specimen or counting (scale counts, spine counts,
  pore counts, which the 1994 source's key relies on heavily) are **not** used for identification on the
  site. Only features that can be seen on a live fish or in a photo are used.

## 3. Species content

- R3.1 The site covers every triplefin species recorded on iNaturalist NZ (24 species, see section 8).
  The data model must allow more species to be added later.
- R3.2 Each species has:
  - Common name, other common names, Māori name (if verified), scientific name (current accepted name),
    older names (synonyms) where useful
  - **How often it's seen**: Common / Occasional / Rare (see R3.4), shown as a badge on cards and the detail page
  - Link to the species on iNaturalist NZ (by iNaturalist taxon id)
  - One or more photos (with attribution, see section 5). Ideally separate photos for different looks
    (male, female, breeding male, juvenile)
  - Typical adult size (cm)
  - Common habitat (e.g. rock pools, shallow kelp reef, sheltered harbours/estuaries, deep walls, sand edges)
  - Typical depth range
  - Distribution within NZ (e.g. North Island only, nationwide, southern)
  - General appearance description
  - **Key distinguishing features**: what tells it apart from other triplefins
    (the most important content; shown prominently, e.g. as a short bulleted "Look for:" list)
  - **"Easily confused with"**: look-alike species, each with a one-line "how to tell them apart"
  - Variation notes: male breeding colours, females, juveniles, colour changes
  - Behaviour notes where they help identification (e.g. perches on rocks, swims at an angle, hides in cracks)
  - Source references for the facts stated (source id + page)
- R3.3 Taxonomy follows current accepted names (checked against WoRMS and Te Papa / NIWA), not only the
  1994 source, because several names have changed since (e.g. *Grahamina* species are now generally
  placed in *Forsterygion*). Old names are listed as synonyms so users of older books can find them.
- R3.4 "How often it's seen" rating is based on the number of iNaturalist NZ observations
  (snapshot 2026-12-02, source S2):
  - **Common**: 300 or more observations
  - **Occasional**: 50–299 observations
  - **Rare**: fewer than 50 observations
  The site explains in plain words that this reflects how often people photograph and record the fish,
  not exact population size (e.g. rock-pool species near towns get recorded more than deep-water ones).
  The snapshot date and counts are stored in the data so the ratings can be refreshed later.
- R3.5 The species list can be sorted by how often each species is seen (default, most common first) or by name.
  It can also be filtered by rating.

## 4. Identification filter

- R4.1 The user can select observable features; the displayed species list narrows to those that match.
- R4.2 Feature categories. **The agreed list is `content/features.json`** (10 categories, plus the rules for unknown
  values and size matching). The table below was the first draft and is kept for history:
  | Category | Example options |
  |---|---|
  | Body pattern | broad dark vertical bands; dark saddles on the back only; checkerboard; diamond/net pattern; spots; mottled; dark stripe along the side; plain |
  | Where the bands are | whole body; back half only |
  | Overall colour | brown/fawn; red/orange; black (breeding male); yellow with black head (breeding male); pale/sandy |
  | Eye colour | blue; gold; other |
  | Head markings | bright orange blotches on head; dark stripe behind the eye; "spectacles" round the eye; dark head |
  | Fins | black spot (with white edge) at base of pectoral fin; long, tall or pointed first dorsal fin; long snout; first and second dorsal fins joined |
  | Body shape | typical slender triplefin; tall, flattened body (topknot-like); large heavy head |
  | Size | small (<6 cm); medium (6–10 cm); large (>10 cm) |
  | Habitat | rock pool / intertidal; shallow reef & kelp; deep reef walls & overhangs; harbour/estuary; sand and rubble edges |
  | Region | North Island; South Island; nationwide |
  | Behaviour | perched on rock; swims at an angle (head up); hides in cracks/under rocks |
- R4.3 Each feature option has a short plain-language label and, where possible, a small illustration or
  example photo showing what it means.
- R4.4 Filter results update immediately (no page reload).
- R4.5 The user can clear all filters, and clear individual filters.
- R4.6 Species with several looks (male vs female, breeding male, juvenile) are stored as separate
  "forms". A species matches if **any** of its forms matches, and the matching form's photo is shown.
- R4.7 Matching logic (decided): options in the same category are OR; categories are AND.
  Below the exact matches, a "Close matches" section shows species that match all but one selected
  category, with the feature that doesn't match named (e.g. "doesn't usually have blue eyes"),
  so one wrong choice doesn't hide the right fish.
- R4.8 If nothing matches, show a helpful message suggesting which filter to remove.
- R4.9 Each feature has a "not sure / skip" default (no selection = ignored).
- R4.10 If a species has no recorded value for a category, that category doesn't rule it out (unknown is not "no").
  Exception: the "stand-out mark" categories (Eyes, Head, Fins – marked `missing_means_no` in features.json) list
  distinctive marks only, so a species without the chosen mark doesn't match. (Changed during build, 2026-12-02:
  without this, choosing "blue eyes" still showed 21 of 24 species.)
- R4.11 Size filter: the user picks the size of the fish they saw. A species matches if its largest recorded body
  length (tail not included) is at least that size, so young fish of big species are never ruled out.
- R4.12 Look-alikes are ordered by how often iNaturalist users mixed the two up (corrected identifications, S2),
  then by look-alikes from the book. Each one says in plain words how to tell the two apart, and links to that species.
- R4.13 An "Is it even a triplefin?" tip box explains the three separate fins along the back, and names the
  non-triplefins most often mistaken for them on iNaturalist: Crested Blenny (one long back fin), bullies
  (two back fins), weedfishes, and scorpionfish/sea perch.
- R4.14 A "Why doesn't the colour match?" tip box (Identify page, repeated on How to use) explains that triplefins
  change colour and that breeding males can look very different, with examples from the species content:
  Common Triplefin (almost black), Yellow-and-black Triplefin (yellow with black head), Yaldwyn's Triplefin
  (orange-red with grey head). (Added 2026-12-05.)

## 5. Sources & image attribution (mandatory)

- R5.1 Every fact is traceable to a source. A central source register (data file) records:
  id, title, author(s), year, publisher/URL, date accessed, notes.
- R5.2 Every image has an attribution record with:
  - Author / photographer name
  - Original location (source page URL, or publication + page/plate)
  - Licence name (e.g. CC BY 4.0) and licence URL
  - Date retrieved
  - Modifications made (cropped, resized, etc.)
  - Status: `verified` or `incomplete – needs follow-up`
- R5.3 If the author or licence cannot be found, the image is still recorded with at least its source
  location and marked `incomplete` so the owner can follow up. Incomplete images are **never** shown on the
  site. Only images with a confirmed author and an acceptable licence are displayed (decided).
- R5.3a If a species has no displayable image, a placeholder image is shown: a simple outline of a
  triplefin (showing the three dorsal fins) with the text "No photo yet". The placeholder is drawn for
  this project (e.g. SVG), so it has no licence issues. The placeholder is also used for species forms
  (e.g. breeding male) that have no photo.
- R5.4 Attribution is shown with each image (caption or info button) and on a "Sources & Credits" page
  listing all images and references.
- R5.5 Acceptable image licences: public domain / CC0, CC BY, CC BY-SA, CC BY-NC, CC BY-NC-SA
  (site is non-commercial). Not acceptable: ND (no-derivatives) licences if the image is cropped or
  resized beyond what the licence allows, and "all rights reserved" images without written permission.
- R5.6 The site displays a licence notice for its own content, and for share-alike images notes that
  the same licence applies to them.
- R5.7 Illustrations and photos from the Fricke (1994) book are under copyright and are **not**
  reproduced. The book is used as a factual reference only.
- R5.8 Likely image sources (searched by Claude): iNaturalist NZ (licence per photo; research-grade
  observations preferred), Wikimedia Commons, Te Papa Collections Online (check each item's licence),
  Flickr (CC-licensed only).

## 6. Pages / UI

- R6.1 Identify page (home): filter panel + grid of species cards (photo, common name, one-line key feature).
- R6.2 Species detail page: full content from R3.2, photo gallery with credits, look-alikes.
- R6.3 Compare view (nice-to-have): pick 2–3 species side by side to compare distinguishing features.
- R6.4 "How to use / triplefin anatomy" page with a labelled diagram and tips for photographing a fish
  so it can be identified (e.g. side-on, show the fins and head).
- R6.5 Sources & Credits page.
- R6.6 Mobile-first: usable on a phone at the beach (large tap targets, readable in bright light).
  Filters collapse into a drawer on small screens.
- R6.7 Accessible: alt text on all images, keyboard usable, good colour contrast.
- R6.8 Read-only field guide. No user accounts, sighting submissions, photo uploads or comments.

## 7. Technical

- R7.1 Plain static website: HTML, CSS and vanilla JavaScript. No build step, no server, no database.
- R7.2 Content (species, forms, features, sources, image credits) is stored in JSON data files, separate
  from page code, so content can be edited without touching code.
- R7.3 Images are stored in the project, resized for the web (and a thumbnail size), and linked to their
  attribution record by image id.
- R7.4 Hostable for free on GitHub Pages or Netlify.
- R7.5 Must work when opened from a simple local web server for testing (note: loading JSON files
  via `fetch` does not work from `file://` in most browsers; either use a local server or embed data as JS).
- R7.6 Nice-to-have: works offline once loaded (service worker), for use away from mobile coverage.

## 8. Species list

All 24 triplefin species recorded on iNaturalist NZ (S2: place "New Zealand" id 6803, family
Tripterygiidae id 81862; snapshot 2026-12-02 via the iNaturalist API `observations/species_counts`).
Common names and scientific names are as used on iNaturalist. "S1 page" is the species account in Fricke 1994.
Māori names come from iNaturalist and are **unverified** (not displayed until checked, see R2.4a).

| # | Common name (iNat) | Also known as | Māori (unverified) | Scientific name (iNat) | Name in S1 if different | S1 page | iNat taxon id | iNat obs. | How often seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Common Triplefin | Common threefin | Kekegop (*looks wrong, verify*) | *Forsterygion lapillum* | | 320 | 410520 | 1795 | Common |
| 2 | Twister | Aotearoa triplefin | | *Bellapiscis medius* | | 132 | 445691 | 1255 | Common |
| 3 | Variable Triplefin | Variable threefin, many-rayed threefin, striped triplefin | | *Forsterygion varium* | | 341 | 410522 | 642 | Common |
| 4 | Blue-eyed Triplefin | | | *Notoclinops segmentatus* | | 487 | 411174 | 425 | Common |
| 5 | Estuarine Triplefin | Cockabully | Kokopili | *Forsterygion nigripenne* | *Grahamina nigripenne* | 391 | 446021 | 411 | Common |
| 6 | Mottled Triplefin | Spotted robust triplefin | Kokopili | *Forsterygion capito* | *Grahamina capito* | 378 | 446018 | 393 | Common |
| 7 | Oblique-swimming Triplefin | | | *Forsterygion maryannae* | *Obliquichthys maryannae* | 514 | 446020 | 264 | Occasional |
| 8 | Spectacled Triplefin | | | *Ruanoho whero* | not a separate species in S1, **verify** | – | 410529 | 252 | Occasional |
| 9 | Mottled Twister | Rockpool triplefin | | *Bellapiscis lesleyae* | | 126 | 445690 | 242 | Occasional |
| 10 | Banded Triplefin | Mottled triplefin (S1 name) | | *Forsterygion malcolmi* | | 331 | 410521 | 191 | Occasional |
| 11 | Yaldwyn's Triplefin | | | *Notoclinops yaldwyni* | | 494 | 411169 | 169 | Occasional |
| 12 | Robust Triplefin | Tasmanian robust triplefin, bare-backed threefin, multifid-tentacled robust triplefin | Kokopili | *Forsterygion gymnotum* | *Grahamina gymnota* (p. 387); iNat also treats *G. signata* (p. 395) as this species | 387, 395 | 485516 | 130 | Occasional |
| 13 | Yellow-and-black Triplefin | Yellowblack triplefin | | *Forsterygion flavonigrum* | | 314 | 118575 | 129 | Occasional |
| 14 | Scaly-headed Triplefin | NZ scaly-headed triplefin | | *Karalepis stewarti* | | 444 | 446135 | 105 | Occasional |
| 15 | Longfinned Triplefin | | | *Ruanoho decemdigitatus* | | 521 | 446459 | 79 | Occasional |
| 16 | Blue-dot Triplefin | | | *Notoclinops caerulepunctus* | | 482 | 411173 | 64 | Occasional |
| 17 | Cryptic Triplefin | | | *Cryptichthys jojettae* | | 168 | 410523 | 48 | Rare |
| 18 | Brown Topknot | Heratua blenny | Heratua | *Notoclinus compressus* | | 503 | 446247 | 41 | Rare |
| 19 | New Zealand Topknot | | Hetarua (*spelling differs from #18, verify*) | *Notoclinus fenestratus* | | 507 | 446248 | 37 | Rare |
| 20 | Giant Triplefin | | | *Blennodon dorsalis* | *Blennodon dorsale* | 140 | 621978 | 31 | Rare |
| 21 | Thripenny | | | *Gilloblennius tripennis* | | 358 | 446040 | 14 | Rare |
| 22 | Ocellate Triplefin | | | *Apopterygion oculus* | | 118 | 410526 | 12 | Rare |
| 23 | Kermadec Triplefin | | | *Enneapterygius kermadecensis* | | 230 | 410525 | 5 | Rare |
| 24 | Obscure Triplefin | | | *Gilloblennius abditus* | | 353 | 410527 | 2 | Rare |

Totals: 6 Common, 10 Occasional, 8 Rare.

Notes:
- Kermadec Triplefin is only found at the Kermadec Islands, and the Ocellate Triplefin lives mostly in deeper
  water. Both are included because they appear on iNaturalist NZ; their region/depth will be shown clearly.
- In S1 but **not** on iNaturalist NZ (deliberately left out, D13): Deepwater triplefin *F. profundum* (p. 336) and
  Chatham deepwater triplefin *F. bathytaton* (p. 311). Both are deep-water species.
- Spectacled Triplefin (*Ruanoho whero*) needs another source for its account, because S1 doesn't treat it as a
  separate species.

**Visible distinguishing features already noted from the S1 NZ key (pp. 89–95)**, to be expanded from species accounts:
- Common triplefin: diamond/net-like pattern on the sides; dark stripe behind the eye; breeding males plain black.
- Yellow-and-black triplefin: breeding males bright yellow with black head and tail fin.
- Banded triplefin: 6 broad dark vertical bands running down to the anal fin; spawning males plain dark brown.
- Variable triplefin: 6–7 dark saddles on the back that only reach down to the lateral line.
- Blue-eyed triplefin: blue eyes; dark bands over most of the body (reaching just behind the gill opening).
- Blue-dot triplefin: blue eyes; dark bands only on the rear half; bright orange blotches on head and pectoral area.
- Yaldwyn's triplefin: spots, no bands; gold eyes; body fawn to bright reddish-orange; 1st and 2nd dorsal fins joined.
- Twister: regular checkerboard pattern that doesn't reach the belly. Mottled twister: irregular checkerboard reaching the belly.
- Thripenny: black blotch at base of pectoral fin with a white rear edge.
- Cryptic triplefin: distinct black arches along the lower side running to the anal fin.
- Longfinned triplefin: strongly pointed snout.
- Giant triplefin: large head.
- Topknots: tall, flattened body.

## 9. Source material

| ID | Source | Notes |
|----|--------|-------|
| S1 | Fricke, R. (1994). *Tripterygiid fishes of Australia, New Zealand and the Southwest Pacific Ocean (Teleostei).* Theses Zoologicae 24. Koeltz Scientific Books, Königstein. 585 pp. | File: `sources/Fricke_R_1994_...Knigstein.PDF`. Scanned (no text layer), 302 PDF pages (2 book pages per PDF page). NZ key on book pp. 89–95. Technical; some names now outdated. Illustrations copyrighted. Book page N ≈ PDF page (N/2 + ~8). |

| S3 | WoRMS – World Register of Marine Species, https://www.marinespecies.org | Accessed 2026-12-02. Accepted-name check for all 24 species. |
| S2 | iNaturalist NZ – Mātaki Taiao. Triplefin (Tripterygiidae) species recorded in New Zealand. https://www.inaturalist.nz/observations?place_id=6803&taxon_id=81862&view=species (data via https://api.inaturalist.org/v1/observations/species_counts?place_id=6803&taxon_id=81862 and `/v1/taxa/{ids}?all_names=true`) | Accessed 2026-12-02. Used for species list, common names, observation counts (the "how often seen" rating) and unverified Māori names. |

Candidate additional sources (to be confirmed and added as used): WoRMS (current names), Te Papa Collections
Online, NIWA, FishBase, iNaturalist NZ, Wikimedia Commons, Clements et al. (NZ triplefin phylogeny / taxonomy
updates), Francis, M. *Coastal Fishes of New Zealand*.

## 10. Decisions made

| # | Decision | Date |
|---|---|---|
| D1 | Scope: all 24 species recorded on iNaturalist NZ, with a Common/Occasional/Rare rating based on observation counts (replaces the earlier "common shallow species only" scope) | 2026-12-02 |
| D2 | Claude searches for images; CC0/PD, CC BY, CC BY-SA, CC BY-NC(-SA) acceptable; site is non-commercial | 2026-12-02 |
| D3 | Plain static HTML/CSS/JS with JSON data; free static hosting | 2026-12-02 |
| D4 | S1 PDF read by splitting/rendering pages with a temporary Python tool (outside the project) | 2026-12-02 |
| D5 | No code changes until the owner asks | 2026-12-02 |
| D6 | Filter: exact matches plus a "Close matches" section (all but one category matches) | 2026-12-02 |
| D7 | Show Māori names where known (after verification) | 2026-12-02 |
| D8 | Never show an image unless its licence is confirmed; use a "No photo yet" triplefin-outline placeholder instead | 2026-12-02 |
| D9 | Read-only field guide: no submissions or user content | 2026-12-02 |
| D10 | Site name "NZ Triplefin Guide", tagline "I dunno, they all look the same to me" (replaces "Triplefin Field Guide") | 2026-12-02 |
| D11 | Commonness thresholds confirmed: Common 300+, Occasional 50–299, Rare under 50 iNaturalist observations | 2026-12-02 |
| D12 | Species list = the 24 on iNaturalist NZ | 2026-12-02 |
| D13 | Deep-water species not on iNaturalist (*F. profundum*, *F. bathytaton*) are left out | 2026-12-02 |

| D15 | Uncertain displayed info gets a visible **unverified** tag; Māori names may be shown with the tag | 2026-12-02 |
| D16 | Look-alikes sourced from iNaturalist "similar species" (corrected IDs) plus the book | 2026-12-02 |
| D14 | Content gathered first (before site build). Drafts in `content/` (see content/README.md) | 2026-12-02 |

## 11. Open questions

None at present. Content to-dos are tracked in `content/README.md`. WoRMS name check done 2026-12-02: all 24 names accepted.
