import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function ajustarAlturaTextArea(textarea: HTMLTextAreaElement) {
  textarea.style.height = 'auto'; // Restaura la altura para obtener la altura natural del contenido
  textarea.style.height = textarea.scrollHeight + 'px'; // Ajusta la altura al scrollHeight
}

export function getHighlightedText(fullText: string, textToHighlight: string): string {
  const regex = new RegExp(`(${textToHighlight})`, 'gi');
  return fullText.replace(regex, '<span style="background-color: yellow">$1</span>');
}
