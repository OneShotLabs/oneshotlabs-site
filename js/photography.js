// OneShotLens — photography timeline.
// A 2014-tumblr-dashboard-style vertical scroll feed. Always chronological;
// a small pair of arrows flips the sort direction (oldest-first / newest-first).
//
// HOW TO ADD A REAL PHOTO:
// Add an object to the PHOTOS array below. Fields:
//   src        — path to the image file (e.g. "images/photo-01.jpg"). Leave
//                null to keep the numbered placeholder block.
//   alt        — descriptive subject, known location and camera context.
//   width/height — displayed-orientation pixel dimensions from the image file.
//   month      — full month name, e.g. "March"
//   year       — four-digit year, e.g. 2024
//   caption    — optional one-line caption shown under the date (leave "" for none)
//   ratio      — optional aspect ratio as "w / h" (e.g. "4 / 5", "1 / 1", "3 / 4").
//                Defaults to "4 / 5" if omitted. Use the real photo's own ratio
//                once you upload it so nothing gets cropped oddly.
//   visibility — "public" (default if omitted) or "private". Controls which
//                side of the Public/Private toggle a photo shows up on.
//                NOTE: this is a client-side display filter only, not real
//                access control — every photo, public or private, ships in
//                this file and loads into the page for any visitor. Don't
//                put anything here you wouldn't want a stranger to see by
//                clicking the Private tab or reading the page source.
//   location   — optional place name, printed faintly bottom-right on the
//                photo's white border (mirrors the EXIF line, which sits
//                bottom-left). Leave unset for no location line.
//
// EXIF LINE (ISO / aperture / shutter, printed faintly in the bottom-left
// of each real photo's mat):
//   This CAN be read automatically from the photo file itself at render
//   time (see hydrateExif() below, powered by the exifr library) — but
//   standard practice for every upload on this site is to pull the real
//   ISO/FNumber/ExposureTime from the file's EXIF up front (e.g. via
//   exifread) and set them explicitly below, rather than leaning on the
//   client-side auto-read. That keeps the values correct even if exifr
//   fails to load or a browser strips EXIF on save, and it's what every
//   photo currently in this file does. Fields:
//   iso        — number, e.g. 400
//   aperture   — f-number, e.g. 2 or 2.8
//   shutter    — exposure time in seconds, e.g. 0.004 for 1/250
//   filmRecipe — a label to show after the settings, e.g. "Classic Chrome"
//                or a community recipe name like "Kodak Portra 400".
//                IMPORTANT: film simulation MODE (Classic Chrome, Acros,
//                Provia, etc.) is real embedded EXIF on Fujifilm cameras
//                and the auto-reader will try to pull it in — but a named
//                "recipe" (someone's custom combination of that mode plus
//                grain/DR/WB/tone tweaks) is a nickname the community
//                assigns, not something any camera stores in the file. Set
//                filmRecipe by hand if you want that exact name to show
//                up; a manual value here always wins over anything
//                auto-detected.
// Order in this array does not matter — the timeline sorts it for you.

const PHOTOS = [
  // Shot on a FUJIFILM X100V, 23mm (35mm-equivalent) fixed lens. ISO/aperture/
  // shutter below are pinned from the files' own real EXIF (see comment
  // above) rather than left to the live auto-reader, so they render
  // instantly and correctly regardless of network/CORS conditions.
  {
    src: "images/photo-2025-09-brooklyn-basketball.jpg",
    alt: "Street basketball player taking a jump shot, Brooklyn — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "724 / 1086",
    visibility: "public",
    location: "Brooklyn",
    iso: 1250,
    aperture: 2,
    shutter: 0.01,
  },
  {
    // GPS EXIF: 40.713N, 73.957W — Brooklyn, NY.
    src: "images/photo-2025-09-brooklyn-bulldogs.jpg",
    alt: "Bulldogs on a city walk, Brooklyn — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "1184 / 1776",
    visibility: "public",
    location: "Brooklyn",
    iso: 1250,
    aperture: 2,
    shutter: 0.01,
  },
  {
    // Only the lower foreground concrete is repaired; the subject and the
    // remainder of the original photograph are preserved pixel-for-pixel.
    src: "images/photo-2025-08-girl-pink-dress-road-concrete-fixed.png",
    alt: "Child in a pink dress on a road — Fujifilm X100V photography",
    width: 1776, height: 1184,
    month: "August",
    year: 2025,
    caption: "",
    ratio: "3 / 2",
    visibility: "private",
    iso: 640,
    aperture: 4,
    shutter: 0.0045455,
  },
  {
    src: "images/photo-2025-05-soldier-field-acdc.jpg",
    alt: "AC/DC concert, Soldier Field — Fujifilm X100V photography",
    width: 1776, height: 1184,
    month: "May",
    year: 2025,
    caption: "",
    ratio: "3 / 2",
    visibility: "public",
    location: "Soldier Field",
    iso: 6400,
    aperture: 2,
    shutter: 0.0238095,
  },
  {
    src: "images/photo-2024-03-couch-dog.jpg",
    alt: "Bulldog resting on a couch — Fujifilm X100V photography",
    width: 1500, height: 1000,
    month: "March",
    year: 2024,
    caption: "",
    ratio: "3 / 2",
    visibility: "private",
    iso: 160,
    aperture: 3.2,
    shutter: 0.0041667,
  },
  {
    // v2: other swimmers airbrushed out of the water, background otherwise untouched.
    src: "images/photo-2024-08-beach-carry-v2.jpg",
    alt: "Parent carrying a child on the beach — Fujifilm X100V photography",
    width: 1500, height: 1000,
    month: "August",
    year: 2024,
    caption: "",
    ratio: "3 / 2",
    visibility: "private",
    iso: 640,
    aperture: 7.1,
    shutter: 0.0005556,
  },
  {
    src: "images/photo-2024-09-baby-crawl-pink.jpg",
    alt: "Baby crawling in pink clothing — Fujifilm X100V photography",
    width: 540, height: 360,
    month: "September",
    year: 2024,
    caption: "",
    ratio: "540 / 360",
    visibility: "private",
    iso: 640,
    aperture: 2.8,
    shutter: 0.00625,
  },
  {
    src: "images/photo-2024-11-siblings-rug.jpg",
    alt: "Siblings together on a rug — Fujifilm X100V photography",
    width: 540, height: 360,
    month: "November",
    year: 2024,
    caption: "",
    ratio: "540 / 360",
    visibility: "private",
    iso: 800,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2024-11-stroller-pink-hat.jpg",
    alt: "Child in a stroller wearing a pink hat — Fujifilm X100V photography",
    width: 360, height: 540,
    month: "November",
    year: 2024,
    caption: "",
    ratio: "360 / 540",
    visibility: "private",
    iso: 320,
    aperture: 3.6,
    shutter: 0.0035714,
  },
  {
    src: "images/photo-2024-12-chicago-sunset.jpg",
    alt: "Sunset over Chicago, Lakeview — Fujifilm X100V photography",
    width: 360, height: 540,
    month: "December",
    year: 2024,
    caption: "",
    ratio: "360 / 540",
    // No people in frame — public, matching the site's landscape/cityscape
    // shots elsewhere in this array.
    visibility: "public",
    location: "Lakeview",
    iso: 1250,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2025-01-crib-bw.jpg",
    alt: "Black-and-white photograph of a child in a crib — Fujifilm X100V photography",
    width: 540, height: 360,
    month: "January",
    year: 2025,
    caption: "",
    ratio: "540 / 360",
    visibility: "private",
    iso: 4000,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2025-03-bulldog-closeup.jpg",
    alt: "Close-up portrait of a bulldog — Fujifilm X100V photography",
    width: 1086, height: 724,
    month: "March",
    year: 2025,
    caption: "",
    ratio: "1086 / 724",
    // Dog photos grouped with the family/private timeline per instruction.
    visibility: "private",
    iso: 1600,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2025-09-mountain-lake.jpg",
    alt: "Mountain lake and surrounding peaks, Glacier National Park — Fujifilm X100V photography",
    width: 1378, height: 919,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "1378 / 919",
    // Landscape/self-portrait, no kids in frame — public per instruction.
    visibility: "public",
    location: "Glacier National Park",
    iso: 640,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2026-01-bulldog-ball-v2.jpg",
    alt: "Bulldog with a ball — Fujifilm X100V photography",
    width: 540, height: 360,
    month: "January",
    year: 2026,
    caption: "",
    ratio: "540 / 360",
    // Dog photos grouped with the family/private timeline per instruction.
    visibility: "private",
    iso: 1250,
    aperture: 2.8,
    shutter: 0.008,
  },
  {
    src: "images/photo-2026-03-beanie-rooftop.jpg",
    alt: "Portrait on a rooftop in a knit hat — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "March",
    year: 2026,
    caption: "",
    ratio: "724 / 1086",
    visibility: "private",
    iso: 640,
    aperture: 2.8,
    shutter: 0.0035714,
  },
  {
    src: "images/photo-2025-09-mountain-pebbles.jpg",
    alt: "Pebbles beside a mountain lake, Glacier National Park — Fujifilm X100V photography",
    width: 360, height: 540,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "360 / 540",
    // Same lake/trip as photo-2025-09-mountain-lake.jpg (same day, ~2hrs
    // apart), no people in this frame — public.
    visibility: "public",
    location: "Glacier National Park",
    iso: 320,
    aperture: 3.2,
    shutter: 0.0033333,
  },
  {
    src: "images/photo-2026-01-playground-tunnel.jpg",
    alt: "Child exploring a playground tunnel — Fujifilm X100V photography",
    width: 723, height: 1086,
    month: "January",
    year: 2026,
    caption: "",
    ratio: "723 / 1086",
    visibility: "private",
    iso: 640,
    aperture: 4,
    shutter: 0.003125,
  },
  {
    src: "images/photo-2025-01-chicago-bean-bw.jpg",
    alt: "Cloud Gate in black and white, Millennium Park — Fujifilm X100V photography",
    width: 1438, height: 1099,
    month: "January",
    year: 2025,
    caption: "",
    ratio: "1438 / 1099",
    // Landmark/crowd shot, no family — public.
    visibility: "public",
    location: "Millennium Park",
    iso: 320,
    aperture: 5.6,
    shutter: 0.001,
  },
  {
    src: "images/photo-2025-01-marina-city.jpg",
    alt: "Marina City towers, Chicago — Fujifilm X100V photography",
    width: 1067, height: 1600,
    month: "January",
    year: 2025,
    caption: "",
    ratio: "1067 / 1600",
    // Same Chicago walk as the Bean and river-ice shots (same day, within
    // the hour) — architecture, no people, public.
    visibility: "public",
    location: "Chicago",
    iso: 640,
    aperture: 5.6,
    shutter: 0.001,
  },
  {
    src: "images/photo-2025-01-chicago-river-ice.jpg",
    alt: "Ice on the Chicago River, Chicago — Fujifilm X100V photography",
    width: 1067, height: 1600,
    month: "January",
    year: 2025,
    caption: "",
    ratio: "1067 / 1600",
    visibility: "public",
    location: "Chicago",
    iso: 640,
    aperture: 5.6,
    shutter: 0.0009091,
  },
  {
    src: "images/photo-2025-05-rainbow-mural-dog.jpg",
    alt: "Bulldog beside a rainbow mural — Fujifilm X100V photography",
    width: 1600, height: 1067,
    month: "May",
    year: 2025,
    caption: "",
    ratio: "1600 / 1067",
    // Dog photos grouped with the family/private timeline per instruction.
    visibility: "private",
    iso: 640,
    aperture: 3.2,
    shutter: 0.005,
  },
  {
    src: "images/photo-2025-08-beach-dog-run.jpg",
    alt: "Dog running along a beach — Fujifilm X100V photography",
    width: 886, height: 886,
    month: "August",
    year: 2025,
    caption: "",
    ratio: "886 / 886",
    // Dog photos grouped with the family/private timeline per instruction.
    visibility: "private",
    iso: 640,
    aperture: 3.6,
    shutter: 0.004,
  },
  {
    src: "images/photo-2024-06-boardwalk-windy.jpg",
    alt: "Windy day on a boardwalk — Fujifilm X100V photography",
    width: 1086, height: 724,
    month: "June",
    year: 2024,
    caption: "",
    ratio: "1086 / 724",
    visibility: "private",
    iso: 640,
    aperture: 4.5,
    shutter: 0.0025,
  },
  {
    src: "images/photo-2024-08-bulldog-teeth-bw.jpg",
    alt: "Black-and-white close-up of a bulldog’s face — Fujifilm X100V photography",
    width: 1086, height: 724,
    month: "August",
    year: 2024,
    caption: "",
    ratio: "1086 / 724",
    // Dog photos grouped with the family/private timeline per instruction.
    visibility: "private",
    iso: 320,
    aperture: 4,
    shutter: 0.0025,
  },
  {
    src: "images/photo-2024-10-sunglasses-girl.jpg",
    alt: "Child wearing sunglasses — Fujifilm X100V photography",
    width: 1600, height: 1067,
    month: "October",
    year: 2024,
    caption: "",
    ratio: "1600 / 1067",
    visibility: "private",
    iso: 200,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2024-10-craps-table.jpg",
    alt: "Casino craps table, Las Vegas — Fujifilm X100V photography",
    width: 1600, height: 1067,
    month: "October",
    year: 2024,
    caption: "",
    ratio: "1600 / 1067",
    // Casino/craps-table shot — not family, public per instruction.
    visibility: "public",
    location: "Las Vegas",
    iso: 6400,
    aperture: 2,
    shutter: 0.0125,
  },
  {
    src: "images/photo-2024-10-halloween-dino.jpg",
    alt: "Parent in a witch costume carrying a child in a dinosaur costume — Fujifilm X100V photography",
    width: 1067, height: 1600,
    month: "October",
    year: 2024,
    caption: "",
    ratio: "1067 / 1600",
    visibility: "private",
    iso: 2000,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2024-11-blanket-peek.jpg",
    alt: "Child peeking out from a blanket — Fujifilm X100V photography",
    width: 482, height: 359,
    month: "November",
    year: 2024,
    caption: "",
    ratio: "482 / 359",
    visibility: "private",
    iso: 640,
    aperture: 2.5,
    shutter: 0.008,
  },
  {
    src: "images/photo-2025-10-fall-park.jpg",
    alt: "Autumn scene in a city park, Chicago — Fujifilm X100V photography",
    width: 360, height: 638,
    month: "October",
    year: 2025,
    caption: "",
    ratio: "360 / 638",
    visibility: "public",
    location: "Chicago",
    // No EXIF survived in this file (likely stripped on export/share), so
    // no iso/aperture/shutter here — the EXIF line just won't show for it.
  },
  {
    src: "images/photo-2025-09-forest.jpg",
    alt: "Forest landscape, Glacier National Park — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "724 / 1086",
    visibility: "public",
    // Same Sept 2025 trip as the mountain-lake/mountain-pebbles shots —
    // trailside forest shot from Glacier National Park.
    location: "Glacier National Park",
    iso: 3200,
    aperture: 2,
    shutter: 0.01,
  },
  {
    src: "images/photo-2025-08-log-trail.jpg",
    alt: "Child exploring a log beside a trail — Fujifilm X100V photography",
    width: 1086, height: 724,
    month: "August",
    year: 2025,
    caption: "",
    ratio: "1086 / 724",
    visibility: "private",
    iso: 320,
    aperture: 3.2,
    shutter: 0.0041667,
  },
  {
    src: "images/photo-2024-04-rooftop-basketball-dog.jpg",
    alt: "Bulldog beside a basketball on a rooftop — Fujifilm X100V photography",
    width: 1050, height: 1576,
    month: "April",
    year: 2024,
    caption: "",
    ratio: "1050 / 1576",
    visibility: "private",
    iso: 640,
    aperture: 4,
    shutter: 0.003125,
  },
  {
    src: "images/photo-2025-01-chicago-river-ice-underbridge.jpg",
    alt: "Frozen Chicago River beneath a bridge, Chicago — Fujifilm X100V photography",
    width: 1154, height: 1732,
    month: "January",
    year: 2025,
    caption: "",
    ratio: "1154 / 1732",
    visibility: "public",
    location: "Chicago",
    iso: 640,
    aperture: 2.5,
    shutter: 0.0083333,
  },
  {
    src: "images/photo-2025-05-chicago-bp-bridge.jpg",
    alt: "BP Pedestrian Bridge, Millennium Park — Fujifilm X100V photography",
    width: 1122, height: 965,
    month: "May",
    year: 2025,
    caption: "",
    ratio: "1122 / 965",
    visibility: "public",
    location: "Millennium Park",
    iso: 1250,
    aperture: 11,
    shutter: 0.002,
  },
  {
    // GPS EXIF: 48.668N, 113.800W — Glacier National Park, MT.
    src: "images/photo-2025-09-glacier-mossy-forest.jpg",
    alt: "Mossy forest floor, Glacier National Park — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "1184 / 1776",
    visibility: "public",
    location: "Glacier National Park",
    iso: 6400,
    aperture: 2,
    shutter: 0.0166667,
  },
  {
    // GPS EXIF: 48.585N, 113.903W — Glacier National Park, MT.
    src: "images/photo-2025-09-glacier-tall-trees.jpg",
    alt: "Tall trees in a forest, Glacier National Park — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "1184 / 1776",
    visibility: "public",
    location: "Glacier National Park",
    iso: 5000,
    aperture: 2,
    shutter: 0.01,
  },
  {
    // GPS EXIF: 48.585N, 113.903W — Glacier National Park, MT.
    src: "images/photo-2025-09-glacier-waterfall.jpg",
    alt: "Waterfall in a mountain landscape, Glacier National Park — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "September",
    year: 2025,
    caption: "",
    ratio: "1184 / 1776",
    visibility: "public",
    location: "Glacier National Park",
    iso: 320,
    aperture: 2.5,
    shutter: 0.0055556,
  },
  {
    src: "images/photo-2025-11-autumn-park.jpg",
    alt: "Autumn foliage in a city park, Chicago — Fujifilm X100V photography",
    width: 1179, height: 2096,
    month: "November",
    year: 2025,
    caption: "",
    ratio: "1179 / 2096",
    visibility: "public",
    location: "Chicago",
    iso: 320,
    aperture: 2.5,
    shutter: 0.008,
  },
  {
    src: "images/photo-2024-04-bulldog-paw-sock.jpg",
    alt: "Close-up of a bulldog’s paw and a sock — Fujifilm X100V photography",
    width: 1776, height: 1184,
    month: "April", year: 2024, caption: "",
    ratio: "1776 / 1184", visibility: "private",
    iso: 320, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2024-12-bulldog-sleeping.jpg",
    alt: "Sleeping bulldog — Fujifilm X100V photography",
    width: 1776, height: 1184,
    month: "December", year: 2024, caption: "",
    ratio: "1776 / 1184", visibility: "private",
    iso: 640, aperture: 2, shutter: 0.0095238,
  },
  {
    src: "images/photo-2025-01-pink-pom-hat.jpg",
    alt: "Child wearing a pink pom-pom hat — Fujifilm X100V photography",
    width: 1776, height: 1184,
    month: "January", year: 2025, caption: "",
    ratio: "1776 / 1184", visibility: "private",
    iso: 3200, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2025-06-cateye-sunglasses.jpg",
    alt: "Portrait with cat-eye sunglasses — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "June", year: 2025, caption: "",
    ratio: "1184 / 1776", visibility: "private",
    iso: 1250, aperture: 4, shutter: 0.01,
  },
  {
    src: "images/photo-2026-06-playground-spinner.jpg",
    alt: "Child on a playground spinner — Fujifilm X100V photography",
    width: 540, height: 360,
    month: "June", year: 2026, caption: "",
    ratio: "540 / 360", visibility: "private",
    iso: 640, aperture: 5.6, shutter: 0.0666667,
  },
  {
    src: "images/photo-2026-08-bulldog-laptop.webp",
    alt: "Bulldog beside a laptop — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "August", year: 2026, caption: "",
    ratio: "724 / 1086", visibility: "private",
    iso: 5000, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-08-rain-boots-umbrella.webp",
    alt: "Child holding a clear umbrella — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "August", year: 2026, caption: "",
    ratio: "724 / 1086", visibility: "private",
    iso: 160, aperture: 2.5, shutter: 0.0066667,
  },
  {
    src: "images/photo-2026-09-pink-umbrella.webp",
    alt: "Child beneath a pink umbrella — Fujifilm X100V photography",
    width: 666, height: 1182,
    month: "September", year: 2026, caption: "",
    ratio: "666 / 1182", visibility: "private",
    iso: 1000, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-09-train-sunset.webp",
    alt: "Train at a station at sunset, Southport — Fujifilm X100V photography",
    width: 900, height: 1200,
    month: "September", year: 2026, caption: "",
    ratio: "900 / 1200", visibility: "public",
    location: "Southport",
    iso: 160, aperture: 2.2, shutter: 0.0090909,
  },
  {
    src: "images/photo-2026-09-concert-globe-close.webp",
    alt: "Close view of an illuminated concert globe, Soldier Field — Fujifilm X100V photography",
    width: 901, height: 1600,
    month: "September", year: 2026, caption: "",
    ratio: "901 / 1600", visibility: "public",
    location: "Soldier Field",
    iso: 6400, aperture: 2, shutter: 0.0238095,
  },
  {
    src: "images/photo-2026-09-concert-silhouettes.webp",
    alt: "Silhouettes against concert lighting, Soldier Field — Fujifilm X100V photography",
    width: 1178, height: 884,
    month: "September", year: 2026, caption: "",
    ratio: "1178 / 884", visibility: "public",
    location: "Soldier Field",
    iso: 6400, aperture: 2, shutter: 0.0178571,
  },
  {
    src: "images/photo-2026-09-concert-globe-wide.webp",
    alt: "Wide view of a globe above the concert stage, Soldier Field — Fujifilm X100V photography",
    width: 1086, height: 724,
    month: "September", year: 2026, caption: "",
    ratio: "1086 / 724", visibility: "public",
    location: "Soldier Field",
    iso: 6400, aperture: 2, shutter: 0.0263158,
  },
  // Synced from the current Google Drive Photos folder through 2026-11-01.
  // Exact duplicate uploads and photos already represented by an optimized
  // local copy are intentionally shown once in the timeline.
  {
    src: "images/photo-2024-08-baby-pink.jpg",
    alt: "Baby wearing pink — Fujifilm X100V photography",
    width: 1776, height: 1184,
    month: "August", year: 2024, caption: "",
    ratio: "1776 / 1184", visibility: "private",
    iso: 1600, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2024-08-mother-baby-beach.jpg",
    alt: "Mother and baby together on a beach — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "August", year: 2024, caption: "",
    ratio: "1184 / 1776", visibility: "private",
    iso: 640, aperture: 5, shutter: 0.0013333,
  },
  {
    src: "images/photo-2025-10-girl-bulldog-mural.jpg",
    alt: "Child and bulldog beside a mural — Fujifilm X100V photography",
    width: 1019, height: 1177,
    month: "October", year: 2025, caption: "",
    ratio: "1019 / 1177", visibility: "private",
    iso: 320, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2025-10-upside-down-costume.jpg",
    alt: "Child playing upside down in a costume — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "October", year: 2025, caption: "",
    ratio: "1184 / 1776", visibility: "private",
    iso: 6400, aperture: 2, shutter: 0.05,
  },
  {
    src: "images/photo-2026-02-winter-mountains.jpg",
    alt: "Snow-covered mountain landscape, Aspen — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "February", year: 2026, caption: "",
    ratio: "724 / 1086", visibility: "public",
    location: "Aspen",
    iso: 640, aperture: 4, shutter: 0.003125,
  },
  {
    src: "images/photo-2026-03-child-profile.jpg",
    alt: "Child’s portrait in profile — Fujifilm X100V photography",
    width: 700, height: 1122,
    month: "March", year: 2026, caption: "",
    ratio: "700 / 1122", visibility: "private",
    iso: 320, aperture: 2.8, shutter: 0.01,
  },
  {
    src: "images/photo-2026-08-lifeguard-chair.webp",
    alt: "Lifeguard chair on a beach — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "August", year: 2026, caption: "",
    ratio: "724 / 1086", visibility: "private",
    iso: 250, aperture: 5.6, shutter: 0.0009091,
  },
  {
    src: "images/photo-2026-08-beach-girl.jpg",
    alt: "Child on a beach — Fujifilm X100V photography",
    width: 1776, height: 1184,
    month: "August", year: 2026, caption: "",
    ratio: "1776 / 1184", visibility: "private",
    iso: 160, aperture: 2.8, shutter: 0.0025,
  },
  {
    src: "images/photo-2026-08-birthday-card.jpg",
    alt: "Child holding a birthday card — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "August", year: 2026, caption: "",
    ratio: "724 / 1086", visibility: "private",
    iso: 500, aperture: 2.8, shutter: 0.01,
  },
  {
    src: "images/photo-2026-09-concert-smoke.jpg",
    alt: "Smoke and light above a concert stage, Soldier Field — Fujifilm X100V photography",
    width: 1148, height: 918,
    month: "September", year: 2026, caption: "",
    ratio: "1148 / 918", visibility: "public",
    location: "Soldier Field",
    iso: 2500, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-09-concert-laser-silhouette.jpg",
    alt: "Concert silhouette illuminated by lasers, Soldier Field — Fujifilm X100V photography",
    width: 1086, height: 724,
    month: "September", year: 2026, caption: "",
    ratio: "1086 / 724", visibility: "public",
    location: "Soldier Field",
    iso: 6400, aperture: 2, shutter: 0.0166667,
  },
  {
    src: "images/photo-2025-09-wrigley-field-game.jpg",
    alt: "Baseball game, Wrigley Field — Fujifilm X100V photography",
    width: 768, height: 1024,
    month: "September", year: 2025, caption: "",
    ratio: "768 / 1024", visibility: "public",
    location: "Wrigley Field",
    iso: 1600, aperture: 2, shutter: 0.01,
  },
  {
    // Date and exposure settings come from the Drive original's EXIF.
    src: "images/photo-2025-10-halloween-family.jpg",
    alt: "Family together in Halloween costumes — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "October", year: 2025, caption: "",
    ratio: "724 / 1086", visibility: "private",
    iso: 4000, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-10-sphere-concert.jpg",
    alt: "Concert performance beneath the dome, The Sphere — Fujifilm X100V photography",
    width: 1600, height: 2400,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-10T22:05:00",
    ratio: "3783 / 5674", visibility: "public",
    location: "The Sphere",
    iso: 6400, aperture: 2, shutter: 0.0333333,
  },
  {
    src: "images/photo-2026-10-sphere-concert-vocalist.jpg",
    alt: "Vocalist performing on stage, The Sphere — Fujifilm X100V photography",
    width: 1600, height: 2400,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-10T21:32:14",
    ratio: "3745 / 5617", visibility: "public",
    location: "The Sphere",
    iso: 4000, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-10-sphere-concert-red-stage.jpg",
    alt: "Concert stage in red light, The Sphere — Fujifilm X100V photography",
    width: 2400, height: 1600,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-10T21:38:00",
    ratio: "6240 / 4160", visibility: "public",
    location: "The Sphere",
    iso: 6400, aperture: 2, shutter: 0.0125,
  },
  {
    src: "images/photo-2026-10-las-vegas-sphere.jpg",
    alt: "The Sphere exterior, Las Vegas — Fujifilm X100V photography",
    width: 1600, height: 2400,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-10T08:53:22",
    ratio: "4160 / 6240", visibility: "public",
    location: "Las Vegas",
    iso: 1600, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-10-playground-flower-bw.jpg",
    alt: "Black-and-white portrait beside a painted playground flower — Fujifilm X100V photography",
    width: 1144, height: 686,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-03T18:04:26",
    ratio: "1144 / 686", visibility: "private",
    iso: 5000, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-10-playground-spinner-bw.jpg",
    alt: "Black-and-white photograph of a child on playground equipment — Fujifilm X100V photography",
    width: 724, height: 1086,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-03T17:51:06",
    ratio: "724 / 1086", visibility: "private",
    iso: 250, aperture: 2, shutter: 0.0384615,
  },
  {
    src: "images/photo-2026-10-upper-east-side-facade.jpg",
    alt: "Building facade, Upper East Side — Fujifilm X100V photography",
    width: 1086, height: 724,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-08T10:06:06",
    ratio: "1086 / 724", visibility: "public",
    location: "Upper East Side",
    iso: 640, aperture: 3.6, shutter: 0.0033333,
  },
  {
    src: "images/photo-2026-10-central-park-lake-skyline.jpg",
    alt: "Lake and city skyline, Central Park — Fujifilm X100V photography",
    width: 3837, height: 5755,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-08T09:34:35",
    ratio: "3837 / 5755", visibility: "public",
    location: "Central Park",
    iso: 320, aperture: 2.5, shutter: 0.00625,
  },
  {
    src: "images/photo-2026-10-central-park-bethesda-arcade.jpg",
    alt: "Bethesda Terrace arcade, Central Park — Fujifilm X100V photography",
    width: 3436, height: 5154,
    month: "October", year: 2026, caption: "",
    takenAt: "2026-10-08T09:53:50",
    ratio: "3436 / 5154", visibility: "public",
    location: "Central Park",
    iso: 500, aperture: 2, shutter: 0.01,
  },
  {
    src: "images/photo-2026-10-greenfield-village-playground-child.jpg",
    alt: "Child at a playground in Greenfield Village — Fujifilm X100V photography",
    width: 845, height: 1268,
    month: "October", year: 2026, takenAt: "2026-10-17T10:55:46", caption: "",
    ratio: "845 / 1268", visibility: "private",
  },
  {
    src: "images/photo-2026-10-greenfield-village-mill.jpg",
    alt: "Historic mill, Greenfield Village — Fujifilm X100V photography",
    width: 1603, height: 1069,
    month: "October", year: 2026, takenAt: "2026-10-17T15:16:49", caption: "",
    ratio: "1603 / 1069", visibility: "public",
    location: "Greenfield Village",
  },
  {
    src: "images/photo-2026-10-greenfield-village-carousel-family.jpg",
    alt: "Family on a carousel, Greenfield Village — Fujifilm X100V photography",
    width: 1116, height: 1674,
    month: "October", year: 2026, takenAt: "2026-10-17T17:32:14", caption: "",
    ratio: "1116 / 1674", visibility: "private",
  },
  {
    src: "images/photo-2026-10-greenfield-village-halloween-street.jpg",
    alt: "Village chapel in black and white, Greenfield Village — Fujifilm X100V photography",
    width: 564, height: 846,
    month: "October", year: 2026, takenAt: "2026-10-17T18:00:42", caption: "",
    ratio: "564 / 846", visibility: "public",
    location: "Greenfield Village",
  },
  {
    src: "images/photo-2026-10-greenfield-village-night-smoke.jpg",
    alt: "Steam locomotive at night, Greenfield Village — Fujifilm X100V photography",
    width: 1207, height: 805,
    month: "October", year: 2026, takenAt: "2026-10-17T18:20:25", caption: "",
    ratio: "1207 / 805", visibility: "public",
    location: "Greenfield Village",
  },
  {
    src: "images/photo-2026-10-downtown-chicago-chairs.jpg",
    alt: "Colorful chairs on a riverside lawn, Downtown Chicago — Fujifilm X100V photography",
    width: 614, height: 859,
    month: "October", year: 2026, takenAt: "2026-10-22T13:56:24", caption: "",
    ratio: "614 / 859", visibility: "public",
    location: "Downtown Chicago",
  },
  {
    src: "images/photo-2026-10-southport-carved-pumpkin.jpg",
    alt: "Carved Halloween pumpkin, Southport — Fujifilm X100V photography",
    width: 1184, height: 1776,
    month: "October", year: 2026, takenAt: "2026-10-29T21:39:08", caption: "",
    ratio: "1184 / 1776", visibility: "public",
    location: "Southport",
  },
  {
    src: "images/photo-2026-10-halloween-sisters.jpg",
    alt: "Sisters together in Halloween costumes — Fujifilm X100V photography",
    width: 1077, height: 1616,
    month: "October", year: 2026, takenAt: "2026-10-31T18:01:41", caption: "",
    ratio: "1077 / 1616", visibility: "private",
  },
  {
    src: "images/photo-2026-10-carousel-princess-motion.jpg",
    alt: "Child in a princess costume on a moving carousel — Fujifilm X100V photography",
    width: 991, height: 1487,
    month: "October", year: 2026, takenAt: "2026-10-31T18:28:51", caption: "",
    ratio: "991 / 1487", visibility: "private",
  },
];

const MONTH_ORDER = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function sortChronological(photos, direction) {
  // direction "asc" = oldest first, feed reads top-to-bottom as
  // forward-moving time. "desc" = strictly newest first. Both directions
  // use the same date key; there are no editorial jumps in the Away feed.
  const sign = direction === "desc" ? -1 : 1;
  return [...photos].sort((a, b) => {
    if (a.year !== b.year) return (a.year - b.year) * sign;
    const monthDelta = MONTH_ORDER.indexOf(a.month) - MONTH_ORDER.indexOf(b.month);
    if (monthDelta) return monthDelta * sign;

    // Photos captured in the same month retain their actual shooting order
    // when exact EXIF timestamps are available. Older entries without a
    // timestamp remain in their established source order.
    const aTime = Date.parse(a.takenAt || "");
    const bTime = Date.parse(b.takenAt || "");
    if (Number.isFinite(aTime) && Number.isFinite(bTime) && aTime !== bTime) {
      return (aTime - bTime) * sign;
    }
    return 0;
  });
}

// True if a photo's own ratio is wider than it is tall — used to give
// horizontal shots a larger card without ever distorting them (the actual
// scaling stays in CSS via aspect-ratio, this just decides the ceiling).
function isLandscape(ratio) {
  const parts = String(ratio || "4 / 5").split("/").map((n) => parseFloat(n));
  if (parts.length !== 2 || parts.some((n) => Number.isNaN(n)) || parts[1] === 0) return false;
  return parts[0] > parts[1];
}

function escapePhotoText(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function photoCardHTML(photo, index) {
  const side = index % 2 === 1 ? " side-right" : "";
  const landscape = isLandscape(photo.ratio) ? " is-landscape" : "";
  const photoEl = photo.src
    ? `<img class="timeline-photo" src="${photo.src}" alt="${escapePhotoText(photo.alt || photo.caption || `${photo.location || "Travel and family"} — Fujifilm X100V photography`)}" width="${photo.width}" height="${photo.height}" style="--photo-ratio: ${photo.ratio || "4 / 5"};" loading="lazy" decoding="async" />`
    : `<div class="timeline-photo is-placeholder" style="--photo-ratio: ${photo.ratio || "4 / 5"};">Photo</div>`;
  // Only real photos get an EXIF line — placeholders have no metadata to read.
  const exifEl = photo.src ? `<span class="timeline-exif"></span>` : "";
  // Location, when set, mirrors the EXIF line but right-aligned on the
  // opposite (bottom-right) corner of the photo's white border.
  const locationEl = photo.location ? `<span class="timeline-location">${photo.location}</span>` : "";

  // Dates only show on the private/family side — public timeline photos
  // (landmarks, street shots, etc.) drop the date entirely. Family dates
  // live in-frame, bottom-right of the white border (same spot/font as the
  // location line — the two never appear on the same photo).
  const isPublic = (photo.visibility || "public") === "public";
  const dateCornerEl = isPublic ? "" : `<span class="timeline-date-corner">${photo.month} ${photo.year}</span>`;
  const captionTextEl = photo.caption ? `<span class="timeline-caption-text">${photo.caption}</span>` : "";
  const captionEl = captionTextEl ? `<p class="timeline-caption">${captionTextEl}</p>` : "";

  return `
    <div class="timeline-item reveal${side}">
      <span class="timeline-item-dot" aria-hidden="true"></span>
      <div class="timeline-card${landscape}">
        <div class="timeline-photo-frame photo-framed">${photoEl}${exifEl}${locationEl}${dateCornerEl}</div>
        ${captionEl}
      </div>
    </div>`;
}

// ---- EXIF formatting + auto-read (ISO / aperture / shutter / film recipe) ----

function formatIso(iso) {
  return iso ? `ISO ${Math.round(iso)}` : "";
}

function formatAperture(fNumber) {
  if (!fNumber && fNumber !== 0) return "";
  const v = Number(fNumber);
  return `ƒ/${Number.isInteger(v) ? v : v.toFixed(1)}`; // ƒ/2, ƒ/2.8
}

function formatShutter(exposureTime) {
  if (!exposureTime && exposureTime !== 0) return "";
  const t = Number(exposureTime);
  if (t <= 0) return "";
  if (t >= 1) return `${t % 1 === 0 ? t : t.toFixed(1)}s`;
  return `1/${Math.round(1 / t)}`;
}

function buildExifLine(parts) {
  return [parts.iso, parts.aperture, parts.shutter, parts.filmRecipe]
    .filter(Boolean)
    .join("  ·  "); // "  ·  "
}


if (typeof document !== "undefined") {
document.addEventListener("DOMContentLoaded", () => {
  const mount = document.getElementById("photo-timeline");
  if (!mount) return;

  const sortToggle = document.querySelector(".timeline-controls .timeline-sort");
  const sortButtons = sortToggle ? sortToggle.querySelectorAll(".timeline-sort-btn") : [];

  const visibilityToggle = document.querySelector(".visibility-toggle-row .visibility-toggle");
  const visibilityButtons = visibilityToggle ? visibilityToggle.querySelectorAll(".shutter-toggle-btn") : [];

  let currentVisibility = "public";
  const directionsByVisibility = {
    public: "desc",
    private: "desc",
  };
  let currentDirection = directionsByVisibility[currentVisibility];
  let io = null;
  let exifObserver = null;

  function attachReveal() {
    if (io) io.disconnect();
    const items = mount.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
      );
      items.forEach((el) => io.observe(el));
    } else {
      items.forEach((el) => el.classList.add("is-visible"));
    }
  }

  function currentPhotoSet() {
    const filtered = PHOTOS.filter((p) => (p.visibility || "public") === currentVisibility);
    return sortChronological(filtered, currentDirection);
  }

  // Reads ISO/aperture/shutter/film-simulation straight from each real
  // photo's own file the instant it renders — no manual data entry
  // required. Any manually-set iso/aperture/shutter/filmRecipe fields on
  // the photo object always take priority over what's auto-detected. If
  // the exifr library hasn't loaded or a file has no readable EXIF, the
  // line falls back to whatever was set manually, or disappears entirely.
  function hydrateExif(photos) {
    if (exifObserver) exifObserver.disconnect();
    const pendingExif = new Map();
    exifObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        exifObserver.unobserve(entry.target);
        pendingExif.get(entry.target)?.();
        pendingExif.delete(entry.target);
      });
    }, { rootMargin: "160px" }) : null;
    const frames = mount.querySelectorAll(".timeline-photo-frame");
    photos.forEach((photo, i) => {
      if (!photo.src) return;
      const frame = frames[i];
      const expEl = frame ? frame.querySelector(".timeline-exif") : null;
      if (!expEl) return;

      const manual = {
        iso: photo.iso ? formatIso(photo.iso) : "",
        aperture: photo.aperture ? formatAperture(photo.aperture) : "",
        shutter: photo.shutter || photo.shutter === 0 ? formatShutter(photo.shutter) : "",
        filmRecipe: photo.filmRecipe || "",
      };
      const manualComplete = manual.iso && manual.aperture && manual.shutter;

      const settle = (line) => {
        if (line) expEl.textContent = line;
        else expEl.remove();
      };

      if (manualComplete || typeof exifr === "undefined") {
        settle(buildExifLine(manual));
        return;
      }

      const readExif = () => exifr
        .parse(photo.src, { pick: ["ISO", "FNumber", "ExposureTime", "FilmMode"] })
        .then((tags) => {
          tags = tags || {};
          settle(
            buildExifLine({
              iso: manual.iso || formatIso(tags.ISO),
              aperture: manual.aperture || formatAperture(tags.FNumber),
              shutter: manual.shutter || formatShutter(tags.ExposureTime),
              filmRecipe: manual.filmRecipe || tags.FilmMode || "",
            })
          );
        })
        .catch(() => settle(buildExifLine(manual)));
      // EXIF readers fetch image bytes too; defer them along with the image.
      if (exifObserver && frame) {
        pendingExif.set(frame, readExif);
        exifObserver.observe(frame);
      } else {
        readExif();
      }
    });
  }

  function render() {
    const photos = currentPhotoSet();
    mount.innerHTML = photos.length
      ? photos.map(photoCardHTML).join("")
      : `<p class="muted">No ${currentVisibility} photos yet.</p>`;
    attachReveal();
    hydrateExif(photos);
  }

  if (mount.dataset.prerendered === "public") {
    attachReveal();
    hydrateExif(currentPhotoSet());
  } else {
    render();
  }

  sortButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.dir === "desc" ? "desc" : "asc";
      if (next === currentDirection) return;
      currentDirection = next;
      directionsByVisibility[currentVisibility] = next;

      sortButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      render();
    });
  });

  visibilityButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.visibility === "private" ? "private" : "public";
      if (next === currentVisibility) return;
      currentVisibility = next;
      currentDirection = directionsByVisibility[currentVisibility];

      visibilityButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      // Home now sits first in the markup, Away second — so the thumb's
      // "mode-b" (slide-right) state maps to Away, not Home.
      if (visibilityToggle) visibilityToggle.classList.toggle("mode-b", currentVisibility === "public");

      sortButtons.forEach((b) => {
        const active = b.dataset.dir === currentDirection;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      render();
    });
  });

  // Spine fill: tracks how far the timeline section has scrolled past,
  // written to a CSS custom property the stylesheet uses to grow the line.
  let ticking = false;
  function updateSpine() {
    const rect = mount.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const total = rect.height + vh;
    const scrolled = vh - rect.top;
    const progress = Math.min(1, Math.max(0, scrolled / total));
    mount.style.setProperty("--spine-fill", progress.toFixed(3));
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateSpine);
      ticking = true;
    }
  });
  updateSpine();
});
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { PHOTOS, sortChronological, photoCardHTML };
}
