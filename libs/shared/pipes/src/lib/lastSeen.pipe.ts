import { Pipe, PipeTransform } from '@angular/core';
import { DateTime } from 'luxon';
@Pipe({
  name: 'lastSeen',
})
export class LastSeenPipe implements PipeTransform {
  transform(value: any): any {
    if (typeof value === 'number') {
      const dateTime = DateTime.fromMillis(value);
      const now = DateTime.local(); // Get the current date and time
      const diff = dateTime.diff(now);
      // const formatted = diff.toRelative() // Format as a relative time
      //   .replace(/in\s/, '') // Remove the "in" prefix
      //   .replace(/ago/, 'ago');
      return diff; // moment(value).fromNow().toString();
    }
    return 'N/A';
  }
}
