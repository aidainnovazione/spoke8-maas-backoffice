import { Route } from '@angular/router';
import { FeatOtpManagerBuilderComponent } from '@otp-manager/builder';
import { FeatOtpManagerInstancesComponent } from '@otp-manager/instances';
import { FeatOtpManagerSourcesComponent } from '@otp-manager/sources';
import { FeatOtpManagerShellComponent } from './feat-otp-manager-shell/feat-otp-manager-shell.component';

export const featOtpManagerShellRoutes: Route[] = [
  {
    path: '',
    component: FeatOtpManagerShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'sources',
      },
      {
        path: 'sources',
        component: FeatOtpManagerSourcesComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
      {
        path: 'build',
        component: FeatOtpManagerBuilderComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
      {
        path: 'instances',
        component: FeatOtpManagerInstancesComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
    ],
  },
];
