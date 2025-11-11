import { Component, input, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButtonComponent, UiModalComponent } from '@shared/ui';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';

@Component({
  selector: 'ui-status-build-modal',
  imports: [
    UiModalComponent,
    UiButtonComponent,
    TranslatePipe,
    MonacoEditorModule,
  ],
  templateUrl: './ui-status-build-modal.component.html',
  styleUrl: './ui-status-build-modal.component.css',
})
export class UiStatusBuildModalComponent {
  // view child
  public modal = viewChild<UiModalComponent>('modal');

  // input
  public logs = input<string>('');
  public status = input<string>('');

  public editorOptions = {
    theme: 'vs',
    language: 'text',
    readOnly: true,
    automaticLayout: true,
  };

  public openModal() {
    this.modal()?.openModal();
  }

  public closeModal() {
    this.modal()?.closeModal();
  }
}
