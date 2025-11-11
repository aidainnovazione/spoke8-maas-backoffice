import { Component, inject, Signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '@shared/config';

@Component({
  selector: 'ui-sidebar-footer',
  imports: [MatIconModule, MatMenuModule, MatButtonModule, TranslateModule],
  templateUrl: './ui-sidebar-footer.component.html',
  styleUrl: './ui-sidebar-footer.component.scss',
})
export class UiSidebarFooterComponent {
  private readonly themeSvc = inject(ThemeService);
  private readonly translate = inject(TranslateService);

  public themes = this.themeSvc.themes;
  public selectedTheme: Signal<string> =
    this.themeSvc.selectedTheme.asReadonly();

  public languages = this.translate.getLangs();

  constructor() {
    // load languages
    this.translate.addLangs(['it', 'en']);
    this.languages = this.translate.getLangs();
    // load language from local storage
    const lang = localStorage.getItem('language');
    this.changeLanguage(lang || 'it');
  }

  changeLanguage(language: string) {
    this.updateLanguage(language);
    // set language in local storage
    localStorage.setItem('language', language);
  }

  changeTheme(theme: string) {
    this.themeSvc.selectTheme(theme);
  }

  updateLanguage(language: string) {
    this.translate.setDefaultLang(language);
    this.translate.use(language);
  }
}
