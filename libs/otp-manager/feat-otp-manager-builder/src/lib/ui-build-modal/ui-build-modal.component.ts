import {
  Component,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Build, BuildConfig, TransitFeed } from '@proto';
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
  selector: 'ui-build-modal',
  imports: [
    TranslatePipe,
    UiButtonComponent,
    UiModalComponent,
    AgGridAngular,
    ReactiveFormsModule,
  ],
  templateUrl: './ui-build-modal.component.html',
  styleUrl: './ui-build-modal.component.css',
})
export class UiBuildModalComponent {
  readonly translate = inject(TranslateService);
  readonly fb = inject(FormBuilder);

  // view child
  public modal = viewChild<UiModalComponent>('modal');

  // inputs
  public isLoading = input<boolean>(false);
  public transitFeeds = input<TransitFeed[]>();
  public mode = signal<'create' | 'edit'>('create');
  public build = signal<Build | null>(null);

  // outputs
  readonly cancel = output<void>();
  readonly buildConfig = output<BuildConfig>();
  readonly updateConfig = output<{
    id: number;
    name: string;
    transitFeeds: TransitFeed[];
    status: string;
  }>();

  // attributes
  public gridApi: GridApi | null = null;
  public theme = agGridTheme;
  public rowSelection: RowSelectionOptions | 'single' | 'multiple' = {
    mode: 'multiRow',
  };

  public buildForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
  });

  public cols: ColDef<any>[] = [
    {
      headerName: 'otp.sources.feedId',
      field: 'feedId',
    },
    {
      headerName: 'otp.sources.snapshotUrl',
      field: 'snapshotURL',
    },
    {
      headerName: 'otp.sources.type',
      field: 'type',
    },
    {
      headerName: 'otp.sources.region',
      field: 'region',
    },
    {
      headerName: 'otp.sources.added',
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
    if (this.mode() === 'edit' && this.build()) {
      const build = this.build()!;

      // Set form values
      this.buildForm.patchValue({
        name: build.name,
      });

      if (this.gridApi && build.transitFeeds) {
        const selectedIds = build.transitFeeds.map((f) => f.id?.toString());
        this.gridApi.forEachNode((node) => {
          if (selectedIds.includes(node.data.id?.toString())) {
            node.setSelected(true);
          }
        });
      }
    }

    this.modal()?.openModal();
  }

  onClose() {
    this.buildForm.reset();
    this.gridApi?.deselectAll();
    this.build.set(null);
    this.mode.set('create');
    this.modal()?.closeModal();
  }

  onConfirm() {
    const selectedRows = this.gridApi?.getSelectedRows() ?? [];
    if (!this.buildForm.valid || selectedRows.length === 0) return;

    const name = this.buildForm.value.name;
    if (!name || selectedRows.length === 0) return;

    const transitFeeds: TransitFeed[] = selectedRows.map((r) => ({
      id: r.id!,
      feedId: r.feedId!,
      snapshotURL: r.snapshotURL!,
      type: r.type!,
      region: r.region!,
      createdAt: r.createdAt!,
      updatedAt: r.updatedAt!,
      user: r.user!,
      tenant: r.tenant!,
    }));

    if (this.mode() === 'edit' && this.build()) {
      const build = this.build()!;
      if (!build.id) return;

      this.updateConfig.emit({
        id: build.id,
        name: this.buildForm.value.name!,
        transitFeeds,
        status: build.status!,
      });
    } else {
      this.buildConfig.emit({ name, transitFeeds });
    }

    this.onClose();
  }
}
