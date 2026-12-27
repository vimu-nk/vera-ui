---

"@vera-ui/maps": patch
"@vera-ui/tokens": patch
---

- Street maps show motorways again. The map service calls them by another name than Vera asked for.
- Roads, buildings, parks and water names are easier to see in light and dark, each with a token of its own.
- Names on street maps are in the font of your app, IBM Plex by default, and no longer in bold Noto Sans from the map service. Only a service with its own `glyphs` keeps its letters.
- `hide` leaves out roads, buildings, parks, railways or names, on `MapSettings` or one `MapView`.
- `language` chooses the names on street maps. They come in Latin letters unless you ask for local ones.
- `within` keeps people inside a country or a city.
- Names of regions on the plain map are no longer in capital letters.
