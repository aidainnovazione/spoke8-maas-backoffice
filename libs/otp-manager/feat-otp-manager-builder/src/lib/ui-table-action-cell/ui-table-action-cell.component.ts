import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'ui-table-action-cell',
  imports: [MatIconModule],
  templateUrl: './ui-table-action-cell.component.html',
  styleUrl: './ui-table-action-cell.component.css',
})
export class UiTableActionCellComponent {
  params!: ICellRendererParams;

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  handleAction(action: 'edit' | 'delete' | 'save' | 'cancel'): void {
    const actionFn = this.params?.colDef?.cellRendererParams?.[action];
    if (typeof actionFn === 'function') {
      action === 'cancel' ? actionFn() : actionFn(this.params.data);
    }
  }

  refresh(): boolean {
    return true;
  }
}
