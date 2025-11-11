import { Component, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormControl,
  FormsModule,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { provideNativeDatetimeAdapter } from '@ng-matero/extensions/core';
import {
  MtxCalendarView,
  MtxDatetimepickerMode,
  MtxDatetimepickerModule,
  MtxDatetimepickerType,
} from '@ng-matero/extensions/datetimepicker';
import {
  LangChangeEvent,
  TranslatePipe,
  TranslateService,
} from '@ngx-translate/core';
import { tap } from 'rxjs';

@Component({
  selector: 'ui-date-time-input',
  templateUrl: './ui-date-time-input.component.html',
  styleUrls: ['./ui-date-time-input.component.scss'],
  standalone: true,
  providers: [
    provideNativeDatetimeAdapter(),
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: UiDateTimeInputComponent,
      multi: true,
    },
    {
      provide: MAT_DATE_LOCALE,
      useValue: 'no',
    },
  ],
  imports: [
    TranslatePipe,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    MtxDatetimepickerModule,
    FormsModule,
  ],
})
export class UiDateTimeInputComponent implements ControlValueAccessor {
  // services
  private readonly translate = inject(TranslateService);
  private readonly dateAdapter = inject(DateAdapter);

  // inputs
  disabled = input<boolean>(false);
  placeholder = input<string>('');

  // form control
  dateControl = new FormControl<Date | null>(null);

  // date picker attributes
  type: MtxDatetimepickerType = 'datetime';
  mode: MtxDatetimepickerMode = 'auto';
  startView: MtxCalendarView = 'month';
  multiYearSelector = false;
  touchUi = false;
  twelvehour = false;
  timeInterval = 1;
  timeInput = true;
  timeInputAutoFocus = true;
  customHeader!: any;
  actionButtons = false;
  showWeekNumbers = false;

  // date picker events
  private onChange: (value: Date | null) => void = () => {};
  public onTouched: () => void = () => {};

  constructor() {
    this.dateAdapter.setLocale(this.translate.currentLang);

    this.translate.onLangChange
      .pipe(
        takeUntilDestroyed(),
        tap((lang: LangChangeEvent) => {
          this.dateAdapter.setLocale(lang.lang);
        })
      )
      .subscribe();
  }

  onDateChange($event: any): void {
    const value = $event?.value ?? null;
    this.dateControl.setValue(value, { emitEvent: false }); // avoid loops
    this.onChange(value);
  }

  // ControlValueAccessor methods
  writeValue(value: Date | null): void {
    this.dateControl.setValue(value, { emitEvent: false });
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.dateControl.disable();
    } else {
      this.dateControl.enable();
    }
  }
}
