import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnDestroy,
  output,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Poi } from '@proto';
import { agGridTheme, ThemeService } from '@shared/config';
import {
  UiButtonComponent,
  UiModalComponent,
  UiSearchbarComponent,
  UiTableLoadingComponent,
  UiTableNoRowsComponent,
} from '@shared/ui';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ClientSideRowModelModule,
  ColDef,
  ColumnAutoSizeModule,
  GridApi,
  GridOptions,
  GridReadyEvent,
  HeaderValueGetterParams,
  ModuleRegistry,
  NumberEditorModule,
  NumberFilterModule,
  PaginationModule,
  QuickFilterModule,
  RenderApiModule,
  RowApiModule,
  TextEditorModule,
  TextFilterModule,
  TooltipModule,
  ValidationModule,
} from 'ag-grid-community';
import { tap } from 'rxjs';
import { UiAddPoiModalComponent } from '../ui-add-poi-modal/ui-add-poi-modal.component';
import { UiPoiActionCellComponent } from '../ui-poi-action-cell/ui-poi-action-cell.component';

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  PaginationModule,
  TextEditorModule,
  NumberEditorModule,
  ColumnAutoSizeModule,
  RenderApiModule,
  RowApiModule,
  TextFilterModule,
  NumberFilterModule,
  TooltipModule,
  ValidationModule,
  QuickFilterModule,
]);
@Component({
  imports: [
    TranslatePipe,
    AgGridAngular,
    UiSearchbarComponent,
    UiButtonComponent,
    UiModalComponent,
    UiAddPoiModalComponent,
  ],
  selector: 'ui-poi-table',
  templateUrl: './ui-poi-table.component.html',
  styleUrl: './ui-poi-table.component.scss',
})
export class UiPoiTableComponent implements OnDestroy {
  readonly translate = inject(TranslateService);
  readonly themeService = inject(ThemeService);
  private destroyRef = inject(DestroyRef);

  public pois = input<Poi[]>([]);
  public isLoading = input<boolean>(false);
  public uploadFileClick = output<void>();

  public editPoi = output<Poi>();
  public deletePoi = output<Poi>();
  public newPoi = output<Poi>();
  public refreshClick = output<void>();

  public deleteModal = viewChild<UiModalComponent>('deleteModal');
  public addModal = viewChild<UiModalComponent>('addModal');

  public gridApi: GridApi | null = null;
  public theme = agGridTheme;
  public editingRowId: number | null = null;
  public tagCodes = computed(() => {
    const pois = this.pois();
    const tagCodes = new Set(pois.map((poi: any) => poi.tag_code));
    return Array.from(tagCodes);
  });

  cols: ColDef<any>[] = [
    {
      headerName: 'common.name',
      field: 'name',
      editable: (params) => this.editingRowId === params.data.id,
    },
    {
      headerName: 'common.latitude',
      field: 'latitude',
      editable: (params) => this.editingRowId === params.data.id,
      cellEditor: 'agNumberCellEditor',
      cellEditorParams: {
        min: -90,
        max: 90,
        precision: 6,
      },
    },
    {
      headerName: 'common.longitude',
      field: 'longitude',
      editable: (params) => this.editingRowId === params.data.id,
      cellEditor: 'agNumberCellEditor',
      cellEditorParams: {
        min: -180,
        max: 180,
        precision: 6,
      },
    },
    {
      headerName: 'common.actions',
      field: 'actions',
      cellRenderer: UiPoiActionCellComponent,
      cellRendererParams: {
        delete: (row: Poi) => this.onDeletePoi(row),
        edit: (row: Poi) => this.onEditPoi(row),
        save: (row: Poi) => this.onSavePoi(row),
        cancel: () => this.onCancelEdit(),
        getEditingRowId: () => this.editingRowId,
      },
      sortable: false,
      filter: false,
      editable: false,
      suppressHeaderMenuButton: true,
      suppressHeaderFilterButton: true,
      headerClass: 'actions-header-hidden',
      width: 120,
      minWidth: 120,
      maxWidth: 120,
      resizable: false,
      flex: 0,
    },
  ];

  defaultColDef: ColDef = {
    filter: true,
    filterParams: {
      maxNumConditions: 1,
    },
    resizable: false,
    flex: 1,
    sortable: false,
    tooltipValueGetter: (params) => params.value,
    headerValueGetter: (params: HeaderValueGetterParams) =>
      this.translate.instant(params.colDef.headerName || '-'),
  };

  gridOptions: GridOptions = {
    defaultColDef: this.defaultColDef,
    noRowsOverlayComponent: UiTableNoRowsComponent,
    loadingOverlayComponent: UiTableLoadingComponent,
    enableCellTextSelection: true,
    suppressHorizontalScroll: true,
    suppressDragLeaveHidesColumns: true,
    theme: this.theme,
    pagination: true,
    paginationAutoPageSize: false,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
    domLayout: 'normal',
    columnDefs: this.cols,
    getRowId: (params) => params.data.id?.toString(),
  };

  editType: 'fullRow' = 'fullRow';

  onGridReady(params: GridReadyEvent<any>) {
    this.gridApi = params.api;

    if (this.gridApi) {
      this.gridApi.sizeColumnsToFit();
      this.gridApi.refreshCells({ force: true });
    }

    this.translate.onLangChange
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap(() => {
          if (this.gridApi && !this.gridApi.isDestroyed()) {
            this.gridApi.refreshHeader();
            this.gridApi.refreshCells({ force: true });
          }
        })
      )
      .subscribe();
  }

  onUploadFile() {
    this.uploadFileClick.emit();
  }
  onEditPoi(poi: Poi) {
    this.editingRowId = poi.id!;

    if (this.gridApi) {
      this.gridApi.refreshCells({ force: true });
      const rowNode = this.gridApi.getRowNode(poi.id!.toString());
      if (rowNode) {
        this.gridApi.startEditingCell({
          rowIndex: rowNode.rowIndex!,
          colKey: 'name',
        });
      }
    }
  }

  onSavePoi(poi: Poi) {
    if (this.gridApi) {
      this.gridApi.stopEditing(false);

      const rowNode = this.gridApi.getRowNode(poi.id!.toString());
      if (rowNode) {
        const updatedData = rowNode.data;
        this.editPoi.emit(updatedData);
      }
    }

    this.editingRowId = null;

    if (this.gridApi) {
      this.gridApi.refreshCells({ force: true });
    }
  }

  onCancelEdit() {
    this.editingRowId = null;

    if (this.gridApi) {
      this.gridApi.stopEditing(true);
      this.gridApi.refreshCells({ force: true });
    }
  }

  onDeletePoi(poi: Poi) {
    this.deleteModal()?.openModal(poi);
  }

  confirmDelete(poi: Poi) {
    if (poi) {
      this.deletePoi.emit(poi);
      this.deleteModal()?.closeModal();
    }
  }

  cancelDelete() {
    this.deleteModal()?.closeModal();
  }

  ngOnDestroy() {
    this.gridApi = null;
  }

  public openAddModal() {
    this.addModal()?.openModal();
  }

  public cancelAdd() {
    this.addModal()?.closeModal();
  }

  public saveNewPoi(poi: Poi) {
    this.newPoi.emit(poi);
  }
}
