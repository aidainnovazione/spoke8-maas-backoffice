import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ITitle, UiTitleComponent } from '@shared/ui';

@Component({
  selector: 'feat-trip-shell',
  imports: [RouterOutlet, TranslatePipe, UiTitleComponent],
  templateUrl: './feat-trip-shell.component.html',
  styleUrl: './feat-trip-shell.component.scss',
})
export class FeatTripShellComponent {
  public title: ITitle = {
    title: 'Trip',
    subtitle: 'Trip',
    icon: 'map',
  };
}
