import { Injectable, signal } from '@angular/core';

export enum ThemeType {
  Light = 'light',
  Dark = 'dark',
}

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  public themes = [
    {
      id: ThemeType.Light,
      name: ThemeType.Light,
    },
    {
      id: ThemeType.Dark,
      name: ThemeType.Dark,
    },
  ];

  public selectedTheme = signal(this.themes[0].id);

  constructor() {
    // get theme config from local storage or use default
    const theme = this.loadTheme();
    // apply the theme to the app
    this.selectTheme(theme);
  }

  private loadTheme(): string {
    return localStorage.getItem('theme') ?? this.themes[0].id;
  }

  public selectTheme(theme: string) {
    // set the theme
    const selectedTheme =
      this.themes.find((t) => t.id === theme)?.id ?? ThemeType.Light;
    this.selectedTheme.set(selectedTheme);
    // update local storage
    localStorage.setItem('theme', theme);
  }

  public getVarColor(cssVar: string, opacity = 1): string {
    const app = document.querySelector('#app-root');
    if (app) {
      const value = getComputedStyle(app).getPropertyValue(cssVar);
      if (value) {
        return `rgba(${value.trim()},${opacity})`;
      }
    }
    return '';
  }

  public getClassColor(cssClass: string, opacity = 1): string {
    const elem = document.querySelector(cssClass);
    if (elem) {
      return this.getColorFromElement(elem, opacity);
    }
    console.error('No element found for class: ' + cssClass);
    return '';
  }

  private getColorFromElement(element: Element, opacity: number): string {
    const style = getComputedStyle(element);
    const color = style.color;
    const rgba = color.substring(color.indexOf('(') + 1, color.indexOf(')'));
    const rgb = rgba.split(',').slice(0, -1);
    return `rgba(${rgb}, ${opacity})`;
  }
}
