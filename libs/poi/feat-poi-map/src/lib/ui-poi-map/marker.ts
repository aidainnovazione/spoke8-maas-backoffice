import { ExpressionSpecification } from 'maplibre-gl';

export const markerIcons = [
  {
    name: 'poi_bank',
    image: 'marker_bank.png',
  },
  {
    name: 'poi_bg',
    image: 'marker_bg.png',
  },
  {
    name: 'poi_church',
    image: 'marker_church.png',
  },
  {
    name: 'poi_factory',
    image: 'marker_factory.png',
  },
  {
    name: 'poi_school',
    image: 'marker_school.png',
  },
  {
    name: 'poi_shop',
    image: 'marker_shop.png',
  },
];

export const MarkerIconFromCategory: ExpressionSpecification = [
  'match',
  ['get', 'category'],

  'university',
  'poi_school',

  'library',
  'poi_bank',

  'department',
  'poi_factory',

  'school',
  'poi_school',

  'poi_bg',
];
