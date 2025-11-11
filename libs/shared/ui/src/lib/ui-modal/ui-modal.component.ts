import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  output,
  Renderer2,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'ui-modal',
  imports: [TranslateModule, MatIconModule],
  templateUrl: './ui-modal.component.html',
  styleUrls: ['./ui-modal.component.scss'],
})
export class UiModalComponent implements OnDestroy, AfterViewInit {
  // inputs
  data = signal<any>(null);

  // outputs
  modalClose = output<void>();

  public isOpen = false;
  private backdropElement: HTMLElement;

  constructor(private renderer: Renderer2, private el: ElementRef) {
    this.backdropElement = this.renderer.createElement('div');
    this.renderer.addClass(this.backdropElement, 'backdrop');
    this.renderer.listen(this.backdropElement, 'click', (e: any) => {
      if (e.target === this.backdropElement) {
        this.closeModal();
      }
    });
  }

  ngAfterViewInit() {
    this.renderer.appendChild(document.body, this.backdropElement);
    this.renderer.appendChild(this.backdropElement, this.el.nativeElement);
    this.updateVisibility();
  }

  ngOnDestroy() {
    this.renderer.removeChild(document.body, this.backdropElement);
  }

  openModal(data: any = null) {
    if (data) {
      this.data.set(data);
    }
    this.isOpen = true;
    this.updateVisibility();
  }

  closeModal() {
    this.cleanVars();
    this.updateVisibility();
    this.modalClose.emit();
  }

  private cleanVars() {
    this.isOpen = false;
    this.data.set(null);
  }

  private updateVisibility() {
    if (this.isOpen) {
      this.renderer.removeClass(this.backdropElement, 'hidden');
    } else {
      this.renderer.addClass(this.backdropElement, 'hidden');
    }
  }
}
