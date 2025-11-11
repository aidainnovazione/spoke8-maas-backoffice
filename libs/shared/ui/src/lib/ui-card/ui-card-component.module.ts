import { NgModule } from '@angular/core';
import { UiCardBodyComponent } from './ui-card-body/ui-card-body.component';
import { UiCardFooterComponent } from './ui-card-footer/ui-card-footer.component';
import { UiCardHeaderComponent } from './ui-card-header/ui-card-header.component';
import { UiCardComponent } from './ui-card.component';

@NgModule({
  declarations: [],
  imports: [
    UiCardComponent,
    UiCardHeaderComponent,
    UiCardBodyComponent,
    UiCardFooterComponent,
  ],
  exports: [
    UiCardComponent,
    UiCardHeaderComponent,
    UiCardBodyComponent,
    UiCardFooterComponent,
  ],
})
export class UiCardModule {}
