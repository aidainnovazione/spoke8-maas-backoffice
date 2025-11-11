import { Route } from '@angular/router';
import { FeatReportDetailComponent } from '@report/feat-report-detail';
import { FeatReportShellComponent } from './feat-report-shell/feat-report-shell.component';

export const featReportShellRoutes: Route[] = [
  {
    path: '',
    component: FeatReportShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'detail',
      },
      {
        path: 'detail',
        component: FeatReportDetailComponent,
        data: {
          breadcrumb: {
            skip: true,
          },
        },
      },
    ],
  },
];
