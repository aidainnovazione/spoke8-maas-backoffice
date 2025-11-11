import { Component, HostBinding, Input } from '@angular/core';

@Component({
  selector: 'ui-logo',
  imports: [],
  templateUrl: './ui-logo.component.html',
  styleUrl: './ui-logo.component.scss',
})
export class UiLogoComponent {
  @HostBinding('style.-webkit-mask-image')
  private _path!: string;

  @Input()
  public set path(filePath: string) {
    this._path = `url("${filePath}")`;
  }
}
