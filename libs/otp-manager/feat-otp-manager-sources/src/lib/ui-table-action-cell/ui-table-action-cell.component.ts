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

  // Getter per determinare se questa riga è in modalità editing
  get isEditing(): boolean {
    if (!this.params?.colDef?.cellRendererParams) return false;
    const getEditingRowId =
      this.params.colDef.cellRendererParams.getEditingRowId;
    if (!getEditingRowId) return false;
    const editingRowId = getEditingRowId();
    const currentRowId = this.params.data?.id;
    return editingRowId !== null && editingRowId === currentRowId;
  }

  agInit(params: ICellRendererParams): void {
    this.params = params;
  }

  onEdit() {
    if (this.params.colDef?.cellRendererParams?.edit) {
      this.params.colDef.cellRendererParams.edit(this.params.data);
    }
  }

  onDelete() {
    if (this.params.colDef?.cellRendererParams?.delete) {
      this.params.colDef.cellRendererParams.delete(this.params.data);
    }
  }

  onSave() {
    if (this.params.colDef?.cellRendererParams?.save) {
      this.params.colDef.cellRendererParams.save(this.params.data);
    }
  }

  onCancel() {
    if (this.params.colDef?.cellRendererParams?.cancel) {
      this.params.colDef.cellRendererParams.cancel();
    }
  }

  refresh(): boolean {
    return true; // Cambiato a true per aggiornare quando editingRowId cambia
  }
}
