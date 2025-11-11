import { NgClass } from '@angular/common';
import { Component, computed, input, Signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ISidebarItem } from '../sidebar.model';

@Component({
  selector: 'ui-sidebar-item',
  imports: [
    MatIconModule,
    RouterLink,
    RouterLinkActive,
    TranslateModule,
    NgClass,
  ],
  templateUrl: './ui-sidebar-item.component.html',
  styleUrl: './ui-sidebar-item.component.scss',
})
export class UiSidebarItemComponent {
  public item = input.required<ISidebarItem>();

  public fontSet: Signal<string> = computed(() => {
    const item = this.item();

    return item.icon !== 'system_update_alt' ? 'material-icons-outlined' : '';
  });
}
