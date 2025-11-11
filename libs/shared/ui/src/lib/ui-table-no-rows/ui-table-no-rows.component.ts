import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { INoRowsOverlayAngularComp } from 'ag-grid-angular';
import { INoRowsOverlayParams } from 'ag-grid-community';

@Component({
  imports: [TranslateModule],
  template: `<div class="ag-overlay-loading-center text-primary">
    {{ 'common.noRows' | translate }}
  </div>`,
  styles: [],
})
export class UiTableNoRowsComponent implements INoRowsOverlayAngularComp {
  public params!: INoRowsOverlayParams;

  agInit(params: INoRowsOverlayParams): void {
    this.params = params;
  }
}
