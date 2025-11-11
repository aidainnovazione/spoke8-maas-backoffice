import {
  Component,
  effect,
  inject,
  input,
  OnInit,
  output,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButtonComponent, UiDateTimeInputComponent } from '@shared/ui';
import { Place } from '@trip/data-access';

@Component({
  selector: 'ui-trip-form',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    UiButtonComponent,
    UiDateTimeInputComponent,
    NgSelectModule,
  ],
  templateUrl: './ui-trip-form.component.html',
  styleUrl: './ui-trip-form.component.scss',
})
export class UiTripFormComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly fb = inject(FormBuilder);

  public tripData = input<{
    start: Place;
    destination: Place;
    date: Date;
  } | null>();
  public selectLocation = output<'start' | 'destination'>();

  public tripForm!: FormGroup;
  public selectingStartOnMap = false;

  // form controls
  public startControl = this.fb.control<Place | null>(null, {
    validators: Validators.required,
  });
  public destinationControl = this.fb.control<Place | null>(null, {
    validators: Validators.required,
  });
  public tripDateControl = this.fb.control(new Date(), [Validators.required]);

  // output signal for parent
  public tripSubmitted = output<{
    start: Place;
    destination: Place;
    date: Date;
  }>();

  // search signals input and output
  public startOptions = input<Place[]>([]);
  public destinationOptions = input<Place[]>([]);

  public startSearch = output<string>();
  public destinationSearch = output<string>();

  public isLoadingStart = input(false);
  public isLoadingDestination = input(false);

  ngOnInit() {
    // Initialize the form with controls
    this.tripForm = this.fb.group({
      start: this.startControl,
      destination: this.destinationControl,
      date: this.tripDateControl,
    });
  }

  constructor() {
    // Reactively update form fields when trip data input changes
    effect(() => {
      const data = this.tripData();
      if (!data) return;

      if (this.startControl.value !== data.start) {
        this.startControl.setValue(data.start);
      }
      if (this.destinationControl.value !== data.destination) {
        this.destinationControl.setValue(data.destination);
      }
      if (this.tripDateControl.value !== data.date) {
        this.tripDateControl.setValue(data.date);
      }
    });
  }

  // Emit tripForm data
  public searchTrip(): void {
    if (this.tripForm.invalid) return;

    setTimeout(() => {
      this.tripSubmitted.emit({
        start: this.tripForm.value.start,
        destination: this.tripForm.value.destination,
        date: this.tripForm.value.date,
      });
    }, 500);
  }

  // When click select on map for start or destination
  public chooseLocation(type: 'start' | 'destination') {
    const translated = this.translate.instant('trip.selectOnMap');

    if (type === 'start') {
      this.startControl.setValue(translated);
    } else if (type === 'destination') {
      this.destinationControl.setValue(translated);
    }
    this.selectLocation.emit(type);
  }
}
