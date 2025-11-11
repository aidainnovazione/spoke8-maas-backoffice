import { Component, inject, output, viewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { TransitFeed } from '@proto';
import { UiButtonComponent, UiModalComponent } from '@shared/ui';

@Component({
  selector: 'ui-form-modal',
  imports: [
    UiModalComponent,
    UiButtonComponent,
    TranslatePipe,
    ReactiveFormsModule,
  ],
  templateUrl: './ui-form.modal.component.html',
  styleUrl: './ui-form.modal.component.css',
})
export class UiFormModalComponent {
  readonly fb = inject(FormBuilder);

  // view child
  public modal = viewChild<UiModalComponent>('modal');

  public transitFeedForm: FormGroup = this.fb.group({
    feedId: ['', Validators.required],
    snapshotURL: ['', Validators.required],
    type: ['', Validators.required],
    region: ['', Validators.required],
  });

  public cancel = output<any>();
  public newTransitFeed = output<TransitFeed>();

  public openModal() {
    this.transitFeedForm.reset();
    this.modal()?.openModal();
  }

  public closeModal() {
    this.modal()?.closeModal();
  }

  public submit() {
    if (this.transitFeedForm.valid) {
      this.newTransitFeed.emit(this.transitFeedForm.value);
      this.closeModal();
    }
  }
}
