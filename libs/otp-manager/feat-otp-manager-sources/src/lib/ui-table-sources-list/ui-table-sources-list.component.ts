import {
  Component,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SourceValidity } from '@otp-manager/data-access-otp-manager';
import { TransitFeed, TransitFeedFileRequest } from '@proto';
import { agGridTheme, ThemeService } from '@shared/config';
import {
  UiButtonComponent,
  UiModalComponent,
  UiSearchbarComponent,
  UiTableLoadingComponent,
  UiTableNoRowsComponent,
  UiUploadFormComponent,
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
import { UiFormModalComponent } from '../ui-form-modal/ui-form.modal.component';
import { UiStatusSourcesModalComponent } from '../ui-status-sources-modal/ui-status-sources-modal.component';
import { UiStatusComponent } from '../ui-status/ui-status.component';
import { UiTableActionCellComponent } from '../ui-table-action-cell/ui-table-action-cell.component';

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
  selector: 'ui-table-sources-list',
  imports: [
    TranslatePipe,
    AgGridAngular,
    UiSearchbarComponent,
    UiButtonComponent,
    UiModalComponent,
    ReactiveFormsModule,
    UiFormModalComponent,
    UiStatusSourcesModalComponent,
    UiUploadFormComponent,
  ],
  templateUrl: './ui-table-sources-list.component.html',
  styleUrl: './ui-table-sources-list.component.css',
})
export class UiTableSourcesListComponent {
  readonly translate = inject(TranslateService);
  readonly themeService = inject(ThemeService);
  private fb = inject(FormBuilder);

  private cachedFeedsWithValidity: (TransitFeed & {
    valid: 'VALID' | 'INVALID';
  })[] = [];

  // view child
  public deleteModal = viewChild<UiModalComponent>('deleteModal');
  public addModal = viewChild<UiFormModalComponent>('addModal');
  public invalidModal =
    viewChild<UiStatusSourcesModalComponent>('invalidModal');
  public uploadModal = viewChild.required<UiModalComponent>('uploadModal');

  // inputs
  public isLoading = input<boolean>(false);
  public transitFeeds = input<TransitFeed[]>();

  // outputs
  public newTransitFeed = output<TransitFeed>();
  public editTransitFeed = output<TransitFeed>();
  public deleteTransitFeed = output<TransitFeed>();
  public newTransitFeedFile = output<TransitFeedFileRequest>();
  public refreshClick = output<void>();

  // attributes
  public gridApi: GridApi | null = null;
  public theme = agGridTheme;
  public editingRowId: number | null = null;

  public uploadForm: FormGroup = this.fb.group({
    feed_id: ['', Validators.required],
    type: ['', Validators.required],
    region: ['', Validators.required],
  });

  public cols: ColDef<any>[] = [
    {
      headerName: 'otp.sources.feedId',
      field: 'feedId',
      editable: (params) => this.editingRowId === params.data.id,
    },
    {
      headerName: 'otp.sources.snapshotUrl',
      field: 'snapshotURL',
      editable: (params) => this.editingRowId === params.data.id,
      resizable: true,
    },
    {
      headerName: 'otp.sources.type',
      field: 'type',
      editable: (params) => this.editingRowId === params.data.id,
    },
    {
      headerName: 'otp.sources.region',
      field: 'region',
    },
    {
      headerName: 'otp.sources.created',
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
      headerName: 'otp.sources.updated',
      field: 'updatedAt',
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
      headerName: 'otp.sources.valid',
      field: 'valid',
      cellRenderer: UiStatusComponent,
      cellRendererParams: (params: ICellRendererParams) => ({
        status: params.value as SourceValidity,
        onClick: () => this.onClickValidityCell(params),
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
        delete: (row: any) => this.onDeleteTransitFeed(row),
        edit: (row: any) => this.onEditTransitFeed(row),
        save: (row: any) => this.onSaveEditTransitFeed(row),
        cancel: () => this.onCancelEdit(),
        getEditingRowId: () => this.editingRowId,
      },
    },
  ];

  public editType: 'fullRow' = 'fullRow';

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

  constructor() {
    effect(() => {
      const feeds = this.transitFeeds();
      if (feeds) {
        this.cachedFeedsWithValidity = feeds.map((feed) => ({
          ...feed,
          valid: 'VALID',
        }));
      }
    });
  }

  public onGridReady(params: GridReadyEvent<any>) {
    this.gridApi = params.api;
    this.gridApi.refreshHeader();
  }

  public onUploadFile(): void {
    this.uploadModal().openModal();
  }

  public onUploadCancel(): void {
    this.uploadModal().closeModal();
  }

  public onFileUploaded(file: File): void {
    if (this.uploadForm.invalid) {
      this.uploadForm.markAllAsTouched();
      return;
    }

    this.uploadModal().closeModal();

    const payload = {
      ...this.uploadForm.value,
      file,
    };

    this.uploadForm.reset();
    this.newTransitFeedFile.emit(payload);
  }

  public onEditTransitFeed(transitFeed: TransitFeed) {
    this.editingRowId = transitFeed.id!;

    if (this.gridApi) {
      this.gridApi.refreshCells({ force: true });
      const rowNode = this.gridApi.getRowNode(transitFeed.id!.toString());
      if (rowNode) {
        this.gridApi.startEditingCell({
          rowIndex: rowNode.rowIndex!,
          colKey: 'feedId',
        });
      }
    }
  }

  public onSaveEditTransitFeed(transitFeed: TransitFeed) {
    if (this.gridApi) {
      this.gridApi.stopEditing(false);

      const rowNode = this.gridApi.getRowNode(transitFeed.id!.toString());
      if (rowNode) {
        const updatedData = rowNode.data;
        this.editTransitFeed.emit(updatedData);
      }
    }

    this.editingRowId = null;

    if (this.gridApi) {
      this.gridApi.refreshCells({ force: true });
    }
  }

  public onCancelEdit() {
    this.editingRowId = null;

    if (this.gridApi) {
      this.gridApi.stopEditing(true);
      this.gridApi.refreshCells({ force: true });
    }
  }

  public onDeleteTransitFeed(transitFeed: any) {
    this.deleteModal()?.openModal(transitFeed);
  }

  public confirmDelete(transitFeed: any) {
    if (transitFeed) {
      this.deleteTransitFeed.emit(transitFeed);
      this.deleteModal()?.closeModal();
    }
  }

  public cancelDelete() {
    this.deleteModal()?.closeModal();
  }

  public openAddTransitFeedModal() {
    this.addModal()?.openModal();
  }

  public cancelAdd() {
    this.addModal()?.closeModal();
  }

  public saveNewTransitFeed(feed: any) {
    this.newTransitFeed.emit(feed);
    this.addModal()?.closeModal();
  }

  get feedsWithValidity(): (TransitFeed & { valid: 'VALID' | 'INVALID' })[] {
    return this.cachedFeedsWithValidity;
  }

  public onClickValidityCell(params: ICellRendererParams): void {
    const feed = params.data as TransitFeed & { valid: 'VALID' | 'INVALID' };

    if (feed.valid === 'INVALID') {
      this.invalidModal()?.openModal();
    }
  }
}
