import { Component, inject, output, viewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Poi } from '@proto';
import { UiButtonComponent, UiModalComponent } from '@shared/ui';

@Component({
  selector: 'ui-add-poi-modal',
  imports: [
    UiModalComponent,
    UiButtonComponent,
    TranslatePipe,
    ReactiveFormsModule,
  ],
  templateUrl: './ui-add-poi-modal.component.html',
  styleUrl: './ui-add-poi-modal.component.scss',
})
export class UiAddPoiModalComponent {
  readonly fb = inject(FormBuilder);

  public modal = viewChild<UiModalComponent>('modal');

  public poiForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    latitude: ['', Validators.required],
    longitude: ['', Validators.required],
  });

  public newPoi = output<Poi>();

  public openModal() {
    this.poiForm.reset();
    this.modal()?.openModal();
  }

  public closeAddModal() {
    this.modal()?.closeModal();
  }

  public addPoi() {
    if (this.poiForm.valid) {
      this.newPoi.emit(this.poiForm.value);
      this.closeAddModal();
    }
  }
}
