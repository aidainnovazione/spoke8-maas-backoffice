import { Component, inject, input, output, viewChild } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { InstanceStatus } from '@otp-manager/data-access-otp-manager';
import { Build, Instance, InstanceRequest } from '@proto';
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
  ClientSideRowModelApiModule,
  ClientSideRowModelModule,
  ColDef,
  ColumnAutoSizeModule,
  GridApi,
  GridOptions,
  GridReadyEvent,
  HeaderValueGetterParams,
  ICellRendererParams,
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
import { UiAddInstanceModalComponent } from '../ui-add-instance-modal/ui-add-instance-modal.component';
import { UiStatusModalComponent } from '../ui-status-modal/ui-status-modal.component';
import { UiStatusComponent } from '../ui-status/ui-status.component';
import { UiTableActionCellComponent } from '../ui-table-action-cell/ui-table-action-cell.component';
import { UiTableCommandCellComponent } from '../ui-table-command-cell/ui-table-command-cell.component';

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ClientSideRowModelApiModule,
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
  selector: 'ui-table-instances',
  imports: [
    TranslatePipe,
    AgGridAngular,
    UiSearchbarComponent,
    UiButtonComponent,
    UiStatusModalComponent,
    UiModalComponent,
    UiAddInstanceModalComponent,
  ],
  templateUrl: './ui-table-intsances.component.html',
  styleUrl: './ui-table-intsances.component.css',
})
export class UiTableIntsancesComponent {
  readonly translate = inject(TranslateService);
  readonly themeService = inject(ThemeService);

  // view child
  public deleteModal = viewChild<UiModalComponent>('deleteModal');
  public instanceModal =
    viewChild<UiAddInstanceModalComponent>('instanceModal');
  public invalidModal = viewChild<UiStatusModalComponent>('invalidModal');

  // inputs
  public isLoading = input<boolean>(false);
  public instances = input<any[]>();
  public build = input<Build[]>();

  // outputs
  public newInstance = output<InstanceRequest>();
  public deleteInstance = output<number>();
  public refreshInstances = output<void>();
  public startInstanceClick = output<number>();
  public stopInstanceClick = output<number>();

  // attributes
  public gridApi: GridApi | null = null;
  public theme = agGridTheme;
  public editingRowId: number | null = null;

  public selectedInstanceLogs: string = '';
  public selectedInstanceStatus: string = '';

  public cols: ColDef<any>[] = [
    {
      headerName: 'otp.instances.name',
      field: 'name',
    },
    {
      headerName: 'otp.instances.created',
      field: 'createdAt',
      valueFormatter: (params) => {
        const date = new Date(params.value);
        const pad = (n: number) => String(n).padStart(2, '0');

        const day = pad(date.getDate());
        const month = pad(date.getMonth() + 1);
        const year = date.getFullYear();

        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());

        return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
      },
    },
    {
      headerName: 'otp.instances.status.status',
      field: 'status',
      cellRenderer: UiStatusComponent,
      cellRendererParams: (params: ICellRendererParams) => ({
        status: params.value as InstanceStatus,
        onClick: () => this.onOpenErrorModal(params),
      }),
      cellClass: 'flex items-center justify-center',
    },
    {
      headerName: 'common.commands',
      field: 'commands',
      cellRenderer: UiTableCommandCellComponent,
      sortable: false,
      filter: false,
      editable: false,
      cellRendererParams: {
        showStart: true,
        showStop: true,
        start: (row: any) => this.startInstance(row),
        stop: (row: any) => this.stopInstance(row),
      },
    },
    {
      headerName: 'common.actions',
      field: 'actions',
      cellRenderer: UiTableActionCellComponent,
      sortable: false,
      filter: false,
      editable: false,
      cellRendererParams: {
        delete: (row: any) => this.onDeleteInstance(row),
      },
    },
  ];

  public defaultColDef: ColDef = {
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

  public gridOptions: GridOptions = {
    defaultColDef: this.defaultColDef,
    noRowsOverlayComponent: UiTableNoRowsComponent,
    loadingOverlayComponent: UiTableLoadingComponent,
    enableCellTextSelection: true,
    suppressHorizontalScroll: true,
    suppressDragLeaveHidesColumns: true,
    theme: this.theme,
    pagination: true,
    paginationAutoPageSize: true,
    columnDefs: this.cols,
    getRowId: (params) => params.data.id?.toString(),
  };

  public onGridReady(params: GridReadyEvent<any>) {
    this.gridApi = params.api;
    this.gridApi.refreshHeader();
  }

  public startInstance(instance: Instance) {
    if (!instance?.id) return;
    this.startInstanceClick.emit(instance.id);
  }

  public stopInstance(instance: Instance) {
    if (!instance?.id) return;
    this.stopInstanceClick.emit(instance.id);
  }

  public onDeleteInstance(instance: Instance) {
    this.deleteModal()?.openModal(instance);
  }

  public confirmDelete(instance: Instance) {
    if (!instance) return;
    this.deleteInstance.emit(instance.id!);
    this.deleteModal()?.closeModal();
  }

  public cancelDelete() {
    this.deleteModal()?.closeModal();
  }

  public onOpenErrorModal(params: ICellRendererParams): void {
    const instance = params.data;

    if (instance.status === 'FAILED') {
      this.selectedInstanceLogs = instance.error;
      this.selectedInstanceStatus = instance.status;
      this.invalidModal()?.openModal();
    }
  }

  public openInstanceModal() {
    this.instanceModal()?.openModal();
  }

  public confirmCreateInstance(instance: any) {
    this.newInstance.emit(instance);
    this.instanceModal()?.onClose();
  }

  public closeInstanceModal() {
    this.instanceModal()?.onClose();
  }

  public refreshGrid(): void {
    this.gridApi?.refreshCells({ force: true });
  }
}
