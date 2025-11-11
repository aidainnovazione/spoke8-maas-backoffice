import { Component, forwardRef, inject, input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  LangChangeEvent,
  TranslatePipe,
  TranslateService,
} from '@ngx-translate/core';
import { tap } from 'rxjs';

@Component({
  selector: 'ui-date-range-input',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiDateRangeInputComponent),
      multi: true,
    },
  ],
  imports: [
    TranslatePipe,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
  ],
  templateUrl: './ui-date-range-input.component.html',
  styleUrls: ['./ui-date-range-input.component.scss'],
})
export class UiDateRangeInputComponent implements ControlValueAccessor, OnInit {
  // services
  private readonly translate = inject(TranslateService);
  private readonly dateAdapter = inject(DateAdapter);

  // inputs
  placeholder = input<string>('');

  // attributes
  dateGroup!: FormGroup;

  // events
  private onChange: (values: { start: Date | null; end: Date | null }) => void =
    () => {};
  private onTouched: () => void = () => {};

  constructor(private fb: FormBuilder) {
    this.dateGroup = this.fb.group({
      start: new FormControl<Date | null>(null),
      end: new FormControl<Date | null>(null),
    });

    this.translate.onLangChange
      .pipe(
        takeUntilDestroyed(),
        tap((event: LangChangeEvent) => {
          this.dateAdapter.setLocale(event.lang);
        }),
      )
      .subscribe();
  }

  ngOnInit(): void {
    this.dateAdapter.setLocale(this.translate.getDefaultLang());

    // Sync changes from dateControl to parent form
    this.dateGroup.valueChanges.subscribe(
      (dates: { start: Date | null; end: Date | null }) => {
        this.onChange(dates);
        this.onTouched();
      },
    );
  }

  onDateRangeChange($event: any): void {
    this.onChange($event.value);
    this.onTouched();
  }

  writeValue(values: { start: Date | null; end: Date | null } | null): void {
    if (values) {
      // Convert string dates to Date objects if needed
      const start =
        typeof values.start === 'string'
          ? new Date(values.start)
          : values.start;
      const end =
        typeof values.end === 'string' ? new Date(values.end) : values.end;

      this.dateGroup.setValue(
        {
          start: start,
          end: end,
        },
        { emitEvent: false },
      );
    } else {
      this.dateGroup.reset({}, { emitEvent: false });
    }
  }

  registerOnChange(
    fn: (values: { start: Date | null; end: Date | null }) => void,
  ): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.dateGroup.disable();
    } else {
      this.dateGroup.enable();
    }
  }
}
