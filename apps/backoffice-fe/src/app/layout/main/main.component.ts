import { Component, effect, inject, Renderer2, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { AuthService } from '@shared/auth';
import { ConfigurationService, ThemeService } from '@shared/config';
import { UiProfileComponent, UiSidebarComponent } from '@shared/ui';

// import { InfoApiService } from '@shared/services';

@Component({
  imports: [
    RouterModule,
    UiSidebarComponent,
    UiProfileComponent,
    MatMenuModule,
    MatButtonModule,
  ],
  selector: 'app-layout',
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
})
export class MainLayoutComponent {
  private readonly themeService = inject(ThemeService);
  private readonly renderer = inject(Renderer2);
  private readonly authService = inject(AuthService);
  private readonly configService = inject(ConfigurationService);
  // private readonly healthApiService = inject(HealthApiService);

  public logoUrl = this.configService.config.uiSettings?.url;
  public favicon = this.configService.config.uiSettings?.favicon;

  constructor() {
    effect(() => {
      this.renderer.setAttribute(
        document.body,
        'class',
        this.themeService.selectedTheme()
      );
      this.renderer.setAttribute(
        document.body,
        'data-ag-theme-mode',
        this.themeService.selectedTheme()
      );
    });

    const faviconUrl =
      this.configService.config.uiSettings?.favicon ||
      this.configService.config.uiSettings?.url ||
      '';

    this.favicon = faviconUrl;

    // Update favicon safely
    let link = document.getElementById('app-favicon') as HTMLLinkElement | null;

    if (link) {
      // Force reload by removing old link
      const newLink = link.cloneNode(true) as HTMLLinkElement;
      newLink.href = faviconUrl + '?v=' + new Date().getTime();
      link.parentNode?.replaceChild(newLink, link);
      link = newLink;
    } else {
      const newLink = document.createElement('link');
      newLink.id = 'app-favicon';
      newLink.rel = 'icon';
      newLink.type = 'image/svg+xml';
      newLink.href = faviconUrl + '?v=' + new Date().getTime();
      document.head.appendChild(newLink);
    }
  }

  public appVersion = signal({ version: 'v0.0.0' }); // toSignal(this.healthApiService.getHealth());

  public username = this.authService.username;

  public sideBarSections = [
    {
      name: 'sidebar.management',
      children: [
        {
          name: 'otp.manageOTP',
          routerLink: 'otp-manager/',
          icon: 'format_list_bulleted',
          permissions: [],
        },
        {
          name: 'poi.pois',
          routerLink: 'poi/',
          icon: 'location_on',
          permissions: [],
        },
        {
          name: 'report.report',
          routerLink: '/report',
          icon: 'layers',
          permissions: [],
        },
        {
          name: 'trip.map',
          routerLink: 'trip/',
          icon: 'map',
          permissions: [],
        },
      ],
    },
  ];

  public logout() {
    this.authService.logout();
  }
}
