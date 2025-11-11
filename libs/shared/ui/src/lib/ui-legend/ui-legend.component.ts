import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { ILegendEntry } from './legend.model';

@Component({
  selector: 'ui-legend',
  imports: [TranslateModule, NgClass, MatIconModule],
  templateUrl: './ui-legend.component.html',
  styleUrl: './ui-legend.component.scss',
})
export class UiLegendComponent {
  public legendEntries = input<ILegendEntry[]>();

  public isLegendVisible = false;
}
