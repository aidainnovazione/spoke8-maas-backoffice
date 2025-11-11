import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Instance, Status } from '@proto';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'ui-table-command-cell',
  imports: [MatIconModule],
  templateUrl: './ui-table-command-cell.component.html',
  styleUrl: './ui-table-command-cell.component.css',
})
export class UiTableCommandCellComponent {
  params!: ICellRendererParams;

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  get isRunning(): boolean {
    const status = (this.params.data as Instance)?.status;
    return status === Status.RUNNING || status === Status.PENDING;
  }

  handleAction(action: 'start' | 'stop'): void {
    const actionFn = this.params?.colDef?.cellRendererParams?.[action];
    if (typeof actionFn === 'function') {
      actionFn(this.params.data);
    }
  }

  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    return true;
  }
}
