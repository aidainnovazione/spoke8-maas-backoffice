import { Pipe, PipeTransform } from '@angular/core';
import { DateTime } from 'luxon';

@Pipe({
  name: 'epochtodate',
})
export class EpochToDate implements PipeTransform {
  transform(value: any): any {
    // convert moment.unix(value / 1000000000).format('YYYY-MM-DD h:mm:ss a');
    // using lib luxon
    const dateTime = DateTime.fromMillis(value / 1000000);
    return dateTime.toFormat('yyyy-MM-dd HH:mm:ss');
  }
}
