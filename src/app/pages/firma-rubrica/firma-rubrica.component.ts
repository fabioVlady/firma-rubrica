import { Component } from '@angular/core';
import { base64Data } from 'src/app/contents/firmas/firma-token/archivo';
import { ArchivoRequest } from 'src/app/contents/firmas/firma-token/firma-token-interface';

@Component({
  selector: 'app-firma-rubrica',
  templateUrl: './firma-rubrica.component.html',
  styleUrls: ['./firma-rubrica.component.scss']
})
export class FirmaRubricaComponent {
  selectedFileFirmar: any;
  selectedFileFirmarActualizado: any;
  showPDFFirmar = false;
  async openPDFModalFirmar() {
    this.selectedFileFirmarActualizado = null;
    // this.selectedFileFirmar = base64Data;
    console.log('--------------------------------->', this.selectedFileFirmar);
    if (this.selectedFileFirmar) {
      this.showPDFFirmar = true;
    } else {
      alert('NO HAY DOC')
    }
  }
  obternerPdfActualizado(pdfActualizado: ArchivoRequest) {
    console.log(pdfActualizado);
    this.selectedFileFirmarActualizado = pdfActualizado;
  }
  async closePDFModalFirmar() {
    this.showPDFFirmar = false;
    this.selectedFileFirmarActualizado = null;
    this.selectedFileFirmar = null;
    console.log('Modal cerrado');
  }
  async abrirConfirmacionCancelarFirma() {
    this.showPDFFirmar = false;
    // if (this.selectedFileFirmarActualizado) {
    //   this.subscription = this.modalConfirmService.disparar$.subscribe(
    //     async (valor) => {
    //       console.log('Valor actualizado:', valor);
    //       if (valor) {
    //         await this.closePDFModalFirmar();
    //         this.modalConfirmService.dispararModal = false;

    //       } else {
    //         console.log('operacion cancelada');
    //       }
    //       this.subscription?.unsubscribe();
    //     }
    //   );
    //   this.modalConfirmService.isVisible = true;
    //   this.modalConfirmService.message = 'No guardó la firma ¿Está seguro de salir?';
    //   this.modalConfirmService.title = 'CANCELAR FIRMA '+this.selectedSolicitud.numeroSolicitudGestion;
    // } else {
    //   this.closePDFModalFirmar();
    // }
  }
  descargarPDF(base64Data: string) {
    // Extraer el contenido Base64 (eliminando el prefijo data:application/pdf;base64)
    const base64WithoutPrefix = base64Data.split(',')[1];

    // Convertir Base64 a Blob
    const byteCharacters = atob(base64WithoutPrefix);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    // Crear enlace de descarga
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'documento_firmado.pdf'; // Nombre del archivo
    document.body.appendChild(a);
    a.click();

    // Limpiar
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
  onFileSelectedFirmar(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    // Limpiar selección previa
    this.selectedFileFirmar = null;

    if (!file) {
      console.log('No se seleccionó ningún archivo');
      return;
    }

    // Validar que sea PDF (tipo MIME o extensión)
    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!isPDF) {
      console.warn('Solo se permiten archivos PDF');
      input.value = ''; // Esta línea limpia el input file
      // Opcional: Mostrar feedback al usuario
      alert('Por favor seleccione solo archivos PDF');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.selectedFileFirmar = {
        preview: reader.result as string,
        tipoArchivo: file.type,
        nombre: file.name,
        peso: file.size,
        tipoDocumento: 1
      };
      console.log('PDF válido seleccionado:', this.selectedFileFirmar.nombre);
    };

    reader.readAsDataURL(file);
  }
  async abrirConfirmacionGuardarFirma() {

    if (this.selectedFileFirmarActualizado) {
      console.log('Guardando firma...');
      console.log(this.selectedFileFirmarActualizado);
      this.descargarPDF(this.selectedFileFirmarActualizado.preview);
      this.closePDFModalFirmar();
      // this.subscription = this.modalConfirmService.disparar$.subscribe(
      //   async (valor) => {
      //     console.log('Valor actualizado:', valor);
      //     if (valor) {
      //       await this.actualizarFormQA();
      //       this.modalConfirmService.dispararModal = false;

      //     } else {
      //       console.log('operacion cancelada');
      //     }
      //     this.subscription?.unsubscribe();
      //   }
      // );
      // this.modalConfirmService.isVisible = true;
      // this.modalConfirmService.message = '¿Está seguro de realizar esta operación?';
      // this.modalConfirmService.title = 'GUARDAR FIRMA ' + this.selectedSolicitud.numeroSolicitud;
    } else {
      console.log('No hay firma para guardar');
      // this.closePDFModalFirmar();
    }
  }
}
