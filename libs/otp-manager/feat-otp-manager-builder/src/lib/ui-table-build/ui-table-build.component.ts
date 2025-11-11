import { Component, inject, input, output, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Build, BuildConfig, TransitFeed, UpdateBuildRequest } from '@proto';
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
  CellStyleModule,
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
  RowSelectionModule,
  TextEditorModule,
  TextFilterModule,
  TooltipModule,
  ValidationModule,
} from 'ag-grid-community';
import { UiBuildModalComponent } from '../ui-build-modal/ui-build-modal.component';
import { UiStatusBuildModalComponent } from '../ui-status-build-modal/ui-status-build-modal.component';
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
  RowSelectionModule,
  CellStyleModule,
]);

@Component({
  selector: 'ui-table-build',
  imports: [
    TranslatePipe,
    AgGridAngular,
    UiSearchbarComponent,
    UiButtonComponent,
    ReactiveFormsModule,
    UiBuildModalComponent,
    UiStatusBuildModalComponent,
    UiModalComponent,
  ],
  templateUrl: './ui-table-build.component.html',
  styleUrl: './ui-table-build.component.css',
})
export class UiTableBuildComponent {
  readonly translate = inject(TranslateService);
  readonly themeService = inject(ThemeService);
  readonly fb = inject(FormBuilder);

  // view child
  public deleteModal = viewChild<UiModalComponent>('deleteModal');
  public buildModal = viewChild<UiBuildModalComponent>('buildModal');
  public logsModal = viewChild<UiStatusBuildModalComponent>('logsModal');

  // inputs
  public isLoading = input<boolean>(false);
  public builds = input<Build[]>();
  public transitFeeds = input<TransitFeed[]>();

  // outputs
  public createBuild = output<BuildConfig>();
  public editBuild = output<UpdateBuildRequest>();
  public deleteBuild = output<Build>();
  public refreshClick = output<void>();
  public startBuildClick = output<number>();
  public stopBuildClick = output<number>();

  // attributes
  public gridApi: GridApi | null = null;
  public theme = agGridTheme;
  public editingRowId: number | null = null;

  public selectedBuildLogs: string = '';
  public selectedBuildStatus: string = '';

  public cols: ColDef<any>[] = [
    {
      headerName: 'otp.build.name',
      field: 'name',
    },
    {
      headerName: 'otp.build.startDate',
      field: 'startDate',
      valueFormatter: (params) => {
        if (!params.value) return '';
        const date = new Date(params.value);
        if (isNaN(date.getTime()) || date.getFullYear() <= 1971) {
          return '';
        }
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
      headerName: 'otp.build.endDate',
      field: 'endDate',
      valueFormatter: (params) => {
        if (!params.value) return '';
        const date = new Date(params.value);
        if (isNaN(date.getTime()) || date.getFullYear() <= 1971) {
          return '';
        }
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
      headerName: 'otp.build.transitFeeds',
      field: 'transitFeeds',
      valueGetter: (params) =>
        Array.isArray(params.data.transitFeeds)
          ? params.data.transitFeeds
              .map((feed: TransitFeed) => feed.feedId)
              .join(', ')
          : '',
    },
    {
      headerName: 'otp.build.status',
      field: 'status',
      cellRenderer: UiStatusComponent,
      cellRendererParams: (params: ICellRendererParams) => ({
        status: params.value,
        onClick: () => this.onOpenLogsModal(params),
      }),
      cellClass: 'flex items-center justify-center',
    },
    {
      headerName: 'common.actions',
      field: 'actions',
      cellRenderer: UiTableActionCellComponent,
      sortable: false,
      filter: false,
      editable: false,
      cellRendererParams: {
        delete: (row: any) => this.onDeleteBuild(row),
        edit: (row: any) => this.onEditBuild(row),
        save: (row: any) => this.onSaveEditBuild(row),
        cancel: () => this.onCancelEdit(),
        getEditingRowId: () => this.editingRowId,
      },
    },
    {
      headerName: 'common.commands',
      field: 'commands',
      cellRenderer: UiTableCommandCellComponent,
      sortable: false,
      filter: false,
      editable: false,
      cellRendererParams: {
        start: (row: any) => this.startBuild(row),
        stop: (row: any) => this.stopBuild(row),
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

  public openBuildModal() {
    this.buildModal()?.openModal();
  }

  public closeBuildModal() {
    this.buildModal()?.mode.set('create');
    this.buildModal()?.build.set(null);
    this.buildModal()?.onClose();
  }

  public confirmCreateBuild(buildConfig: BuildConfig) {
    if (buildConfig) {
      this.createBuild.emit(buildConfig);
      this.buildModal()?.mode.set('create');
      this.buildModal()?.build.set(null);
      this.buildModal()?.onClose();
    }
  }

  public confirmUpdateBuild(build: {
    id: number;
    name: string;
    transitFeeds: TransitFeed[];
    status: string;
  }) {
    if (!build.id) return;

    const updateRequest: UpdateBuildRequest = {
      id: build.id,
      build: {
        id: build.id,
        name: build.name,
        transitFeeds: build.transitFeeds,
        status: build.status,
      },
    };

    this.editBuild.emit(updateRequest);
    this.buildModal()?.mode.set('create');
    this.buildModal()?.build.set(null);
    this.buildModal()?.onClose();
  }

  public onEditBuild(build: Build) {
    this.editingRowId = build.id!;
    this.buildModal()?.mode.set('edit');
    this.buildModal()?.build.set(build);
    this.openBuildModal();
  }

  public onSaveEditBuild(build: Build) {
    if (this.gridApi) {
      this.gridApi.stopEditing(false);

      const rowNode = this.gridApi.getRowNode(build.id!.toString());
      if (rowNode) {
        const updated = rowNode.data as Build;

        const edit: UpdateBuildRequest = {
          build: {
            id: updated.id,
            name: updated.name,
            transitFeeds: updated.transitFeeds as any,
          },
        };

        this.editBuild.emit(edit);
      }
    }

    this.editingRowId = null;
    this.gridApi?.refreshCells({ force: true });
  }

  public onCancelEdit() {
    this.editingRowId = null;
    this.buildModal()?.mode.set('create');
    this.buildModal()?.build.set(null);

    if (this.gridApi) {
      this.gridApi.stopEditing(true);
      this.gridApi.refreshCells({ force: true });
    }
  }

  public onOpenLogsModal(params: ICellRendererParams): void {
    const build = params.data as Build;

    if (build.status === 'FAILED' && build.logs) {
      this.selectedBuildLogs = build.logs;
      this.selectedBuildStatus = build.status;
      this.logsModal()?.openModal();
    } else if (build.status === 'COMPLETED' && build.logs) {
      this.selectedBuildLogs = build.logs;
      this.selectedBuildStatus = build.status;
      this.logsModal()?.openModal();
    }
  }

  public onDeleteBuild(build: Build) {
    this.deleteModal()?.openModal(build);
  }

  public confirmDelete(build: Build) {
    if (build) {
      this.deleteBuild.emit(build);
      this.deleteModal()?.closeModal();
    }
  }

  public cancelDelete() {
    this.deleteModal()?.closeModal();
  }

  public startBuild(row: Build) {
    if (row?.id) {
      this.startBuildClick.emit(row.id);
    }
  }

  public stopBuild(row: Build) {
    if (row?.id) {
      this.stopBuildClick.emit(row.id);
    }
  }

  public refreshGrid(): void {
    this.gridApi?.refreshCells({ force: true });
  }
}
