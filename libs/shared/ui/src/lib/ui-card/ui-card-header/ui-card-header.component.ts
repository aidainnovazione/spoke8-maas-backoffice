import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-card-header',
  imports: [MatIconModule],
  templateUrl: './ui-card-header.component.html',
  styleUrl: './ui-card-header.component.scss',
})
export class UiCardHeaderComponent {
  public title = input<string>();
  public icon = input<string>();
  public isMorevert = input<boolean>();
}
