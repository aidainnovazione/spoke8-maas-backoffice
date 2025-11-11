import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'split',
})
export class SplitPipe implements PipeTransform {
  transform(value: string, separator: string, index: number): string {
    if (!value) return value;
    const parts = value.split(separator || '');
    if (index >= 0 && index < parts.length) {
      // Return the i-th part of the split name
      return parts[index];
    } else {
      // If the index is out of bounds, return an empty string
      console.error(`Pipe split: Index ${index} out of bounds for ${value}`);
      return '';
    }
  }
}
