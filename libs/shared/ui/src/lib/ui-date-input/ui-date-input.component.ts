import {
  Component,
  forwardRef,
  inject,
  input,
  model,
  OnInit,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'ui-date-input',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiDateInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => UiDateInputComponent),
      multi: true,
    },
  ],
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
  ],
  templateUrl: './ui-date-input.component.html',
  styleUrls: ['./ui-date-input.component.scss'],
})
export class UiDateInputComponent implements ControlValueAccessor, OnInit {
  // services
  private readonly translate = inject(TranslateService);
  private readonly dateAdapter = inject(DateAdapter);

  // inputs
  placeholder = input<string>('');

  // models
  selectedDate = model<Date | undefined>(undefined);

  // attributes
  dateControl = new FormControl<Date | null>(null);

  // events
  private onChange: (value: Date | null) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnInit(): void {
    const lang = toSignal(this.translate.onLangChange);
    this.dateAdapter.setLocale(lang);

    // Listen to value changes and propagate them
    this.dateControl.valueChanges.subscribe((value) => {
      this.onChange(value);
      this.onTouched();
    });
  }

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

  // Add validation support
  validate() {
    return this.dateControl.invalid ? { invalid: true } : null;
  }
}
