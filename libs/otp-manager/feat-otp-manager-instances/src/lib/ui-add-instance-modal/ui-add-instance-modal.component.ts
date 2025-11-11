import { Component, inject, input, output, viewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Build, TransitFeed } from '@proto';
import { agGridTheme } from '@shared/config';
import {
  UiButtonComponent,
  UiModalComponent,
  UiTableLoadingComponent,
  UiTableNoRowsComponent,
} from '@shared/ui';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ColDef,
  GridApi,
  GridOptions,
  GridReadyEvent,
  HeaderValueGetterParams,
  RowSelectionOptions,
} from 'ag-grid-community';

@Component({
  selector: 'ui-add-instance-modal',
  imports: [
    UiModalComponent,
    TranslatePipe,
    UiButtonComponent,
    AgGridAngular,
    ReactiveFormsModule,
  ],
  templateUrl: './ui-add-instance-modal.component.html',
  styleUrl: './ui-add-instance-modal.component.css',
})
export class UiAddInstanceModalComponent {
  readonly translate = inject(TranslateService);
  readonly fb = inject(FormBuilder);

  // view child
  public modal = viewChild<UiModalComponent>('modal');

  // inputs
  public isLoading = input<boolean>(false);
  public build = input<Build[]>();

  // outputs
  readonly cancel = output<void>();
  readonly instanceConfig = output<{
    name: FormGroup;
    build: Build;
  }>();

  // attributes
  public gridApi: GridApi | null = null;
  public theme = agGridTheme;
  public rowSelection: RowSelectionOptions | 'single' | 'multiple' = {
    mode: 'singleRow',
  };

  public instanceForm: FormGroup = this.fb.group({
    instanceName: ['', Validators.required],
  });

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
    enableCellTextSelection: false,
    suppressHorizontalScroll: true,
    suppressDragLeaveHidesColumns: true,
    theme: this.theme,
    pagination: true,
    paginationAutoPageSize: true,
    columnDefs: this.cols,
    rowSelection: this.rowSelection,
    getRowId: (params) => params.data.id?.toString(),
  };

  public onGridReady(params: GridReadyEvent<any>) {
    this.gridApi = params.api;
    this.gridApi.refreshHeader();
  }

  public openModal() {
    this.modal()?.openModal();
  }

  onClose() {
    this.instanceForm.reset();
    this.gridApi?.deselectAll();
    this.modal()?.closeModal();
  }

  onConfirm() {
    const selectedRows = this.gridApi?.getSelectedRows();
    if (!this.instanceForm.valid) return;

    if (!selectedRows || selectedRows.length === 0) return;

    const selectedRow = selectedRows[0];
    const instanceConfig = {
      name: this.instanceForm.value.instanceName,
      build: selectedRow as Build,
    };

    this.instanceConfig.emit(instanceConfig);
    this.onClose();
  }
}
