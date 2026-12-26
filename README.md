# FictNation Corporation website

Company site for FictNation Corporation (FN Corp), game developer of **FictNation: 20th Century**.
The game is not released, so the site is view only: no download links, no accounts.

Static HTML, CSS, and vanilla JavaScript. No build step.

## Run it

```powershell
python -m http.server 5640 --bind 127.0.0.1
```

Open http://127.0.0.1:5640/. Opening `index.html` directly also works.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | All content, written in Indonesian (the source language) |
| `game/index.html` | The full guide to the game (what is in it, how it plays, systems, glossary). Same Indonesian-first rule |
| `devdiary/index.html` | Dev Diary list, newest note first |
| `devdiary/<yyyy-mm-dd>/index.html` | One dev diary note, dated by its folder name |
| `css/style.css` | Design tokens at the top, then one block per section |
| `js/main.js` | Language switch, cause and effect widget, screenshot rail, bar that hides on scroll, mobile menu |
| `js/i18n.js` | English strings, keyed by the `data-i`, `data-i-alt`, and `data-i-label` attributes |
| `assets/img/` | Optimised images (WebP), generated from the game and office folders |
| `tools/prepare_assets.py` | Rebuilds `assets/img/` from `D:\FictNation1900` and `D:\fictnation-office` |
| `tools/check-i18n.mjs` | Fails if a page key has no English string, or the other way around |

## Editing copy

1. Change the Indonesian text in `index.html`.
2. Change the matching English string in `js/i18n.js`.
3. Run `node tools/check-i18n.mjs`.

The checker reads `index.html`, `game/index.html` and the dev diary pages listed in its `pages`. The guide page sets `data-meta="g.meta"` on `<html>`, so its English title and description live under `g.meta.title` and `g.meta.desc`.
Facts on the guide page come from `D:\FictNation1900\README.md` (the "Isi game" table) and the orientation document in the office folder. Add a feature there only once it exists in the game.

## Adding a dev diary note

1. Copy the newest note folder to `devdiary/<yyyy-mm-dd>/` (the publication date) and rewrite it. Set
   `data-meta="eN.meta"`, the canonical URL, `og:*`, `article:published_time`, the JSON-LD dates, and every `<time datetime>`.
   Give its keys a new prefix (`e2.`, `e3.`, ...). Shared keys (`e.pub`, `e.by`, `e.back`, `nav.*`, `foot.*`) stay.
2. Add a card at the **top** of the list in `devdiary/index.html` (`d.eN.no`, `d.eN.date`, `d.eN.sum`) and the note to
   its JSON-LD `blogPost`.
3. Put its images in `assets/img/devdiary/`, named `<yyyy-mm-dd>-<name>.webp`.
4. Add the English strings to `js/i18n.js`, add the note's page to `pages` in `tools/check-i18n.mjs`, and run it.
5. Add the note to `sitemap.xml` and bump the `lastmod` of `/devdiary/`.
6. Only write about what was actually built. Say plainly when a system has its engine done but no screen yet, and label
   every image as coming from the development build.

The cause and effect chains (the three decisions in "Setiap keputusan ada harganya") live in
`js/main.js` for Indonesian and in `js/i18n.js` under `chains` for English.

## Design notes

- Layout rhythm follows a classic game publisher site: fixed bar, full-bleed hero, a card rail of screenshots,
  a centered statement, split text and image blocks, a link footer. Only the structure is borrowed. All images,
  words, and the logo are FictNation's own.
- Palette comes from the game: ocean ink (`--ink`), panel oxblood, logo brass, bone white.
- Type: Old Standard TT for headings, Barlow for text. Both load from Google Fonts, with Georgia and system sans as fallbacks.
- One designed moment: on load, the hero title and its art settle in. It is skipped when the visitor prefers reduced motion.
- Painted art comes from the game's own folders (`hero-observatory`, `art-*`, `harbor-1900`). No artwork is used twice.

## Search engines

Live domain: https://fictnationcorp.bitevacapital.id/

- `index.html` head holds the title, description, canonical URL, Open Graph and Twitter tags, and JSON-LD
  (Organization, WebSite, VideoGame). All URLs there are absolute, so change them if the domain changes.
- `robots.txt` allows everything and points to `sitemap.xml`. Both use the live domain.
- `assets/img/og-image.jpg` (1200x630) is the link preview. Rebuild it from `hero-observatory.webp` if the tagline changes.
- Indonesian is the text in the HTML, so that is what crawlers index. The English toggle runs in JavaScript only.
- Bump `lastmod` in `sitemap.xml` when the content changes.

## Content rules

- Only show features that exist in the game. Screenshots are from the development build and are labelled as such.
- Do not compare the game with other titles on this site. Positioning rules live in
  `D:\fictnation-office\02-riset-pemain-dan-pasar\target-pasar\README.md`.
- Business model (owner, 23 Dec 2026): Lite on Android is free with ads, PC is bought once, joining multiplayer is free and only the server renter pays.
  Never state a price, a store name, or a release date until the owner locks them.
- Features that are not on yet carry the label "Datang bertahap mulai Beta 2". Remove it once they are live.
- Instagram: https://www.instagram.com/fictnation_official/

## Credits

Map data: Natural Earth, Copernicus DEM (DLR, Airbus DS), and ESA WorldCover 2021 (CC BY 4.0), as shown in the game.
