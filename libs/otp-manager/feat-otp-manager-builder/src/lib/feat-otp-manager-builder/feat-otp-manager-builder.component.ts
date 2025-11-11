import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  OtpBuilderService,
  OtpManagerService,
} from '@otp-manager/data-access-otp-manager';
import {
  Build,
  BuildConfig,
  DeleteBuildRequest,
  StartBuildRequest,
  StopBuildRequest,
  TransitFeed,
  UpdateBuildRequest,
} from '@proto';
import { UiTableBuildComponent } from '../ui-table-build/ui-table-build.component';

@Component({
  selector: 'feat-otp-manager-builder',
  imports: [TranslatePipe, UiTableBuildComponent],
  templateUrl: './feat-otp-manager-builder.component.html',
  styleUrl: './feat-otp-manager-builder.component.css',
})
export class FeatOtpManagerBuilderComponent implements OnInit {
  readonly otpManagerService = inject(OtpManagerService);
  readonly otpBuilderService = inject(OtpBuilderService);

  @ViewChild(UiTableBuildComponent) tableBuild?: UiTableBuildComponent;

  public transitFeeds = signal<TransitFeed[]>([]);
  public builds = signal<Build[]>([]);
  public isLoading = signal<boolean>(false);

  ngOnInit(): void {
    this.loadTransitFeeds();
    this.loadBuilds();
  }

  public loadTransitFeeds(): void {
    this.isLoading.set(true);
    this.otpManagerService.listTransitFeeds().subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.transitFeeds.set(response.transitFeeds ?? []);
      },
      error: (error) => {
        console.error('Failed to load transit feeds:', error);
        this.isLoading.set(false);
      },
    });
  }

  public loadBuilds(): void {
    this.isLoading.set(true);
    this.otpBuilderService.listBuilds().subscribe({
      next: (response) => {
        this.builds.set(response.builds ?? []);
        this.isLoading.set(false);
        this.tableBuild?.refreshGrid();
      },
      error: (error) => {
        console.error('Failed to load builds:', error);
        this.isLoading.set(false);
      },
    });
  }

  public createBuild(config: BuildConfig): void {
    this.isLoading.set(true);
    this.otpBuilderService.createBuild(config).subscribe({
      next: () => {
        this.loadBuilds();
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to create build', err);
        this.isLoading.set(false);
      },
    });
  }

  public startBuild(buildId: number): void {
    this.loadBuilds();
    const req: StartBuildRequest = { id: buildId };
    this.otpBuilderService.startBuild(req).subscribe({
      next: () => {
        this.loadBuilds();
      },
      error: (err) => {
        console.error('Failed to start build', err);
      },
    });
    this.loadBuilds();
  }

  public stopBuild(buildId: number): void {
    this.loadBuilds();
    const req: StopBuildRequest = { id: buildId };
    this.otpBuilderService.stopBuild(req).subscribe({
      next: () => {
        this.loadBuilds();
      },
      error: (err) => {
        console.error('Failed to stop build', err);
      },
    });
  }

  public updateBuild(req: UpdateBuildRequest): void {
    this.isLoading.set(true);
    this.otpBuilderService.updateBuild(req).subscribe({
      next: () => {
        this.loadBuilds();
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to update build', err);
        this.isLoading.set(false);
      },
    });
  }

  public deleteBuild(buildId: number): void {
    this.isLoading.set(true);
    const req: DeleteBuildRequest = { id: buildId };
    this.otpBuilderService.deleteBuild(req).subscribe({
      next: () => {
        this.loadBuilds();
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to delete build', err);
        this.isLoading.set(false);
      },
    });
  }
}
