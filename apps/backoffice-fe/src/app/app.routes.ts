import { Route } from '@angular/router';
import { AuthGuardWithForcedLogin } from '@shared/auth';
import { MainLayoutComponent } from './layout/main/main.component';

export const appRoutes: Route[] = [
  {
    path: '',
    canActivate: [AuthGuardWithForcedLogin],
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'otp-manager',
      },
      {
        path: 'otp-manager',
        data: {
          breadcrumb: {
            skip: true,
          },
        },
        loadChildren: () =>
          import('@otp-manager/shell').then((m) => m.featOtpManagerShellRoutes),
      },
      {
        path: 'trip',
        data: {
          breadcrumb: {
            skip: true,
          },
        },
        loadChildren: () =>
          import('@trip/shell').then((m) => m.featTripShellRoutes),
      },
      {
        path: 'poi',
        data: {
          breadcrumb: {
            skip: true,
          },
        },
        loadChildren: () =>
          import('@poi/shell').then((m) => m.featPoiShellRoutes),
      },
      {
        path: 'report',
        data: {
          breadcrumb: {
            skip: true,
          },
        },
        loadChildren: () =>
          import('@report/shell').then((m) => m.featReportShellRoutes),
      },
    ],
  },
];
