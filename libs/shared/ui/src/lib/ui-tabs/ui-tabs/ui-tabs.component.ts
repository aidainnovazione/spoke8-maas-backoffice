import { NgClass } from '@angular/common';
import { AfterContentInit, Component, contentChildren } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { UiTabComponent } from '../ui-tab/ui-tab.component';

@Component({
  selector: 'ui-tabs',
  imports: [NgClass, MatIconModule, TranslateModule, RouterModule],
  templateUrl: './ui-tabs.component.html',
  styleUrls: ['./ui-tabs.component.scss'],
})
export class UiTabsComponent implements AfterContentInit {
  // attributes
  public tabs = contentChildren(UiTabComponent);

  ngAfterContentInit(): void {
    const activeTabs = this.tabs().filter((tab) => tab.active);

    if (activeTabs.length > 1) {
      console.error('multiple active tabs');
      this.selectTab(activeTabs[0]);
    }
  }

  public selectTab(tab: UiTabComponent): void {
    this.tabs().forEach((t) => t.active.set(false));
    tab.active.set(true);
  }
}
