import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'contains',
})
export class ContainsPipe implements PipeTransform {
  transform<T>(
    array: T[] | null | undefined,
    element: T,
    key?: keyof T
  ): boolean {
    if (!Array.isArray(array)) {
      return false; // If the array is null, undefined, or not an array, return false
    }

    if (key === undefined) {
      // For primitive types
      return array.includes(element);
    } else {
      // For objects, compare based on the given key
      return array.some((item) => item[key] === element[key]);
    }
  }
}
