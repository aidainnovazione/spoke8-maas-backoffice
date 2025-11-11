import { NgClass } from '@angular/common';
import { Component, contentChildren } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { UiNavTabComponent } from '../ui-nav-tab/ui-nav-tab.component';

@Component({
  selector: 'ui-nav-tabs',
  imports: [NgClass, MatIconModule, RouterModule],
  templateUrl: './ui-nav-tabs.component.html',
  styleUrls: ['./ui-nav-tabs.component.scss'],
})
export class UiNavTabsComponent {
  // attributes
  public tabRoutes = contentChildren(UiNavTabComponent);
}
