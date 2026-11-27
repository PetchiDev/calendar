# Vaikuntha Calendar

A Sri Vaishnava devotional portal in Tamil and English. Its calendar covers Karthigai 2026 to Panguni 2028 (17 Nov 2026 to 13 Apr 2028): every utsavam, Ekadasi and Azhwar or Acharyan thirunakshatram at Srirangam, Kanchi, Tirumala and the other divya desams named in the source calendar.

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

If the pages look unstyled after you switch git branches, stop `npm run dev` and start it again. The dev server can keep serving the old stylesheet.

Open `/?assets` to see every emblem and the Chakra badge at 40, 80 and 160 px on one page.

## Pages

| Address | Page |
| --- | --- |
| `/` | Home: hero, Important updates, Today's Darshan, the calendar, Garuda Sevai days |
| `/festivals` | Every event in the calendar, with filters for date, type, temple and a search box |
| `/divya-desams` | The 108 Divya Desams by region, with search |
| `/alwars-acharyas` | The twelve Azhwars, six acharyas and every other thirunakshatram in the calendar |
| `/slokas` | Thaniyans, pasurams and slokas with meanings |
| `/contact` | Contact form and the donation QR |

`/?date=2027-01-14` opens the calendar on that day.

The site is a single-page app, so the web server must send `index.html` for every address. `vercel.json` does this on Vercel, `public/.htaccess` on Apache and LiteSpeed hosts, and `public/_redirects` on Netlify-style hosts. Other hosts need the same rule set up by hand.

## Stack

React 18, Vite, TypeScript, Tailwind CSS 4, React Router (pages), Zustand (state), React Hook Form and EmailJS (contact form), Radix UI (dialog, select, toggle group, scroll area, collapsible), Motion (date panel), GSAP core (the opening door sequence only), React Three Fiber and drei (floating lamps and gold dust in the background).

Scrolling is the browser's own. There is no smooth-scroll library and no scroll-driven pinning.

## How it is organised

| Path | Contents |
| --- | --- |
| `src/app.tsx` | Routes, header, footer, backdrop, intro and the date panel. |
| `src/pages/` | One file per page. |
| `src/components/landing/` | Temple-door intro, hero, flower shower, Garuda Sevai section. The opening invocation and verse are the `INVOCATION` and `VERSE` lists in `temple-hero.tsx`. |
| `src/components/layout/` | Header with the menu, footer, back-to-top, page heading, temple photo backdrop. |
| `src/components/art/garuda-vahanam.tsx` | The picture of Sri Maha Vishnu on Garudazhwar used in the hero and the Garuda Sevai section. |
| `src/components/emblems/emblems.tsx` | Thiruman, Shanku, Chakra, Kuthuvilakku, gopuram crest, lotus, Thiruvadi, moon phase, bell. All drawn in code. |
| `src/lib/chakra.ts` | The round Sudarshana Chakra behind each date number, generated once (16 flames in a loop). |
| `src/components/calendar/` | Month leaves, day cells, Today's Darshan card, Important updates card, filters, upcoming list, legend. |
| `src/components/panel/` | Date and month detail panel, temple cards, images, actions. |
| `src/components/scene/` | Floating diyas and gold dust. |
| `src/components/ui/temple-video.tsx` | Background video slot. Shows nothing until a video is listed in the manifest. |
| `src/lib/sun.ts` | Sunrise, sunset, Rahu kalam, Yamagandam and Kuligai for Chennai. |
| `src/styles/` | `tokens.css` holds the colours and fonts. `globals.css` holds the component styles. |
| `src/data/` | Calendar JSON (generated, do not edit by hand) and the page content files listed below. |
| `src/lib/i18n.ts` | Interface text in English and Tamil. |
| `scripts/` | The data pipeline and the video generator. |
| `screenshots/` | Pictures of every page at desktop, tablet and phone size. |

## Page content you can edit

| File | What it holds |
| --- | --- |
| `src/data/divya-desams.ts` | The 108 Divya Desams: name, Tamil name, place, Perumal, Thayar. |
| `src/data/alwars.ts` | The Azhwars and acharyas: birthplace, thirunakshatram, works, a short note in both languages. |
| `src/data/slokas.ts` | The verses, their transliteration and meanings. |
| `src/data/audio-manifest.json` | Audio for the verses. Add `"verse-id": "/media/audio/file.mp3"` under `tracks` and a player appears on that verse. It is empty now. |
| `src/data/observances.ts` | Which days and periods the Important updates card treats as major or routine, and the note behind each (i) button. |
| `src/data/site-config.json` | EmailJS settings for the contact form, the UPI ID and QR picture for donations, and an optional phone and address. |

## Important updates card

The slim strip above Today's Darshan on the home page keeps every item in one row on a wide screen and stacks them on a phone. It always shows something:

1. A period that is going on now, such as Anadhyayana Kalam. If two periods overlap, both are shown.
2. The next major event with its Tamil date and a countdown. When no period is going on, this takes the top place.
3. Anything that falls today.
4. The next event after that, of any kind. It never repeats the major event above it.

The (i) button on each row opens a short note: what the day is, what to do and what to avoid.

To change what counts as major, edit `src/data/observances.ts`:

- `OBSERVANCE_RULES` is the list of major days and periods. Each rule names an event exactly as the calendar data spells it, so the date always comes from the calendar and is never typed by hand.
- `ROUTINE_RULES` is the list of routine days (Ekadasi, Amavasai, Pournami).
- To move an event between the two, change its `priority` to `'major'` or `'routine'`.
- `info` holds the note for the (i) button. A rule without `info` shows the calendar's own description of that event.
- `FOOTNOTE` is the line shown at the bottom of every note.

These days are not in the source calendar, so the card cannot show them yet: Thai Poosam, Maha Shivaratri, Vinayagar Chathurthi, Skanda Sashti, Pradosham and Sankatahara Chathurthi. Add them to the calendar data first, then add a rule.

The notes are general guidance written for this site and need a review by someone who knows the tradition.

The date logic lives in `src/lib/observances.ts` and has unit tests:

```bash
npm test
```

## Contact form and donations

The contact form sends through EmailJS straight from the browser. `emailjs` in `src/data/site-config.json` holds the service ID, the template ID and the public key. The form stays switched off until all three are filled in.

- Only the **public** key belongs in this project. Never put the EmailJS private key in the code, in `site-config.json` or in git. The website does not need it.
- The form sends these values, so the EmailJS template can use any of them: `{{name}}`, `{{email}}`, `{{title}}`, `{{message}}`, `{{time}}`, and the same values again as `{{from_name}}`, `{{user_name}}`, `{{from_email}}`, `{{user_email}}`, `{{reply_to}}`, `{{subject}}` and `{{topic}}`.
- The address the messages go to is set in the EmailJS template, not in this project.
- The form allows one message every 30 seconds per browser and has a hidden field that stops simple spam robots. If your EmailJS plan offers it, also restrict sending to the site's own domain in the EmailJS security settings.

The donation card on the Contact page shows `public/images/donate/upi-qr.png` and the UPI ID from `donation` in `site-config.json`. To change them, replace the picture and edit that entry. On phones the card shows three steps: copy the UPI ID, open a UPI app, paste and pay. On an iPhone it also shows one button per app from `donation.iosApps`; each copies the ID and opens that app.

There is no one-tap "pay now" link, on purpose. The UPI ID here is a personal one, and UPI apps refuse payment links to a personal ID, so the old "Open in a UPI app" button always ended in "payment failed". On an iPhone that link also opened WhatsApp without asking, because an iPhone has no UPI app chooser. A saved picture of the QR may also be limited to ₹2,000. A merchant UPI ID (Google Pay for Business, PhonePe Business and similar) has none of these limits; with one, a pay link per app can be added back.

## Google Analytics

Visits are counted with Google Analytics 4, in the property "Vaikuntha Calendar" (web stream "Vaikuntha Calendar website"). The site loads the Google tag whose ID is in `analytics.googleTagId` in `src/data/site-config.json`. That ID comes from the stream's "Set up a Google tag" panel in Analytics. With no ID, nothing is loaded.

- It runs only on the built site, never on `npm run dev`.
- Page changes are counted by Analytics itself. Keep "Page changes based on browser history events" switched on under Enhanced measurement in the web stream settings.
- Advertising cookies and ads personalisation are switched off everywhere.
- For visitors in the EU, EEA, UK and Switzerland the analytics cookie is switched off too, because those countries require consent first and the site has no consent banner. Those visits do not appear in the reports.
- Visitors whose browser sends Do Not Track or Global Privacy Control are not counted.
- The footer tells visitors that Google Analytics is in use.

## Background mantra

The speaker button at the top right plays `public/media/audio/om-namo-venkatesaya-namaha.mp3` in a loop at 30% volume. The volume is `MANTRA_VOLUME` in `src/lib/mantra-audio.ts`.

- Browsers do not allow sound before the visitor's first tap or click, so the music starts on that first tap. Scrolling alone does not start it.
- The button pauses and plays it. If a visitor turns it off, the site remembers that on their device.
- It pauses when the tab is hidden, and it does not start by itself for visitors who have data saver on.
- The recording was supplied by the site owner. Its source and licence are not recorded, so **confirm the rights before sharing the site widely**.

## Design rules

- Garudazhwar is always the divine human form. No eagle or bird artwork anywhere.
- The Thiruman follows the picture the site owner supplied on 27 Nov 2026: a white plaque with a red flame-shaped line and a white dot below. It is drawn in code in `Thiruman` in `src/components/emblems/emblems.tsx`.
- No Shaivite symbols.
- Do not copy any film's character design, costume, poster or actor likeness.

## Panchangam times

Tithi, nakshatram, Tamil date and events come from the source calendar.

Sunrise, sunset, Rahu kalam, Yamagandam and Kuligai are **calculated**, not taken from the source. `src/lib/sun.ts` works out sunrise and sunset for Chennai, then splits the daytime into eight equal parts in the usual weekday order. The calculated sunrise matches the source's parana start time to within 2 minutes on 28 of its 35 Ekadasis; on the other 7 the source gives a later parana time. The times are for Chennai only.

Yogam and karanam are not in the source, so the site does not show them.

## Where the page content comes from

- **108 Divya Desams:** the order, places and Perumal and Thayar names follow the table on Wikipedia's "Divya Desam" page, read on 26 Nov 2026. Other lists number the temples differently. The Tamil names were typed from the traditional list and need a reader's check.
- **Azhwars and acharyas:** birthplaces, thirunakshatrams and works are the traditional ones, written from general knowledge. The dates shown under each name come from the source calendar.
- **Slokas and pasurams:** the verse text was typed from memory. **Have a learned reader check every verse against a printed book before public release.**
- The source calendar prints a few names across two lines, so the data holds them as two events on the same day: "Periya" and "Nambi", "Swami Vedanta" and "Desikar", "Sri Ramanuja" and "(Emperumanar)", "Andal" and "(Thiruvadipooram)". The Azhwars page joins them. The calendar and the date panel still show them as two entries.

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

## Updating the calendar data

The calendar JSON in `src/data` is generated from the calendar PDF, so no date in the app is hand-typed.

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

Every temple image shows a credit line, and the guidelines below apply to anything you add.

- **Site backdrop:** the photo of the Srirangam gopurams behind every page is by Rupesh Maurya, CC BY-SA 4.0, from Wikimedia Commons. The credit and link are in the footer.
- **Sri Maha Vishnu on Garudazhwar** (`public/images/art/vishnu-garuda-*.webp`): supplied by the site owner on 26 Nov 2026. Its artist, source and licence are not recorded, so **confirm the rights before publishing the site publicly**. The supplied file was 491 by 583 pixels; the white background was removed and a doubled copy was made. A larger original would look sharper on big screens.
- **Shanku and Chakra emblems** are drawn in code, following a reference picture the site owner supplied.
- **Temple photos** come from Wikimedia Commons through `scripts/fetch_media.py`. It keeps only freely licensed files and records the author, licence and source page. The script takes photos from the Wikipedia article named in the seed file, so review new results by eye: those articles can include pictures of other temples. Add any wrong file to `FOREIGN` or `SKIP_BY_TEMPLE`.
- **Deity images of Srirangam, Kanchi and Tirumala** were extracted from the supplied PDF by `scripts/pdf_deity_images.py`. The PDF does not name the artist, so **confirm the rights before publishing the site publicly**.
- **All other temples** show a Shanku, Thiruman and Chakra emblem drawn for this project, because no licensed deity image has been found for them. Photography is not permitted in many sanctums, so add an image only when its source and permission are clear. Set `deity_image` in `temples.media.json`.
- Do not hotlink Pinterest images. Use one only after the original creator's permission is confirmed, and record the credit and source link.

## Sourced facts still to complete

- **Daily timings:** only Tirumala has them, taken from tirumala.org's listing for 6 Nov 2026, which changes by day. No official source was found for Srirangam, Kanchi, Thiruvallikeni or Srivilliputhur, so they show a "check with the temple office" note.
- **Official sites:** only Tirumala has a link. `srirangam.org` now serves an unrelated betting page, so it is deliberately not linked.
- **Divya Desam numbers** follow Wikipedia's list; other lists number them differently.

## Translation

The Tamil translation of the calendar text and the page text was machine-generated from the English. Have a Tamil Sri Vaishnava reader review it before public release. On the Divya Desams page the Perumal, Thayar and place names are shown in English letters in both languages.

## Accessibility and motion

- Arrow keys move between dates, Enter opens the date panel, Esc closes it.
- The door intro plays once per browser session and has a Skip button. The replay button in the header and the link in the footer play it again.
- With `prefers-reduced-motion` there is no door intro, no flower shower, no leaf tilt and no spinning Chakra.
- Without WebGL the floating lamps are left out and everything else still works.

## Checks that were run

All in headless Edge on Windows, in English and Tamil:

- Every page at 21 screen sizes from 320 by 568 to 2560 by 1440, including three phone landscape sizes: no sideways scroll, nothing outside the screen, no cut-off text, no tap target under 24 px, header fits.
- Layout shift on load and while scrolling: 0.00 on every page at desktop and phone size.
- The calendar: no blank month while scrolling, and the Chakra badge is a true circle at every cell size.
- The Important updates strip in 32 combinations of eight dates and seven screen sizes: every item and every (i) note stays inside the screen, and focus returns to the button when a note is closed.
- The donation card as an Android phone, an iPhone, a tablet and a desktop: no `upi://` link left, the copy button fills the clipboard, and the iPhone app buttons copy the ID. Not tried on a real phone.
- `npm test`: 11 unit tests for the date logic behind the Important updates card.

Not checked: real phones, Safari, Firefox, screen readers.

## Not built yet

- Next.js. The site uses Vite and React Router.
- A map of the Divya Desams. The page is a list.
- Audio for the verses. The player is ready; there are no recordings.
- The EmailJS template ID. The contact form is switched off until it is added to `src/data/site-config.json`.
- Background videos. The script is ready; it needs a video provider's key.
- Year wheel, nakshatra strip, personal thirunakshatram reminder, share-as-image and temple bell sound.

## Accuracy note

The source calendar computes the panchangam for Chennai with Lahiri ayanamsa and places utsavams by each temple's traditional rule. Temples announce final dates and timings shortly before each event, so confirm with TTD, the Srirangam devasthanam or the Kanchi temple office before travelling.

The source before the November 2026 redesign is kept on the author's machine in `backups/site-before-v2-2026-11-26.tar.gz`. The `backups` folder is not in the repository.
