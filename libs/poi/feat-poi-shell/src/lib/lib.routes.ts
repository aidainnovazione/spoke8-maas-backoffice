import { Route } from '@angular/router';
import { FeatPoiListComponent } from '@poi/list';
import { FeatPoiMapComponent } from '@poi/map';
import { FeatPoiShellComponent } from './feat-poi-shell/feat-poi-shell.component';

export const featPoiShellRoutes: Route[] = [
  {
    path: '',
    component: FeatPoiShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'list',
      },
      {
        path: 'list',
        component: FeatPoiListComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },

      {
        path: 'map',
        component: FeatPoiMapComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
    ],
  },
];
