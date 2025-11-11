import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, model, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'ui-accordion',
  imports: [NgTemplateOutlet, MatIcon],
  templateUrl: './ui-accordion.component.html',
  styleUrl: './ui-accordion.component.scss',
})
export class UiAccordionComponent {
  // inputs
  hideExpanderIcon = input<boolean>(false);
  open = model<boolean>(false);

  // output
  openChange = output<boolean>();

  // content child
  headerTemplate = contentChild<any>('header');
  contentTemplate = contentChild<any>('content');

  // method
  toggleAccordion() {
    this.open.update((value: boolean) => !value);

    this.openChange.emit(this.open());
  }
}
