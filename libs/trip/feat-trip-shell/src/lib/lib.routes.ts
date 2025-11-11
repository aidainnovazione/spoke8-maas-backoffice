import { Route } from '@angular/router';
import { FeatTripFinderComponent } from '@trip/finder';
import { FeatTripShellComponent } from '@trip/shell';

export const featTripShellRoutes: Route[] = [
  {
    path: '',
    component: FeatTripShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'finder',
      },
      {
        path: 'finder',
        component: FeatTripFinderComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
    ],
  },
];
