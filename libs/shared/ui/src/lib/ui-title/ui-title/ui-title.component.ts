import { Component, computed, input, Signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { ITitle } from '../models/ui-title.model';

@Component({
  selector: 'ui-title',
  imports: [MatIconModule, TranslateModule],
  templateUrl: './ui-title.component.html',
  styleUrl: './ui-title.component.scss',
})
export class UiTitleComponent {
  public titleData = input<
    | ITitle
    | { title: string | undefined; subtitle: string | undefined; icon: string }
    | null
    | undefined
  >(null);

  public fontSet: Signal<string> = computed(() => {
    const titleData = this.titleData();

    return titleData?.icon !== 'system_update_alt'
      ? 'material-icons-outlined'
      : '';
  });
}
