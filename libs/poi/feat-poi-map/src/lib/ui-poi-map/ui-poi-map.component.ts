import {
  Component,
  DestroyRef,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  GeoJSONSourceComponent,
  LayerComponent,
  MapComponent,
} from '@maplibre/ngx-maplibre-gl';
import { Map as MaplibreMap, Popup, StyleSpecification } from 'maplibre-gl';
import { BehaviorSubject, Subject, fromEvent, merge } from 'rxjs';
import {
  debounceTime,
  delay,
  distinctUntilChanged,
  filter,
  map,
  startWith,
  tap,
} from 'rxjs/operators';
import { MarkerIconFromCategory, markerIcons } from './marker';

// Interfaccia per il bounding box
export interface BoundingBox {
  north: number;
  south: number;
  east: number;
  west: number;
}

// Importo la configurazione di stile dalla libreria trip
const openStreetMapLayer: StyleSpecification = {
  sources: {
    'raster-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      maxzoom: 19,
      tileSize: 256,
      attribution: '&copy; OpenStreetMap Contributors',
    },
  },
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

export interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

export interface GeoJsonFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: {
    name: string;
    category?: string;
    description?: string;
    [key: string]: any;
  };
}

@Component({
  selector: 'ui-poi-map',
  imports: [MapComponent, LayerComponent, GeoJSONSourceComponent],
  templateUrl: './ui-poi-map.component.html',
  styleUrl: './ui-poi-map.component.scss',
})
export class UiPoiMapComponent implements OnDestroy {
  public mapStyleJson = signal<StyleSpecification>(openStreetMapLayer);

  public poisGeoJson = input<GeoJsonFeatureCollection>();
  public autoFitBounds = input<boolean>(true);
  public boundsChanged = output<BoundingBox>();
  public visiblePoisCount = output<number>();

  private destroy$ = new Subject<void>();
  private destroyRef = inject(DestroyRef);
  private mapReady$ = new BehaviorSubject<boolean>(false);
  private poisUpdate$ = new Subject<void>();

  private mapInstance: MaplibreMap | null = null;
  private isMapReady = false;
  private readonly DEBOUNCE_DELAY = 1200;
  private lastBounds: string | null = null;
  private lastBoundsCoords: BoundingBox | null = null;
  private hasPerformedInitialFit = false;
  private isProgrammaticMove = false;

  public isMarkerImageLoaded = signal(false);
  public MarkerIconFromCategory = MarkerIconFromCategory;
  public mapCenter = signal<[number, number]>([12.5674, 41.8719]);

  constructor() {
    this.initializeRxJSStreams();
    this.initializePoisEffect();
  }
  ngOnDestroy(): void {
    // Completa tutti i Subject per pulire le sottoscrizioni
    this.destroy$.next();
    this.destroy$.complete();
    this.mapReady$.complete();

    this.mapInstance = null;
    this.isMapReady = false;
  }

  onPoiClick(event: any): void {
    if (event.features && event.features[0]) {
      const feature = event.features[0];
      const coordinates = feature.geometry.coordinates.slice();
      const name = feature.properties?.['name'] || 'POI';

      while (Math.abs(event.lngLat.lng - coordinates[0]) > 180) {
        coordinates[0] += event.lngLat.lng > coordinates[0] ? 360 : -360;
      }
      this.showPoiPopup(coordinates, name);
    }
  }

  onPoiMouseEnter(event: any): void {
    if (this.mapInstance) {
      this.mapInstance.getCanvas().style.cursor = 'pointer';
    }
  }

  onPoiMouseLeave(event: any): void {
    if (this.mapInstance) {
      this.mapInstance.getCanvas().style.cursor = '';
    }
  }
  async onMapLoad(map: MaplibreMap): Promise<void> {
    this.mapInstance = map;
    map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
    map.setRenderWorldCopies(false);

    // Ottimizzazione RxJS: caricamento parallelo delle immagini
    await this.loadMarkerImagesRxJS(map);

    // Ottimizzazione RxJS completa: sostituisce i listener manuali
    this.setupMapEventStreams(map);
  }
  private async loadMarkerImagesRxJS(map: MaplibreMap): Promise<void> {
    const imagePromises = markerIcons.map(async (marker) => {
      try {
        const image = await map.loadImage(`markers/${marker.image}`);
        map.addImage(`${marker.name}`, image.data);
      } catch (error) {
        console.error(`Failed to load marker image: ${marker.name}`, error);
      }
    });

    // Attendi che tutte le immagini siano caricate in parallelo
    await Promise.all(imagePromises);
  }

  /**
   * Configura tutti gli stream di eventi della mappa con RxJS
   */ private setupMapEventStreams(mapLibreMap: MaplibreMap): void {
    merge(fromEvent(mapLibreMap, 'moveend'), fromEvent(mapLibreMap, 'zoomend'))
      .pipe(
        startWith(0),
        filter(() => !this.isProgrammaticMove),
        debounceTime(this.DEBOUNCE_DELAY),
        map(() => this.getCurrentBounds()),
        filter((bounds): bounds is BoundingBox => bounds !== null),
        distinctUntilChanged((prev, curr) => this.boundsAreEqual(prev, curr)),
        takeUntilDestroyed(this.destroyRef),
        tap((bounds) => {
          this.lastBoundsCoords = bounds;
          this.boundsChanged.emit(bounds);
          this.calculateVisiblePois();
        })
      )
      .subscribe();
  }

  /**
   * Ottiene i bounds attuali della mappa
   */
  private getCurrentBounds(): BoundingBox | null {
    // if (!this.mapInstance || !this.isMapReady) {
    //   return null;
    // }

    const bounds = this.mapInstance!.getBounds();
    return {
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    };
  }
  /**
   * Inizia un movimento programmato (non dall'utente) usando RxJS timer
   */ private emitBoundsChanged(): void {
    if (!this.mapInstance || !this.isMapReady) {
      return;
    }

    const bounds = this.mapInstance.getBounds();
    const boundingBox: BoundingBox = {
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    };

    // Controlla se il movimento è significativo (minima distanza)
    if (this.lastBoundsCoords) {
      const centerLat = (boundingBox.north + boundingBox.south) / 2;
      const centerLng = (boundingBox.east + boundingBox.west) / 2;
      const lastCenterLat =
        (this.lastBoundsCoords.north + this.lastBoundsCoords.south) / 2;
      const lastCenterLng =
        (this.lastBoundsCoords.east + this.lastBoundsCoords.west) / 2;

      const distance = Math.sqrt(
        Math.pow(centerLat - lastCenterLat, 2) +
          Math.pow(centerLng - lastCenterLng, 2)
      );

      // Solo se il movimento supera una soglia minima (circa 500m)
      if (distance < 0.005) {
        return;
      }
    }
    const boundsString = `${boundingBox.north.toFixed(
      3
    )},${boundingBox.south.toFixed(3)},${boundingBox.east.toFixed(
      3
    )},${boundingBox.west.toFixed(3)}`;

    if (this.lastBounds === boundsString) {
      return;
    }

    this.lastBounds = boundsString;
    this.lastBoundsCoords = { ...boundingBox };
    this.boundsChanged.emit(boundingBox);

    this.emitVisiblePoisCount();
  }

  /**
   * Conta e emette il numero di POI visibili nella vista attuale
   */
  private emitVisiblePoisCount(): void {
    if (!this.mapInstance || !this.isMapReady) {
      return;
    }

    const bounds = this.mapInstance.getBounds();
    const visiblePois = this.poisGeoJson()?.features.filter((feature) => {
      const coordinates = feature.geometry.coordinates;
      return (
        coordinates[0] >= bounds.getWest() &&
        coordinates[0] <= bounds.getEast() &&
        coordinates[1] >= bounds.getSouth() &&
        coordinates[1] <= bounds.getNorth()
      );
    });

    const count = visiblePois ? visiblePois.length : 0;
    this.visiblePoisCount.emit(count);
  }

  /**
   * Calcola e comunica il numero di POI effettivamente visibili nella viewport corrente
   */
  private calculateVisiblePois(): void {
    const geoJsonData = this.poisGeoJson();
    if (!geoJsonData || geoJsonData.features.length === 0) {
      this.visiblePoisCount.emit(0);
      return;
    }

    // Ottieni i bounds effettivi della viewport
    const bounds = this.mapInstance!.getBounds();

    // Conta solo i POI che sono dentro la viewport corrente
    const visiblePois = geoJsonData.features.filter((feature) => {
      const [lng, lat] = feature.geometry.coordinates;
      return (
        lng >= bounds.getWest() &&
        lng <= bounds.getEast() &&
        lat >= bounds.getSouth() &&
        lat <= bounds.getNorth()
      );
    });

    this.visiblePoisCount.emit(visiblePois.length);
  }

  private showPoiPopup(coordinates: [number, number], name: string): void {
    if (!this.mapInstance) return;

    // Verifica se l'utente è già vicino al POI
    const currentZoom = this.mapInstance.getZoom();
    const currentCenter = this.mapInstance.getCenter();

    // Calcola la distanza dal centro attuale
    const distance = Math.sqrt(
      Math.pow(currentCenter.lng - coordinates[0], 2) +
        Math.pow(currentCenter.lat - coordinates[1], 2)
    );

    // Solo se l'utente è relativamente lontano, fai un movimento morbido
    // Soglia più permissiva: ~2km di distanza approssimativa o zoom molto basso
    const shouldMove = currentZoom < 10 || distance > 0.02;

    if (shouldMove) {
      this.mapInstance.easeTo({
        center: coordinates,
        zoom: Math.max(currentZoom, 13),
        duration: 400,
        easing: (t) => t * (2 - t),
      });
    }

    // Mostra sempre il popup
    new Popup({
      closeButton: false,
      closeOnClick: true,
      offset: 15,
    })
      .setLngLat(coordinates)
      .setHTML(
        `<div class="px-3 py-2 rounded font-semibold text-sm bg-blue-500 text-white shadow-md">${name}</div>`
      )
      .addTo(this.mapInstance);
  }

  private initializeRxJSStreams(): void {
    this.poisUpdate$
      .pipe(delay(100), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.calculateVisiblePois();
      });

    this.mapReady$
      .pipe(
        filter((ready) => ready),
        delay(500),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.emitBoundsChanged();
      });
  }

  /**
   * Inizializza l'effect per i POI con gestione RxJS
   */
  private initializePoisEffect(): void {
    effect(() => {
      const geoJsonData = this.poisGeoJson();
      this.calculateVisiblePois();

      if (geoJsonData && geoJsonData.features.length > 0) {
        this.hasPerformedInitialFit = true;

        // Usa RxJS invece di setTimeout
        this.poisUpdate$.next();
      } else {
        this.visiblePoisCount.emit(0);
      }
    });
  }

  /**
   * Confronta due bounding box per determinare se sono significativamente diversi
   */
  private boundsAreEqual(bounds1: BoundingBox, bounds2: BoundingBox): boolean {
    const threshold = 0.005; // Soglia di 500m circa
    return (
      Math.abs(bounds1.north - bounds2.north) < threshold &&
      Math.abs(bounds1.south - bounds2.south) < threshold &&
      Math.abs(bounds1.east - bounds2.east) < threshold &&
      Math.abs(bounds1.west - bounds2.west) < threshold
    );
  }
}
