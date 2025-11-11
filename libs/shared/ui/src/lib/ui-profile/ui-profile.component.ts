import {
  Component,
  EventEmitter,
  Output,
  Signal,
  computed,
  input,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'ui-profile',
  imports: [MatIconModule, MatMenuModule, MatButtonModule],
  templateUrl: './ui-profile.component.html',
  styleUrl: './ui-profile.component.scss',
})
export class UiProfileComponent {
  public username = input<string>('---');
  @Output() public logout = new EventEmitter<boolean>();

  public nameInitials: Signal<string> = computed(() =>
    this.username()
      .toUpperCase()
      .split(' ')
      .map((word) => word.charAt(0))
      .join('')
  );
}
