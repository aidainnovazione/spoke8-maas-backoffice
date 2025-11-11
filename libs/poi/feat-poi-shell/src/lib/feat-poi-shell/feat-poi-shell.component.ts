import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import {
  ITitle,
  UiNavTabComponent,
  UiNavTabsComponent,
  UiTitleComponent,
} from '@shared/ui';

@Component({
  selector: 'feat-poi-shell',
  imports: [
    RouterOutlet,
    TranslatePipe,
    UiTitleComponent,
    UiNavTabsComponent,
    UiNavTabComponent,
  ],
  templateUrl: './feat-poi-shell.component.html',
  styleUrl: './feat-poi-shell.component.scss',
})
export class FeatPoiShellComponent {
  public title: ITitle = {
    title: 'POI',
    subtitle: 'poi.pois',
    icon: 'location_on',
  };
}
