import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-nav-tab',
  imports: [MatIconModule],
  template: '',
  styleUrls: ['./ui-nav-tab.component.scss'],
})
export class UiNavTabComponent {
  // inputs
  public label = input('');
  public icon = input('');
  public disabled = input(false);
  public link = input<string | null>(null);
}
