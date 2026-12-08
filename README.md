# Travel Diary — 澳新旅行日记

Suning Liu's 18-day Australia & New Zealand travel diary (29 Jul – 15 Aug 2026):
Sydney → Blue Mountains → Melbourne → Phillip Island → Queenstown → Te Anau →
Milford Sound → Wanaka → Dunedin → Lake Tekapo → Aoraki / Mt Cook → Christchurch →
Hamilton → Hobbiton → Rotorua → Taupo → Auckland.

Live site: **https://suning.kz.ci** (GitHub Pages, custom domain via freedns.my).

## How it works

- Plain static site — no build step. `index.html` + `styles.css` + `app.js` + `data/trip.json`.
- Interactive map: [Leaflet](https://leafletjs.com/) + OpenStreetMap tiles, no API key.
  One numbered marker per day; click a marker (or a day chip) to open that day's
  diary entry, itinerary, local tips and photo gallery.
- Bilingual chrome: 中文 / English toggle (diary content is written in Chinese
  with English place names).
- Deployed by GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main`.

## Photos — read before adding any

Photos are **not** in this repo yet. The gallery shows per-day placeholders
("照片待上传") with a shot list. See **[PHOTOS.md](PHOTOS.md)** and
**[manifest.json](manifest.json)** for the per-day manifest.

Hard rules:

1. **Look at every photo before publishing.** Only landscape/travel shots.
2. **Never publish**: bank cards, IDs, screenshots, anything with passwords /
   codes / QR codes, home interiors, device screens showing IMEI / serial / MAC.
3. **Strip EXIF/GPS from every photo before publishing**
   (e.g. `exiftool -all= photo.jpg`, then verify with `exiftool photo.jpg`).
4. Add files under `photos/<day>/` as `day01-01.jpg` etc., and register them in
   `data/trip.json` under that day's `photos` array:
   `{ "src": "photos/01/day01-01.jpg", "caption": "..." }`.
5. **Do not delete Google Drive originals** until the photo is verified live on
   the site — and then only the exact photos uploaded, via trash (recoverable).
