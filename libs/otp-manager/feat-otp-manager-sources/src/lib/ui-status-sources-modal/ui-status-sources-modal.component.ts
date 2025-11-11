import { Component, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButtonComponent, UiModalComponent } from '@shared/ui';

@Component({
  selector: 'ui-status-sources-modal',
  imports: [UiModalComponent, UiButtonComponent, TranslatePipe],
  templateUrl: './ui-status-sources-modal.component.html',
  styleUrl: './ui-status-sources-modal.component.css',
})
export class UiStatusSourcesModalComponent {
  // view child
  public modal = viewChild<UiModalComponent>('modal');

  public openModal() {
    this.modal()?.openModal();
  }

  public closeModal() {
    this.modal()?.closeModal();
  }
}
