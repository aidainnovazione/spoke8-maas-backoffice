import {
  Component,
  input,
  OnChanges,
  output,
  signal,
  SimpleChanges,
} from '@angular/core';
import {
  GeoJSONSourceComponent,
  LayerComponent,
  MapComponent,
  MarkerComponent,
} from '@maplibre/ngx-maplibre-gl';
import { Coords, SimpleCoords } from '@trip/data-access';
import { FeatureCollection, LineString } from 'geojson';
import * as maplibregl from 'maplibre-gl';
import {
  MapLayerMouseEvent,
  Map as MaplibreMap,
  StyleSpecification,
} from 'maplibre-gl';
import { openStreetMapLayer } from './style-json';

@Component({
  selector: 'ui-trip-map',
  imports: [
    MapComponent,
    MarkerComponent,
    LayerComponent,
    GeoJSONSourceComponent,
  ],
  templateUrl: './ui-trip-map.component.html',
  styleUrl: './ui-trip-map.component.scss',
})
export class UiTripMapComponent implements OnChanges {
  // Map style configuration
  public mapStyleJson = signal<StyleSpecification>(openStreetMapLayer);

  public coordinatesSelected = output<SimpleCoords>();
  public startCoords = input<Coords | null>(null);
  public destinationCoords = input<Coords | null>(null);
  public centerMap = input<Coords | null>(null);
  public geometry = input<LineString | FeatureCollection | null>(null);

  // Emit drag events separately for start/destination
  public startCoordsDragged = output<SimpleCoords>();
  public destinationCoordsDragged = output<SimpleCoords>();

  private mapInstance: MaplibreMap | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['centerMap'] &&
      this.centerMap() &&
      this.mapInstance &&
      changes['centerMap'].previousValue !== changes['centerMap'].currentValue
    ) {
      this.mapInstance.flyTo({
        center: [this.centerMap()!.lon, this.centerMap()!.lat],
        zoom: 14,
        speed: 1.2,
      });
    }

    // Optional: auto-zoom to fit new geometry
    if (changes['geometry'] && this.mapInstance && this.geometry()) {
      const geometry = this.geometry()!;
      let coordinates: [number, number][] = [];

      if ('features' in geometry) {
        // Aggregate all coordinates from FeatureCollection, casting Positions to [number, number]
        coordinates = geometry.features.flatMap((feature) => {
          if (feature.geometry.type === 'LineString') {
            return feature.geometry.coordinates.map(
              (coord) => [coord[0], coord[1]] as [number, number]
            );
          }
          return [];
        });
      } else {
        // geometry is LineString
        coordinates = geometry.coordinates.map(
          (coord) => [coord[0], coord[1]] as [number, number]
        );
      }

      if (coordinates.length > 0) {
        const bounds = coordinates.reduce(
          (b, coord) => b.extend(coord),
          new maplibregl.LngLatBounds(coordinates[0], coordinates[0])
        );
        this.mapInstance.fitBounds(bounds, { padding: 50 });
      }
    }
  }

  // Stores map instance and centers map based on input coordinates
  public onMapLoad(map: MaplibreMap) {
    this.mapInstance = map;
  }

  // Emits the selected coordinates
  public onMapClick(event: MapLayerMouseEvent) {
    const coords = event.lngLat;
    this.coordinatesSelected.emit({ lat: coords.lat, lon: coords.lng });
  }

  // marker is dragged to a new location emits updated coordinates
  public onMarkerDragEnd(
    type: 'start' | 'destination',
    marker: maplibregl.Marker
  ) {
    const lngLat = marker.getLngLat();
    const newCoords = { lat: lngLat.lat, lon: lngLat.lng };

    if (type === 'start') {
      this.startCoordsDragged.emit(newCoords);
    } else {
      this.destinationCoordsDragged.emit(newCoords);
    }
  }
}
