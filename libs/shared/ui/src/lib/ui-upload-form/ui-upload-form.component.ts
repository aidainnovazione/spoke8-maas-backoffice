import { Component, output, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButtonComponent } from '../ui-button/ui-button.component';
import { UiFileUploadComponent } from '../ui-file-upload/ui-file-upload.component';
import { UiModalComponent } from '../ui-modal/ui-modal.component';

@Component({
  selector: 'ui-upload-form',
  imports: [UiButtonComponent, UiFileUploadComponent, TranslatePipe],
  templateUrl: './ui-upload-form.component.html',
  styleUrl: './ui-upload-form.component.css',
})
export class UiUploadFormComponent {
  // output
  cancelClick = output();
  saveClick = output<any>();

  // ui-modal viewchild
  uploadDialog = viewChild(UiModalComponent);

  // attributes
  selectedFile: File | null = null;
}
