import { NgClass } from '@angular/common';
import { Component, InputSignal, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-card',
  imports: [MatIconModule, NgClass],
  templateUrl: './ui-card.component.html',
  styleUrl: './ui-card.component.scss',
})
export class UiCardComponent {
  public hoverable: InputSignal<boolean> = input<boolean>(false);
}
