import { Component, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ICellRendererParams } from 'ag-grid-community';

export interface UiTableActionCellParams {
  delete: (row: any) => void;
}

@Component({
  selector: 'ui-table-action-cell',
  imports: [MatIconModule],
  templateUrl: './ui-table-action-cell.component.html',
  styleUrl: './ui-table-action-cell.component.css',
})
export class UiTableActionCellComponent {
  params!: ICellRendererParams;
  row = signal<any>(null);
  deleteFn = signal<((row: any) => void) | null>(null);

  agInit(params: ICellRendererParams & UiTableActionCellParams): void {
    this.params = params;
    this.row.set(params.data);
    this.deleteFn.set(params.delete);
  }

  onDelete(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    const row = this.row();
    const del = this.deleteFn();
    if (row && del) {
      del(row);
    }
  }

  refresh(): boolean {
    return true;
  }
}
