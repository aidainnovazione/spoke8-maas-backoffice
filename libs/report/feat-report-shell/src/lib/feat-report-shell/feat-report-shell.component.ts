import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ITitle, UiTitleComponent } from '@shared/ui';

@Component({
  selector: 'feat-report-shell',
  imports: [RouterOutlet, UiTitleComponent],
  templateUrl: './feat-report-shell.component.html',
  styleUrl: './feat-report-shell.component.css',
})
export class FeatReportShellComponent {
  public title: ITitle = {
    title: 'report.report',
    subtitle: 'report.report',
    icon: 'layers',
  };
}
