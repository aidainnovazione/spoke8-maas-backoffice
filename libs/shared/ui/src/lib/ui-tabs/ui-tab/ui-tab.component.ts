import { Component, input, model } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'ui-tab',
  imports: [MatIconModule, TranslateModule],
  templateUrl: './ui-tab.component.html',
  styleUrls: ['./ui-tab.component.scss'],
})
export class UiTabComponent {
  public active = model(false);
  public label = input('');
  public icon = input('');
  public disabled = input(false);
}
