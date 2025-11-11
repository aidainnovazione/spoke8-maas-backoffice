import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'isActive',
})
export class IsActivePipe implements PipeTransform {
  transform(lastConnected: number): boolean {
    if (lastConnected) {
      const now = new Date();
      const _lastConnected = new Date(lastConnected);
      const msBetweenDates = Math.abs(now.getTime() - _lastConnected.getTime());
      const hoursBetweenDates = msBetweenDates / (60 * 60 * 1000);
      return hoursBetweenDates < 24;
    }
    return false;
  }
}
