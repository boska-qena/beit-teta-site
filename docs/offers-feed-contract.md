# Offers section and manager dish photos — staging contract

Status: **staging branch only** (`staging/offers-and-photos`). Nothing is published and
`FEED_URL` is `null`, so the live site behaves exactly as it does today.

## What the site already does

- The printed menu from the two menu photos is the source of truth: 51 dishes, 12 categories,
  prices exactly as printed, no hot drinks.
- Dish photos are wired by the **exact Arabic dish name** (`IMG` map in `assets/site.js`), so a
  real photo always wins over a generated one.
- Generated dish photos carry the notice under the menu heading ("الصور توضيحية للأصناف وليست
  صورًا فعلية من المطعم").

## What this branch adds (off by default)

1. **العروض section.** When the feed flags at least one dish as an offer, an `العروض` chip is
   added first in the chip row and becomes the default view. The dish keeps its own category
   and shows "عرض ·" in front of its category label.
2. **Manager photos.** The feed can attach a photo to a dish that is already on the menu. The
   photo is only accepted from an allowlisted HTTPS host; anything else is dropped and the dish
   keeps whatever it had.
3. **Strict decoration only.** A feed entry whose name is not already on the printed menu is
   ignored: the site never adds, renames, removes or reprices a dish. Prices stay as printed.
4. **Fail-safe.** If the feed times out (2.5 s), errors, returns bad JSON, or returns nothing
   usable, the site shows the official menu with no Offers section and no error message. A
   customer never sees a broken menu because the feed is down.

## Feed shape the site expects

```json
{
  "items": [
    { "name": "منقوشة زعتر كلاسيك", "offer": true, "image": "https://<allowlisted-host>/x.webp" }
  ]
}
```

- `name` — must match a printed dish name exactly.
- `offer` — optional boolean.
- `image` — optional HTTPS URL on an allowlisted host.
- Any other field (price, description, new dish) is ignored by this site today.

## Open questions before wiring (answers needed from the owner)

1. Can the manager add a **new dish** to the site, or only a photo and an offer flag for dishes
   already on the printed menu? Today the site refuses new dishes.
2. Does an offer have a **promo price**, and does it have a validity window? The site currently
   shows only the printed price.
3. Where will the public feed live, and what is its exact URL? Same Apps Script as a narrow
   public read, or a separate published JSON?
4. Which host serves the photos (to allowlist it)?
5. Order confirmation: العروض first, then the existing category order.
6. When an offer expires, does the server drop the flag, or must the site honour a `validUntil`?
7. How does the server guarantee a POS test dish never reaches the public feed?

## Measured behaviour of this branch (Node harness, feed switched on for the test)

| Feed state | Chips | Offers chip | Photos applied |
| --- | --- | --- | --- |
| Good feed, 1 valid photo + 1 non-allowlisted URL + 1 unknown dish | 13 | first | 1 (the allowlisted one; the other two dropped) |
| Network failure | 12 | none | 0 |
| Bad JSON | 12 | none | 0 |
