import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { OtpManagerService } from '@otp-manager/data-access-otp-manager';
import {
  CreateTransitFeedRequest,
  TransitFeed,
  TransitFeedFileRequest,
  UpdateTransitFeedRequest,
} from '@proto';
import { UiTableSourcesListComponent } from '../ui-table-sources-list/ui-table-sources-list.component';

@Component({
  selector: 'feat-otp-manager-sources',
  imports: [TranslatePipe, UiTableSourcesListComponent],
  templateUrl: './feat-otp-manager-sources.component.html',
  styleUrl: './feat-otp-manager-sources.component.css',
})
export class FeatOtpManagerSourcesComponent implements OnInit {
  readonly otpManagerService = inject(OtpManagerService);

  public transitFeeds = signal<TransitFeed[]>([]);
  public isLoading = signal<boolean>(false);

  ngOnInit(): void {
    this.loadTransitFeeds();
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

  public createTransitFeed(feed: TransitFeed): void {
    const req: CreateTransitFeedRequest = {
      transitFeed: {
        feedId: feed.feedId,
        snapshotURL: feed.snapshotURL,
        type: feed.type,
        region: feed.region,
      },
    };

    this.otpManagerService.createTransitFeed(req).subscribe({
      next: () => {
        this.loadTransitFeeds();
      },
      error: (error) => {
        console.error('Failed to create transit feed:', error);
      },
    });
  }

  public updateTransitFeed(feed: TransitFeed): void {
    const req: UpdateTransitFeedRequest = {
      id: feed.id,
      transitFeed: {
        id: feed.id,
        feedId: feed.feedId,
        snapshotURL: feed.snapshotURL,
        type: feed.type,
        region: feed.region,
        createdAt: feed.created_at,
      },
    };

    this.otpManagerService.updateTransitFeed(req).subscribe({
      next: () => {
        this.loadTransitFeeds();
      },
      error: (error) => {
        console.error('Failed to update transit feed:', error);
      },
    });
  }

  public deleteTransitFeed(id: number): void {
    if (!id) {
      console.error('Invalid feed id for deletion');
      return;
    }

    this.otpManagerService.deleteTransitFeed(id).subscribe({
      next: () => {
        this.loadTransitFeeds();
      },
      error: (error) => {
        console.error('Failed to delete transit feed:', error);
      },
    });
  }

  public uploadTransitFeedFile(transitfeed: TransitFeedFileRequest): void {
    if (!transitfeed?.file || !transitfeed?.feed_id) {
      console.error('Invalid upload request: missing file or feedId');
      return;
    }

    this.otpManagerService
      .uploadFile(
        transitfeed.file,
        transitfeed.feed_id,
        transitfeed.type,
        transitfeed.region
      )
      .subscribe({
        next: () => {
          this.loadTransitFeeds();
        },
        error: (error) => {
          console.error('Failed to upload transit feed file:', error);
        },
      });
  }
}
