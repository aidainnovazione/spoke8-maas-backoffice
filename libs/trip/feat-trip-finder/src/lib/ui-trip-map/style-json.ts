import { StyleSpecification } from 'maplibre-gl';

export const openStreetMapLayer: StyleSpecification = {
  sources: {
    'raster-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      maxzoom: 19,
      tileSize: 256,
      attribution: '&copy; OpenStreetMap Contributors',
    },
  },
  glyphs: 'assets/map/fonts/{fontstack}/{range}.pbf',
  layers: [
    {
      id: 'simple-tiles',
      type: 'raster',
      source: 'raster-tiles',
      minzoom: 0,
      maxzoom: 22,
    },
  ],
  version: 8,
};
