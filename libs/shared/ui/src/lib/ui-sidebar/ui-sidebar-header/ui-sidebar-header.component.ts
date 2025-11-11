import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-sidebar-header',
  templateUrl: './ui-sidebar-header.component.html',
  styleUrl: './ui-sidebar-header.component.scss',
})
export class UiSidebarHeaderComponent {
  public logo = input();
}
