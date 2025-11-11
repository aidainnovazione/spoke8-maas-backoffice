import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { Status } from '@proto';

@Component({
  selector: 'ui-status',
  imports: [MatIconModule, TranslatePipe],
  templateUrl: './ui-status.component.html',
  styleUrl: './ui-status.component.css',
})
export class UiStatusComponent {
  public status?: Status;
  public onClick?: () => void;

  agInit(params: any): void {
    this.status = params.value;
    this.onClick = params.onClick;
  }

  refresh(): boolean {
    return false;
  }
}
