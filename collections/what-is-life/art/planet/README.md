# Earth

The present-day globe uses [Natural Earth 1:110m land polygons](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) under the [public domain terms](https://www.naturalearthdata.com/about/terms-of-use/). [pack.mjs](pack.mjs) checks the [GeoJSON input](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), keeps land rings and rounds coordinates to hundredths of a degree. Run `node pack.mjs path/to/ne_110m_land.geojson` here to reproduce `land.json`.

The renderer paints the mask into memory and adds procedural relief, clouds and atmospheric scattering cues. The colors are illustrative. The early Earth switches to invented land shapes. It cannot be read as a plate reconstruction, map of sea level or observation of an ancient sky.
