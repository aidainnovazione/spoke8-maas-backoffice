import { NgClass } from '@angular/common';
import { Component, signal } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'ui-switch-chart-table',
  imports: [NgClass, MatIcon, MatButtonToggleModule],
  templateUrl: './ui-switch-chart-table.component.html',
  styleUrl: './ui-switch-chart-table.component.css',
})
export class UiSwitchChartTableComponent {
  // attributes
  activeElement = signal<string>('chart');

  // methods
  setActiveElement(value: string) {
    this.activeElement.set(value);
  }
}
