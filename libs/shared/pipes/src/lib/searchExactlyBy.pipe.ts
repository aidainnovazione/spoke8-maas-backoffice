import { Pipe, PipeTransform } from '@angular/core';
import { hasSomeString } from '@shared/utils';

@Pipe({
  name: 'searchExactlyBy',
})
export class SearchExactlyByPipe implements PipeTransform {
  transform(
    array: any[],
    toSearch: string | string[],
    ...property: string[]
  ): any {
    if (
      !array ||
      !toSearch ||
      toSearch == '' ||
      (Array.isArray(toSearch) && toSearch.length == 0) ||
      (Array.isArray(property) && property.length == 0)
    ) {
      return array;
    }
    return array.filter((element) => {
      const searchElement = property
        .filter((prop) => element && element[prop])
        .map((prop) => element[prop]);
      return hasSomeString(searchElement, toSearch, true);
    });
  }
}
