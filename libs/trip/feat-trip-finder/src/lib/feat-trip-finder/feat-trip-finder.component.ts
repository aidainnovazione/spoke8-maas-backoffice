import { Component, inject, OnInit, signal } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslatePipe } from '@ngx-translate/core';
import { InstanceManagerService } from '@otp-manager/data-access-otp-manager';
import { Instance, Itinerary } from '@proto';
import { ITitle, UiTitleComponent } from '@shared/ui';
import {
  decodePolyline,
  LocationService,
  NominatimService,
  OpenTripPlannerService,
  Coords as Place,
  SimpleCoords,
} from '@trip/data-access';
import { Feature, FeatureCollection, LineString } from 'geojson';
import { DateTime } from 'luxon';
import {
  debounceTime,
  distinctUntilChanged,
  of,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { UiTripFormComponent } from '../ui-trip-form/ui-trip-form.component';
import { UiTripItineraryComponent } from '../ui-trip-itinerary/ui-trip-itinerary.component';
import { UiTripMapComponent } from '../ui-trip-map/ui-trip-map.component';

@Component({
  selector: 'feat-trip-finder',
  imports: [
    UiTripMapComponent,
    UiTripFormComponent,
    UiTitleComponent,
    UiTripItineraryComponent,
    NgSelectModule,
    TranslatePipe,
  ],
  templateUrl: './feat-trip-finder.component.html',
  styleUrl: './feat-trip-finder.component.scss',
})
export class FeatTripFinderComponent implements OnInit {
  private readonly nominatimService = inject(NominatimService);
  private readonly locationService = inject(LocationService);
  private readonly otpService = inject(OpenTripPlannerService);
  readonly instanceService = inject(InstanceManagerService);

  // Page title
  public title: ITitle = {
    title: 'trip.trips',
    subtitle: 'trip.subtitle',
    icon: 'map',
  };

  // Trip data: start, destination, and date
  public tripData = signal<{
    start: Place;
    destination: Place;
    date: Date;
  } | null>(null);
  public selectingField: 'start' | 'destination' | null = null;

  // Search results and loading flags for start/destination
  public startOptions = signal<Place[]>([]);
  public destinationOptions = signal<Place[]>([]);
  public isLoadingStart = signal(false);
  public isLoadingDestination = signal(false);

  // Triggers for performing start/destination search
  private startSearchTrigger = new Subject<string>();
  private destinationSearchTrigger = new Subject<string>();

  public startCoords = signal<Place | null>(null);
  public destinationCoords = signal<Place | null>(null);

  public centerMapCoords = signal<Place | null>(null);

  // Trip itinerary results and geometry to draw on the map
  public itineraries: Itinerary[] = [];
  public filteredItineraries: Itinerary[] = [];
  public tripGeometry = signal<LineString | FeatureCollection | null>(null);
  public loading = false;
  public error: string | null = null;

  public otpBuildInstances = signal<Instance[]>([]);
  public selectedOtpInstance = signal<any>({});

  ngOnInit(): void {
    // Set initial location and prepare search handling
    this.initializeCurrentLocaction();
    this.setupSearchHandler(
      this.startSearchTrigger,
      this.startOptions,
      this.isLoadingStart
    );
    this.setupSearchHandler(
      this.destinationSearchTrigger,
      this.destinationOptions,
      this.isLoadingDestination
    );
  }

  // Get user's current location or fallback to default
  private initializeCurrentLocaction(): void {
    this.locationService.getCurrentAddress().subscribe({
      next: (coords) =>
        // this.setInitialTripData(
        //   coords.lat,
        //   coords.lon,
        //   coords.displayName
        // ),
        this.setInitialTripData(40.8517746, 14.2681244, 'Napoli, Italia'),
      error: () => this.setInitialTripData(41.129, 14.781, 'Benevento, Italy'),
    });

    this.loadRunningInstances();
  }

  // Sets initial trip data including default start location
  private setInitialTripData(lat: number, lon: number, name: string): void {
    const place: Place = {
      place_id: '',
      lat,
      lon: lon,
      displayName: name,
    };
    this.tripData.set({
      start: place,
      destination: {
        place_id: '',
        lat: 0,
        lon: 0,
        displayName: '',
      },
      date: new Date(),
    });
    this.startCoords.set(place);
  }

  public searchTrip(data: { start: Place; destination: Place; date: Date }) {
    this.tripData.set(data);
    this.updateCoordsSignals(data);

    this.loading = true;

    this.otpService
      .fetchPlanItineraries(
        {
          start: data.start,
          destination: data.destination,
          date: DateTime.fromJSDate(data.date),
          time: DateTime.fromJSDate(data.date),
          transportModes: [],
        },
        this.selectedOtpInstance().name
      )
      .subscribe({
        next: (itineraries) => {
          this.itineraries = itineraries;
          this.loading = false;
          if (itineraries.length) {
            // Automatically display the first itinerary on the map
            this.tripGeometry.set(this.decodeItineraryGeometry(itineraries[0]));
          }
        },
        error: (err) => {
          console.error(err);
          this.error = 'Failed to fetch trip itineraries.';
          this.loading = false;
        },
      });
  }

  // Update coordinate from trip data
  private updateCoordsSignals(data: { start: Place; destination: Place }) {
    this.startCoords.set(data.start);
    this.destinationCoords.set(data.destination);

    this.centerMapCoords.set(
      this.selectingField === 'start' ? data.start : data.destination
    );
  }

  // Convert OTP itinerary response into GeoJSON FeatureCollection for map
  private decodeItineraryGeometry(itinerary: Itinerary): FeatureCollection {
    function isFeature(feature: any): feature is Feature {
      return feature !== null;
    }

    const features: Feature[] = itinerary
      .legs!.filter((leg) => leg.legGeometry?.points)
      .map((leg) => {
        const decoded = decodePolyline(leg.legGeometry?.points!);
        const coords = decoded.coordinates.filter(
          (c): c is [number, number] => c.length === 2
        );

        if (!coords.length) return null;

        return {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: coords,
          },
          properties: {
            mode: leg.mode,
          },
        } as Feature;
      })
      .filter(isFeature);

    return {
      type: 'FeatureCollection',
      features,
    };
  }

  // Reverse geocode selected location from map click
  public getAddressFromCoords({ lat, lon }: SimpleCoords) {
    this.nominatimService.reverseCoords(lat, lon).subscribe({
      next: (result) => {
        const location: Place = {
          place_id: result.place_id || '',
          lat,
          lon,
          displayName: result.displayName,
        };
        const current = this.tripData();
        if (!current) return;

        const updated = {
          ...current,
          [this.selectingField!]: location,
        };

        this.tripData.set(updated);
        this.selectingField === 'start'
          ? this.startCoords.set(location)
          : this.destinationCoords.set(location);

        this.selectingField = null;
      },
      error: (err) => console.error('Error resolving location:', err),
    });
  }

  public handleSelectLocation(field: 'start' | 'destination') {
    this.selectingField = field;
  }

  // Handling search input with debounce
  private setupSearchHandler(
    trigger: Subject<string>,
    resultSignal: ReturnType<typeof signal<Place[]>>,
    loadingSignal: ReturnType<typeof signal<boolean>>
  ) {
    trigger
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => loadingSignal.set(true)),
        switchMap((term) =>
          term ? this.nominatimService.search(term) : of([])
        ),
        tap(() => loadingSignal.set(false))
      )
      .subscribe((results) => resultSignal.set(results));
  }

  public handleStartDrag(coords: SimpleCoords) {
    this.updateCoordsFromDrag(coords, 'start');
  }

  public handleDestinationDrag(coords: SimpleCoords) {
    this.updateCoordsFromDrag(coords, 'destination');
  }

  // Reverse geocode dragged marker position and update trip data
  private updateCoordsFromDrag(
    coords: SimpleCoords,
    field: 'start' | 'destination'
  ) {
    this.nominatimService.reverseCoords(coords.lat, coords.lon).subscribe({
      next: (result) => {
        const current = this.tripData();
        if (!current) return;

        const updated = {
          ...current,
          [field]: {
            place_id: result.place_id || '',
            lat: coords.lat,
            lon: coords.lon,
            displayName: result.displayName,
          },
        };

        this.tripData.set(updated);
        field === 'start'
          ? this.startCoords.set(updated.start)
          : this.destinationCoords.set(updated.destination);
      },
      error: () => console.error(`Reverse geocoding failed for ${field}`),
    });
  }

  // Allows filtering trip itineraries based on a chosen transit mode
  public searchTripByMode(mode: string | null) {
    const data = this.tripData();

    if (!data) return;

    // this.loading = true;
    this.error = null;

    const request = {
      start: data.start,
      destination: data.destination,
      date: DateTime.fromJSDate(data.date),
      time: DateTime.fromJSDate(data.date),
      transportModes: mode ? [mode] : [],
    };

    this.otpService
      .fetchPlanItineraries(request, this.selectedOtpInstance().name)
      .subscribe({
        next: (itineraries) => {
          this.filteredItineraries = itineraries;
          if (itineraries.length) {
            this.tripGeometry.set(this.decodeItineraryGeometry(itineraries[0]));
          } else {
            this.tripGeometry.set(null);
          }
        },
        error: (err) => {
          console.error(err);
          this.error = 'Failed to fetch trip itineraries.';
        },
      });
  }

  public onStartSearch(term: string) {
    this.startSearchTrigger.next(term);
  }

  public onDestinationSearch(term: string) {
    this.destinationSearchTrigger.next(term);
  }

  public onItinerarySelected(itinerary: Itinerary) {
    this.tripGeometry.set(this.decodeItineraryGeometry(itinerary));
  }

  public onOtpInstanceChange(selected: any) {
    this.selectedOtpInstance.set(selected);
  }

  public loadRunningInstances(): void {
    this.instanceService
      .listInstances()
      .pipe(
        tap((response) => {
          const runningInstances =
            response.instances?.filter((inst) => inst.status === 'RUNNING') ||
            [];
          this.otpBuildInstances.set(runningInstances);
        })
      )
      .subscribe();
  }
}
