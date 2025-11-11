import { Component } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { SearchByPipe, SearchExactlyByPipe } from '@shared/pipes';
import { BreadcrumbComponent, BreadcrumbItemDirective } from 'xng-breadcrumb';
import { UiSearchbarComponent } from '../ui-searchbar/ui-searchbar.component';

@Component({
  selector: 'ui-breadcrumbs',
  imports: [
    RouterModule,
    BreadcrumbComponent,
    BreadcrumbItemDirective,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    TranslateModule,
    UiSearchbarComponent,
    SearchByPipe,
    SearchExactlyByPipe,
  ],
  templateUrl: './ui-breadcrumbs.component.html',
  styleUrl: './ui-breadcrumbs.component.scss',
})
export class UiBreadcrumbsComponent {
  public searchControl = new FormControl<string>('', { nonNullable: true });

  constructor(private router: Router) {}

  public menuElementClick(currentRoute: string, routeTarget: string) {
    const newRoute: string = this.router.url.replace(currentRoute, routeTarget);

    this.router.navigate([newRoute]);
  }

  public menuClick(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
  }
}
