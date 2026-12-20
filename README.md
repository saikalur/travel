# Our Travel Adventures

A personal travel journal, published with GitHub Pages.

**Live site:** https://saikalur.github.io/travel/

## Structure

```
index.html            Home — grid of destinations
french-riviera.html   French Riviera & Wine Country (9-night South of France trip)
egypt.html            Egypt (Pyramids, Alexandria, Nile cruise)
css/style.css         Shared styles
images/               Home-page tile images only (e.g. french_riviera_tile.jpg, egypt_tile.jpg)
french-riviera/       French Riviera page photos
egypt/images/         Egypt page photos
```

Each destination keeps its own photos in its own folder; only the home-page
tile for each lives in the root `images/` folder, named `<slug>_tile.jpg`.

## Adding a new destination

1. Copy an existing page (e.g. `egypt.html`) to `your-destination.html` and edit the content.
2. Put the home-page tile in `images/your-destination_tile.jpg`, and the page
   photos in a `your-destination/` folder.
3. On `index.html`, turn one of the `card soon` placeholders into a live
   `card linked` that points at your new page.
