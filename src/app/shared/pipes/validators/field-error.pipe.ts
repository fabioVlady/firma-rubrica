import { Pipe, PipeTransform } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Pipe({
  name: 'fieldError',
  pure: false
})
export class FieldErrorPipe implements PipeTransform {
  transform(control: AbstractControl | null, customParams?: { [key: string]: any }): string | null {

    if (!control || !control.touched || !control.errors) {
      return null;
    }
    const errorMessages: { [key: string]: string | ((params?: { [key: string]: any }) => string) } = {
      required: '*Este campo es requerido.',
      minlength: '*La longitud mínima es de {requiredLength} caracteres (actual: {actualLength}).',
      maxlength: '*La longitud máxima es de {requiredLength} caracteres (actual: {actualLength}).',
      min: '*El valor mínimo es de {min} (actual: {actual}).',
      max: '*El valor máximo es de {max} (actual: {actual}).',
      pattern: '*Formato no es válido.',
      fechaMenorInvalid: (params) =>
        `*Rango (${params?.['minFecha'] || '1900-01-01'} a ${params?.['maxFecha'] || 'hoy'}).`,
      formatoInvalido: '*Formato Inválido (aaaa-mm-dd).',
      fechaInvalida: '*Fecha Inválida (aaaa-mm-dd).',
      email: '*Correo Inválido.',
      fieldMismatch: '*Campo debe coincidir con: {otherField}.',
      incorrecto: (params) => `*${params?.['mensaje'] || 'El Dato es Incorrecto'}`,
    };
    for (const errorKey in control.errors) {
      const message = errorMessages[errorKey];
      if (message) {
        const errorDetails = control.errors[errorKey];
        return typeof message === 'function' ? message({ ...customParams, ...errorDetails }) : message.replace(/\{(\w+)\}/g, (_, key) => errorDetails[key] || customParams?.[key] || '');
      }
    }
    return null; // Sin errores
  }
}
