import { Component, input } from '@angular/core';
import { UiCardModule } from '../ui-card/ui-card-component.module';
import { UiSpinnerComponent } from '../ui-spinner/ui-spinner.component';

@Component({
  selector: 'ui-kpi-card',
  imports: [UiCardModule, UiSpinnerComponent],
  templateUrl: './ui-kpi-card.component.html',
  styleUrl: './ui-kpi-card.component.css',
})
export class UiKpiCardComponent {
  // inputs
  value = input<number | string | undefined>('');
  label = input<string>('');
  unit = input<string>('');
  isLoading = input<boolean>(false);
}
