import { NgClass } from '@angular/common';
import { Component, Signal, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { twMerge } from 'tailwind-merge';
import { UiSpinnerComponent } from '../ui-spinner/ui-spinner.component';

@Component({
  selector: 'ui-button',
  imports: [MatIconModule, NgClass, TranslateModule, UiSpinnerComponent],
  templateUrl: './ui-button.component.html',
  styleUrl: './ui-button.component.scss',
})
export class UiButtonComponent {
  // inputs
  public label = input<string>('');
  public icon = input<string>('');
  public btnStyle = input<string>('');
  public isBtnDisabled = input<boolean>(false);
  public isLoading = input<boolean>(false);

  public mergedStyle: Signal<string> = computed(() =>
    twMerge(
      'cursor-pointer disabled:cursor-not-allowed text-primary border-primary border gap-2 font-semibold bg-transparent rounded text-sm px-3 py-1 disabled:bg-inverse-rest disabled:bg-opacity-30',
      this.btnStyle(),
    ),
  );
}
