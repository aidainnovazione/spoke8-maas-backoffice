import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  InstanceManagerService,
  OtpBuilderService,
} from '@otp-manager/data-access-otp-manager';
import { Build, Instance, InstanceRequest } from '@proto';
import { finalize, tap } from 'rxjs';
import { UiTableIntsancesComponent } from '../ui-table-instances/ui-table-intsances.component';

@Component({
  selector: 'feat-otp-manager-instances',
  imports: [TranslatePipe, UiTableIntsancesComponent],
  templateUrl: './feat-otp-manager-instances.component.html',
  styleUrl: './feat-otp-manager-instances.component.css',
})
export class FeatOtpManagerInstancesComponent implements OnInit {
  readonly otpBuilderService = inject(OtpBuilderService);
  readonly instanceService = inject(InstanceManagerService);

  @ViewChild(UiTableIntsancesComponent)
  tableInstance?: UiTableIntsancesComponent;

  public isLoading = signal<boolean>(false);
  public builds = signal<Build[]>([]);
  public instances = signal<Instance[]>([]);

  ngOnInit(): void {
    this.loadInstances();
    this.loadBuilds();
  }

  public loadInstances(): void {
    this.isLoading.set(true);
    this.instanceService
      .listInstances()
      .pipe(
        tap((response) => {
          this.instances.set(response.instances ?? []);
          this.tableInstance?.refreshGrid();
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  public loadBuilds(): void {
    this.isLoading.set(true);
    this.otpBuilderService
      .listBuilds()
      .pipe(
        tap((response) => this.builds.set(response.builds ?? [])),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  public createInstance(instance: InstanceRequest): void {
    this.isLoading.set(true);
    this.instanceService
      .createInstance(instance)
      .pipe(
        tap(() => this.loadInstances()),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  public deleteInstance(id: number): void {
    this.isLoading.set(true);
    this.instanceService
      .deleteInstance(id)
      .pipe(
        tap(() => this.loadInstances()),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  public startInstance(id: number): void {
    const updated = this.instances().map((inst) =>
      inst.id === id ? { ...inst, status: 'PENDING' } : inst
    );
    this.instances.set(updated);
    this.tableInstance?.refreshGrid();
    this.isLoading.set(true);
    this.instanceService
      .startInstance(id)
      .pipe(
        tap(() => this.loadInstances()),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  public stopInstance(id: number): void {
    this.isLoading.set(true);
    this.instanceService
      .stopInstance(id)
      .pipe(
        tap(() => this.loadInstances()),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe();
  }
}
