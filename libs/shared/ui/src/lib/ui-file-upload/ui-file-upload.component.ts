import {
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButtonComponent } from '../ui-button/ui-button.component';

@Component({
  selector: 'ui-file-upload',
  imports: [MatIcon, TranslatePipe, FormsModule, UiButtonComponent],
  templateUrl: './ui-file-upload.component.html',
  styleUrl: './ui-file-upload.component.css',
})
export class UiFileUploadComponent {
  // inputs
  acceptedFormats = input<string[]>([]);

  // outputs
  chosenFile = output<any>();

  // attributes
  @ViewChild('fileSelector') fileSelector!: ElementRef<HTMLInputElement>;
  public selectedFile = signal<File | null>(null);

  // methods
  public onFileSelected(event: any) {
    // set the chosen file
    this.setSelectedFile(event?.target);
  }

  public clearFile(event: any): void {
    // prevent click on upper elements
    event.stopPropagation();

    // null the chosen file
    this.fileSelector.nativeElement.value = '';
    this.selectedFile.set(null);

    // emit null file
    this.chosenFile.emit(null);
  }

  private setSelectedFile(
    element: HTMLInputElement | DataTransfer | null,
  ): void {
    // set the chosen file
    if (!element) return;
    const files = 'files' in element ? element.files : null;
    const file = files?.[0];
    if (file) {
      this.selectedFile.set(file);
      this.chosenFile.emit(this.selectedFile());
    }
  }

  @HostListener('drop', ['$event'])
  public onDrop(event: DragEvent): void {
    // prevent click on upper elements
    event.preventDefault();

    // set the chosen file
    this.setSelectedFile(event?.dataTransfer);
  }

  @HostListener('dragover', ['$event'])
  public onDragOver(event: DragEvent): void {
    // prevent click on upper elements
    event.preventDefault();
  }
}
