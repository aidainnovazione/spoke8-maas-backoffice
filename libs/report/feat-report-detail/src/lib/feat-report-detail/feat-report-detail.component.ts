import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  GeoJSONSourceComponent,
  LayerComponent,
  MapComponent,
} from '@maplibre/ngx-maplibre-gl';
import { TranslatePipe } from '@ngx-translate/core';
import { Itinerary } from '@proto';
import {
  decodeItineraryGeometry,
  OpenTripPlannerService,
  SearchTripRequestModel,
} from '@trip/data-access';
import {
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { FeatureCollection } from 'geojson';
import { StyleSpecification } from 'maplibre-gl';
import { tap } from 'rxjs/operators';

// Registrazione di tutti i componenti Chart.js necessari
Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Filler,
  Title,
  Tooltip,
  Legend
);

// Importo solo il marker necessario dalla libreria POI esistente
import { DateTime } from 'luxon';
import { ChartDataService } from './chart-data.service';

// Interfaccia per le statistiche
interface ReportStats {
  co2: string;
  co2Label: string;
  km: string;
  kmLabel: string;
  viaggi: string;
  viaggiLabel: string;
  mediaViaggi: string;
  mediaViaggiLabel: string;
  tempoMedio: string;
  tempoMedioLabel: string;
}

// Stile mappa semplice per i POI
const openStreetMapStyle: StyleSpecification = {
  version: 8,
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
    },
  ],
  glyphs: 'https://fonts.openmaptiles.org/{fontstack}/{range}.pbf',
};

@Component({
  selector: 'feat-report-detail',
  standalone: true,
  imports: [
    MapComponent,
    GeoJSONSourceComponent,
    LayerComponent,
    TranslatePipe,
  ],
  templateUrl: './feat-report-detail.component.html',
  styleUrl: './feat-report-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatReportDetailComponent implements AfterViewInit {
  private chart?: Chart;
  private chartDataService = inject(ChartDataService);
  private destroyRef = inject(DestroyRef);
  private otpService = inject(OpenTripPlannerService);

  // Signal-based ViewChild (Angular 17+)
  public chartElementRef =
    viewChild.required<ElementRef<HTMLCanvasElement>>('chart');

  // Signals per gestire i dati
  public loading = signal(false);
  public error = signal<string | null>(null);
  public itineraries = signal<Itinerary[]>([]);
  public tripGeometry = signal<FeatureCollection | null>(null);
  // Dati mock per le statistiche
  readonly reportStats: ReportStats = {
    co2: '365,50 Kg',
    co2Label: 'report.co2Label',
    km: '180 Km',
    kmLabel: 'report.kmLabel',
    viaggi: '32',
    viaggiLabel: 'report.viaggiLabel',
    mediaViaggi: '5',
    mediaViaggiLabel: 'report.mediaViaggiLabel',
    tempoMedio: '15 min',
    tempoMedioLabel: 'report.tempoMedioLabel',
  };
  // Configurazione mappa
  public mapStyle = signal(openStreetMapStyle);
  public mapCenter = signal<[number, number]>([14.2336, 40.8273]);
  public mapZoom = signal<number>(11);

  public markerImageLoaded = signal(false);

  // POI statici per la demo (start e end point)
  readonly startPoint = {
    lat: 40.8517746,
    lon: 14.2681244,
    name: 'Università di Napoli - Biblioteca',
  };
  readonly endPoint = {
    lat: 40.802876171423264,
    lon: 14.199594036034057,
    name: 'Università di Napoli - Scuola Politecnica',
  };

  async onMapLoad(map: any) {
    // Precarica il marker se possibile
    try {
      const image = await map.loadImage('/markers/marker_school.png');
      if (!map.hasImage('generic_marker')) {
        map.addImage('generic_marker', image.data);
      }
    } catch (error) {
      console.error('Errore caricamento immagine iniziale', error);
    }

    // Fallback: se manca il marker al momento della richiesta di disegno
    map.on('styleimagemissing', (e: any) => {
      if (e.id === 'generic_marker') {
        map.loadImage(
          '/markers/marker_school.png',
          (error: any, image: any) => {
            if (error) {
              console.error(
                'Errore caricamento immagine marker di fallback',
                error
              );
              return;
            }
            if (!map.hasImage('generic_marker')) {
              map.addImage('generic_marker', image);
            }
          }
        );
      }
    });
  }

  constructor() {
    // Registra automaticamente la distruzione del chart
    this.destroyRef.onDestroy(() => {
      if (this.chart) {
        this.chart.destroy();
        this.chart = undefined;
      }
    });

    // Calcola il centro della mappa basandosi sui punti di partenza e arrivo
    this.calculateMapBounds();

    // Carica i dati del percorso dall'API OTP
    this.loadTripData();
  }

  ngAfterViewInit() {
    this.initChart();
  }

  private loadTripData() {
    this.loading.set(true);
    this.error.set(null);

    const request: SearchTripRequestModel = {
      start: {
        lat: this.startPoint.lat,
        lon: this.startPoint.lon,
        place_id: '',
        displayName: this.startPoint.name,
      },
      destination: {
        lat: this.endPoint.lat,
        lon: this.endPoint.lon,
        place_id: '',
        displayName: this.endPoint.name,
      },
      date: DateTime.fromISO('2025-04-18'),
      time: DateTime.fromISO('2025-04-18T08:00:00'),
      transportModes: [],
    };

    this.otpService
      .fetchPlanItineraries(request, '')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (itineraries) => {
          this.itineraries.set(itineraries);
          this.loading.set(false);
          if (itineraries.length) {
            // Automatically display the first itinerary on the map
            this.tripGeometry.set(decodeItineraryGeometry(itineraries[0]));
          }
        },
        error: (err) => {
          console.error('Error loading trip data:', err);
          this.error.set('Failed to fetch trip itineraries.');
          this.loading.set(false);
        },
      });
  }

  private initChart() {
    const chartElement = this.chartElementRef();
    if (!chartElement?.nativeElement) {
      console.error('Canvas ElementRef non disponibile');
      return;
    }

    const canvas = chartElement.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('Contesto canvas non disponibile');
      return;
    }

    // Carica i dati dal servizio e crea il grafico
    this.chartDataService
      .getChartData()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap((rawData) => {
          // Distruggi il chart esistente se presente
          if (this.chart) {
            this.chart.destroy();
          }

          // Trasforma i dati grezzi in formato Chart.js con styling
          const chartData = {
            labels: rawData.labels,
            datasets: [
              {
                data: rawData.data,
                fill: true,
                tension: 0.4,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                pointRadius: 0,
                pointHoverRadius: 6,
                pointBackgroundColor: '#3b82f6',
                pointHoverBackgroundColor: '#3b82f6',
                borderWidth: 3,
              },
            ],
          };

          this.chart = new Chart(ctx, {
            type: 'line',
            data: chartData,
            options: {
              responsive: true,
              maintainAspectRatio: false,
              interaction: {
                intersect: false,
                mode: 'index',
              },
              plugins: {
                legend: { display: false },
                tooltip: {
                  enabled: true,
                  mode: 'index',
                  intersect: false,
                },
              },
              scales: {
                x: {
                  grid: { display: false },
                  ticks: { color: '#6b7280' },
                },
                y: {
                  grid: { color: '#f3f4f6' },
                  ticks: { color: '#6b7280', stepSize: 10 },
                  beginAtZero: true,
                  max: 60,
                },
              },
            },
          });
        })
      )
      .subscribe({
        error: (error) => {
          console.error('Errore nel caricamento dei dati del grafico:', error);
        },
      });
  }

  private calculateMapBounds() {
    // Calcola il centro tra i due punti
    const centerLat = (this.startPoint.lat + this.endPoint.lat) / 2;
    const centerLon = (this.startPoint.lon + this.endPoint.lon) / 2;

    // Calcola la distanza tra i punti per determinare il livello di zoom appropriato
    const latDiff = Math.abs(this.startPoint.lat - this.endPoint.lat);
    const lonDiff = Math.abs(this.startPoint.lon - this.endPoint.lon);
    const maxDiff = Math.max(latDiff, lonDiff);

    // Determina il livello di zoom basandosi sulla distanza
    let zoom = 12; // zoom di default
    if (maxDiff > 0.1) zoom = 10;
    else if (maxDiff > 0.05) zoom = 11;
    else if (maxDiff > 0.02) zoom = 12;
    else zoom = 13;

    this.mapCenter.set([centerLon, centerLat]);
    this.mapZoom.set(zoom);
  }
}
