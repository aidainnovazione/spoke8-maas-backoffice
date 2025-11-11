import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Itinerary } from '@proto';
import { UiButtonComponent, UiSpinnerComponent } from '@shared/ui';

@Component({
  selector: 'ui-trip-itinerary',
  imports: [
    DatePipe,
    DecimalPipe,
    TranslateModule,
    UiButtonComponent,
    UiSpinnerComponent,
  ],
  templateUrl: './ui-trip-itinerary.component.html',
  styleUrl: './ui-trip-itinerary.component.scss',
})
export class UiTripItineraryComponent {
  private modePriority: string[] = [
    'rail',
    'subway',
    'funicular',
    'tram',
    'bus',
    'bicycle',
    'car',
    'walk',
  ];

  // Inputs & Outputs
  public itineraries = input<Itinerary[]>([]);
  public filteredItineraries = input<Itinerary[]>([]);
  public itinerarySelected = output<Itinerary>();
  public isLoading = input<boolean>(false);

  // State
  public activeMode = signal<string | null>(null);
  public selectedItinerary = signal<Itinerary | null>(null);
  public modeSelected = output<string | null>();

  // Computed: unique transit modes from all itineraries
  public transitModes = computed(() => {
    const modes = this.itineraries().flatMap((it) =>
      it.legs?.map((leg) => leg.mode?.toLowerCase())
    );
    return [...new Set(modes)];
  });

  // Computed: map each mode to display data
  public transitModeData = computed(() =>
    this.transitModes().map((mode) => ({
      mode,
      ...this.modeToIcon(mode!),
    }))
  );

  // Mode selector
  public setActiveMode(mode: string) {
    const normalized = mode.toUpperCase();
    const newMode = this.activeMode() === normalized ? null : normalized;
    this.activeMode.set(newMode);
    this.selectedItinerary.set(null);
    this.modeSelected.emit(newMode);
  }

  // Select an itinerary, toggling if already selected
  public selectItinerary(itinerary: Itinerary) {
    if (this.selectedItinerary() === itinerary) {
      this.selectedItinerary.set(null);
      return;
    }
    this.selectedItinerary.set(itinerary);
    this.itinerarySelected.emit(itinerary);
  }

  // Optional callback to confirm selection
  public confirmSelection() {
    const selected = this.selectedItinerary();
    if (selected) {
      console.log('Confirmed itinerary:', selected);
    }
  }

  // Map mode to icon and label
  public modeToIcon(mode: string): { icon: string; label: string } {
    const normalized = mode.trim().toLowerCase(); // add trim() just in case of whitespace
    switch (normalized) {
      case 'bus':
        return { icon: 'directions_bus', label: 'trip.mode.bus' };
      case 'tram':
        return { icon: 'tram', label: 'trip.mode.tram' };
      case 'subway':
        return { icon: 'subway', label: 'trip.mode.subway' };
      case 'rail':
        return { icon: 'train', label: 'trip.mode.train' };
      case 'funicular':
        return { icon: 'funicular', label: 'trip.mode.funicular' };
      case 'walk':
      case 'walking':
        return { icon: 'directions_walk', label: 'trip.mode.walk' };
      case 'bicycle':
        return { icon: 'directions_bike', label: 'trip.mode.bike' };
      case 'car':
      case 'drive':
        return { icon: 'directions_car', label: 'trip.mode.car' };
      default:
        return { icon: 'help_outline', label: mode };
    }
  }

  // Determines the primary transit mode for a given itinerary based on a priority order
  public getPrimaryMode(itinerary: Itinerary): string {
    const modesInTrip = itinerary.legs?.map((leg) => leg.mode?.toLowerCase());
    const uniqueModes = Array.from(new Set(modesInTrip));

    for (const preferred of this.modePriority) {
      if (uniqueModes.includes(preferred)) {
        return preferred;
      }
    }

    return uniqueModes[0] || 'unknown';
  }
}
