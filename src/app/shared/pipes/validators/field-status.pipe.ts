import { Pipe, PipeTransform } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Pipe({
  name: 'fieldStatus',
  pure: false
})
export class FieldStatusPipe implements PipeTransform {
  transform(control: AbstractControl | null): string {
    if (!control || !control.touched) return '';
    return control.invalid ? 'is-invalid' : 'is-valid';
  }
}
