import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ISidebarSection } from './sidebar.model';
import { UiSidebarFooterComponent } from './ui-sidebar-footer/ui-sidebar-footer.component';
import { UiSidebarHeaderComponent } from './ui-sidebar-header/ui-sidebar-header.component';
import { UiSidebarItemComponent } from './ui-sidebar-item/ui-sidebar-item.component';

@Component({
  selector: 'ui-sidebar',
  imports: [
    NgClass,
    UiSidebarHeaderComponent,
    UiSidebarFooterComponent,
    UiSidebarItemComponent,
    TranslateModule,
  ],
  templateUrl: './ui-sidebar.component.html',
  styleUrl: './ui-sidebar.component.scss',
})
export class UiSidebarComponent {
  public sections = input<ISidebarSection[]>([]);
  public logo = input();
}
