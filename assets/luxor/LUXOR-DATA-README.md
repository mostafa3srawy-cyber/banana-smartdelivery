# Luxor places + logos

119 places in Luxor (city, Karnak, West Bank) with one logo each.
`places.json` holds the data. `logos/` holds a 512×512 PNG per place named by `slug`; `logos-svg/` holds the SVG original for the 30 places whose official logo came as vector.
`official-logos-map.csv` maps each supplied logo file to its record.

## Fields

- `slug` — unique short id, ASCII; the logo file is `logos/<slug>.png`.
- `name_ar` — Arabic name as published.
- `name_en` — Latin name as published.
- `type` — one of `restaurant`, `cafe`, `supermarket`, `hypermarket`.
- `cuisine` — food or store kind in Arabic (e.g. مشويات, مصري, بقالة).
- `zone` — district group: مدينة الأقصر / الكرنك / البر الغربي.
- `area` — same value as `zone` (kept for older app screens).
- `address` — street / landmark / postal code as published; empty when the source had none.
- `phone` — display phone as published; empty when no number is published (never guessed).
- `phone_digits` — same number as digits only, for calling links.
- `rating` — Google Maps rating (0–5) when the place came from Maps; empty otherwise.
- `rating_count` — number of Maps reviews behind `rating`; empty otherwise.
- `website` — published site or Facebook page; empty when none.
- `source` — URL of the page the record was taken from.
- `source_kind` — `google_maps`, `egyptmaps`, `restaurantguru`, `restaurants10`, or `manual`.
- `logo` — relative path of the logo inside this folder (always PNG 512×512, transparent).
- `logo_source` — `official` when the logo is the place's own mark, `generated` when it was made for this project.
- `logo_credit` — where an official logo came from; empty for generated ones.
- `logo_note` — short note about the logo or the record; empty when nothing to add.
- `logo_svg` — vector original for the official logos supplied as SVG; absent for the rest.
- `logo_file_original` — the supplied file name the official logo came from; absent for the rest.

Generated logos follow the app style: Readex Pro, yellow gradient badge (#FFDE59 → #FFC400), brown text (#5B240B), rounded square, transparent 512×512.
