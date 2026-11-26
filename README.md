# Vaikuntha Calendar

A Sri Vaishnava devotional calendar in Tamil and English. It covers Karthigai 2026 to Panguni 2028 (17 Nov 2026 to 13 Apr 2028): every utsavam, Ekadasi and Azhwar or Acharyan thirunakshatram at Srirangam, Kanchi, Tirumala and the other divya desams named in the source calendar.

## Run it

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

Node 22.13 or newer is required (the video script is TypeScript run directly by Node).

Open `/?assets` to see every emblem, the Garudazhwar artwork and the Chakra badge at 40, 80 and 160 px on one page.

## Stack

React 18, Vite, TypeScript, Tailwind CSS 4, Zustand (state), Radix UI (dialog, select, toggle group, scroll area, collapsible), Motion (date panel), GSAP core (the opening door sequence only), React Three Fiber and drei (the background gopuram scene only).

Scrolling is the browser's own. There is no smooth-scroll library and no scroll-driven pinning.

## How it is organised

| Path | Contents |
| --- | --- |
| `src/components/landing/` | Temple-door intro, hero, flower shower, Garuda Sevai section. The opening invocation and verse are the `INVOCATION` and `VERSE` lists in `temple-hero.tsx`. |
| `src/components/art/garudazhwar.tsx` | Garudazhwar drawn in code as a Tanjore-style SVG: human form, Anjali Hastam, kireedam, Thiruman, wings behind the shoulders. |
| `src/components/emblems/emblems.tsx` | Thiruman, Shanku, Chakra, Kuthuvilakku, gopuram crest, lotus, Thiruvadi, moon phase, bell. |
| `src/lib/chakra.ts` | The Sudarshana Chakra, generated once (16 flames in a loop) and shared by every date badge. |
| `src/components/calendar/` | Month leaves, day cells, Today's Darshan card, festival countdown, filters, upcoming list, legend. |
| `src/components/panel/` | Date and month detail panel, temple cards, images, actions. |
| `src/components/layout/` | Header, footer, back-to-top. |
| `src/components/scene/` | Background gopurams, floating diyas and gold dust. |
| `src/components/ui/temple-video.tsx` | Background video slot. Shows nothing until a video is listed in the manifest. |
| `src/lib/sun.ts` | Sunrise, sunset, Rahu kalam, Yamagandam and Kuligai for Chennai. |
| `src/styles/` | `tokens.css` holds the colours and fonts. `globals.css` holds the component styles. |
| `src/data/` | Generated JSON. Do not edit by hand; see below. |
| `src/lib/i18n.ts` | Interface text in English and Tamil. |
| `scripts/` | The data pipeline and the video generator. |

## Design rules

- Garudazhwar is always the divine human form. No eagle or bird artwork anywhere.
- The Thiruman is the U-shaped Vadakalai form with the red centre line.
- No Shaivite symbols.
- Do not copy any film's character design, costume, poster or actor likeness.

## Panchangam times

Tithi, nakshatram, Tamil date and events come from the source calendar.

Sunrise, sunset, Rahu kalam, Yamagandam and Kuligai are **calculated**, not taken from the source. `src/lib/sun.ts` works out sunrise and sunset for Chennai, then splits the daytime into eight equal parts in the usual weekday order. The calculated sunrise matches the source's parana start time to within 2 minutes on 28 of its 35 Ekadasis; on the other 7 the source gives a later parana time. The times are for Chennai only.

Yogam and karanam are not in the source, so the site does not show them.

## Background videos

The site can show looping temple videos behind the hero and the Garuda Sevai section. They are made at build time. The browser never calls a video API.

1. Copy `.env.example` to `.env` and fill in the provider's address and key. `.env` is ignored by git. Never commit keys.
2. Check the endpoint paths and JSON field names in `.env` against your provider's current API documentation. Every provider names these differently.
3. Install ffmpeg and make sure it is on the PATH.
4. Run the script.

```bash
npm run videos
```

```bash
npm run videos -- hero-sannidhi
```

The script reads the prompts in `scripts/video-scenes.json`, asks the provider for each clip, converts it with ffmpeg (MP4 and WebM for desktop, 720p MP4 for mobile, a poster image), saves the files under `public/media/videos/` and lists them in `src/data/video-manifest.json`.

`VIDEO_PROVIDER=mock` makes a plain gradient clip so you can test the pipeline without a key. Do not publish mock clips.

Until a scene is in the manifest, that section keeps its still background. With reduced motion, data saver or a slow network the site shows only the poster image.

Review every generated clip before publishing. Reject any clip that shows a bird-shaped Garuda, a wrong Thiruman, text or a recognisable face.

## Updating the data

The JSON in `src/data` is generated from the calendar PDF, so no date in the app is hand-typed.

```bash
python -I scripts/extract_calendar.py path/to/calendar.pdf path/to/raw_dir
```

```bash
python -I scripts/build_data.py path/to/raw_dir/raw_calendar.json
```

`extract_calendar.py` needs PyMuPDF and also saves the PDF's embedded images into the raw directory. `build_data.py` writes `events.json`, `tamil-calendar.json`, `day-index.json`, `months.json`, `month-index.json` and `temples.json`.

Tamil text comes from `scripts/i18n/ta.json` and `scripts/i18n/ta-extra.json`, keyed by the exact English string. After a rebuild, `scripts/i18n/missing.json` lists any English string with no Tamil yet. Add those to `ta-extra.json` and rebuild.

Temple details live in three files, merged by `build_data.py`:

- `scripts/temples.seed.json`: names, town, state and the Wikipedia article to use for photos.
- `scripts/temple-facts.json`: Divya Desam numbers, official sites and daily timings, each with a source.
- `scripts/temples.media.json`: generated image data and coordinates.

Events the source calendar does not assign to a temple keep `temple_id: null` and appear under "Across all temples".

## Image credits and rights

Every image shows a credit line, and the guidelines below apply to anything you add.

- **Temple photos** come from Wikimedia Commons through `scripts/fetch_media.py`. It keeps only freely licensed files and records the author, licence and source page. The script takes photos from the Wikipedia article named in the seed file, so review new results by eye: those articles can include pictures of other temples. Add any wrong file to `FOREIGN` or `SKIP_BY_TEMPLE`.
- **Deity images of Srirangam, Kanchi and Tirumala** were extracted from the supplied PDF by `scripts/pdf_deity_images.py`. The PDF does not name the artist, so **confirm the rights before publishing the site publicly**. For the same reason these six files (`deity-*.webp` under `public/images/temples/srirangam`, `kanchi` and `tirumala`) are listed in `.gitignore` and are not in the repository. A copy built from the repository shows a blurred placeholder for these three temples until the files are added.
- **All other temples** show a Shanku, Thiruman and Chakra emblem drawn for this project, because no licensed deity image has been found for them. Photography is not permitted in many sanctums, so add an image only when its source and permission are clear. Set `deity_image` in `temples.media.json`.
- Do not hotlink Pinterest images. Use one only after the original creator's permission is confirmed, and record the credit and source link.

## Sourced facts still to complete

- **Daily timings:** only Tirumala has them, taken from tirumala.org's listing for 6 Nov 2026, which changes by day. No official source was found for Srirangam, Kanchi, Thiruvallikeni or Srivilliputhur, so they show a "check with the temple office" note.
- **Official sites:** only Tirumala has a link. `srirangam.org` now serves an unrelated betting page, so it is deliberately not linked.
- **Divya Desam numbers** follow Wikipedia's list; other lists number them differently.

## Translation

The Tamil translation of the calendar text was machine-generated from the English. Have a Tamil Sri Vaishnava reader review it before public release.

## Accessibility and motion

- Arrow keys move between dates, Enter opens the date panel, Esc closes it.
- The door intro plays once per browser session and has a Skip button. The replay button in the header and the link in the footer play it again.
- With `prefers-reduced-motion` there is no door intro, no flower shower, no leaf tilt and no spinning Chakra.
- Without WebGL the background scene is left out and everything else still works.

## Not built yet

- Separate pages for Festivals, the 108 Divya Desams, Alwars and Acharyas, Slokas with audio, and Contact. The site is one page.
- A photoreal Garudazhwar image and the background videos. Both need an image or video generator and a person to review the results.
- Year wheel, nakshatra strip, personal thirunakshatram reminder, share-as-image and temple bell sound.
- Testing on real phones and in Safari.

## Accuracy note

The source calendar computes the panchangam for Chennai with Lahiri ayanamsa and places utsavams by each temple's traditional rule. Temples announce final dates and timings shortly before each event, so confirm with TTD, the Srirangam devasthanam or the Kanchi temple office before travelling.

The source before the November 2026 redesign is kept on the author's machine in `backups/site-before-v2-2026-11-26.tar.gz`. The `backups` folder is not in the repository.
