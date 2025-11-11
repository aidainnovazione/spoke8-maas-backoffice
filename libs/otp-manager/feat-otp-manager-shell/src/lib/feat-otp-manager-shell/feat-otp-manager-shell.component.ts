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
  selector: 'feat-otp-manager-shell',
  imports: [
    RouterOutlet,
    UiTitleComponent,
    UiNavTabsComponent,
    UiNavTabComponent,
    TranslatePipe,
  ],
  templateUrl: './feat-otp-manager-shell.component.html',
  styleUrl: './feat-otp-manager-shell.component.css',
})
export class FeatOtpManagerShellComponent {
  public title: ITitle = {
    title: 'otp.manageOTP',
    subtitle: 'otp.subtitle',
    icon: 'apartment',
  };
}
