import { Pipe, PipeTransform } from '@angular/core';
import { hasSomeString } from '@shared/utils';

/**
 * Search a string or an array of string in an array
 */
@Pipe({
  name: 'searchBy',
})
export class SearchByPipe implements PipeTransform {
  transform(
    array: any,
    toSearch: string | string[],
    ...property: string[]
  ): any {
    if (
      !array ||
      !toSearch ||
      toSearch == '' ||
      (Array.isArray(toSearch) && toSearch.length == 0)
    ) {
      return array;
    }
    // search in object fields
    if (Array.isArray(property) && property.length > 0) {
      return array.filter((element: any) => {
        const searchElement = property
          .filter((prop) => element && element[prop])
          .map((prop) => element[prop]);
        return hasSomeString(searchElement, toSearch, false);
      });
    }

    // search in array of strings
    return array.filter((element: any) => {
      return hasSomeString([element], toSearch, false);
    });
  }
}
