import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FirmaTokenService } from './firma-token.service';
import { FirmaBody, Rubrica, TitularData } from './firma-token-interface';
import { isUserSOWindows } from 'src/app/shared/utils/navigator-utils';
import { htmlFirmaToPng } from 'src/app/shared/utils/image-utils';
import { insertImagenEnPDF } from 'src/app/shared/utils/pdf-utils';

@Component({
  selector: 'app-firma-token',
  templateUrl: './firma-token.component.html',
  styleUrls: ['./firma-token.component.scss']
})
export class FirmaTokenComponent implements OnInit, AfterViewInit {
  @ViewChild('inputNombre') inputNombre!: ElementRef;
  constructor(private servFirmaToken: FirmaTokenService) { }
  ngAfterViewInit(): void {
    setTimeout(() => {
      //this.myEmbedArchSubir.nativeElement.src = obtenerBlob(this._Doc64);
    }, 20);
  }
  validpass: string = '';
  passCorrect: boolean = true;
  ngOnInit(): void {
    this.inicio();
    this.tokens = document.getElementById('tokens');
    this.pass = document.getElementById('pass');
    this.certs = document.getElementById('certs');
    this.listarTokens();
  }
  inicio() {
    if (this.docSinFirmar !== undefined) {
      if (this.docSinFirmar.search('application/pdf') >= 0) {
        let arraydoc = this.docSinFirmar.split('base64,');
        this._Doc64 = arraydoc[1];
      } else {
        this._Doc64 = this.docSinFirmar;
      }
    }
  }
  refresh() {
    this.restartTitular();
    this.listarTokens();
    this.pass.value = null;
    this.inicio();
    //this.myEmbedArchSubir.nativeElement.src = obtenerBlob(this._Doc64);
  }
  tokens: any;
  pass: any;
  certs: any;
  @Input() docSinFirmar: any = undefined;
  @Input() rubricaData?: Rubrica;
  @Output() docFirmado = new EventEmitter<any>();
  @Output() objTitular = new EventEmitter<object>();
  @ViewChild('archSubir') myEmbedArchSubir!: ElementRef;

  _Doc64: any = undefined;
  _Doc64Firmado: any = '';
  _idArchivo: any = '';
  _objetoTitular: any;
  obj: any;
  titular: TitularData | undefined;
  restartTitular() {
    this.titular = undefined;
    this.validpass = '';
    this.passCorrect = true;
  }

  async firmarPdfToken() {
    console.log('titular', this.titular);
    if (this.titular) {
      if (this._Doc64 === undefined) {
        // Swal.fire({
        //   icon: 'question',
        //   title: 'Error',
        //   text: 'Archivo no encontrado!',
        //   timer: 2000,
        //   confirmButtonColor: '#016191',
        // });
        alert('Archivo no encontrado')
        return;
      }
      const logo = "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";
      //const logo = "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";
      if (this._Doc64.length > 0) {
        let cuerpo: FirmaBody = {
          slot: this.tokens.value,
          pin: this.pass.value,
          alias: this.titular?.alias,
          pdf: this._Doc64,
          // rubrica: {
          //   x: this.rubricaData.x,
          //   y: this.rubricaData.y,
          //   ancho: 200,
          //   alto: 40,
          //   pagina: this.rubricaData.pagina,
          //   tamanioFuente: 6,
          //   imagenEscala: 0.4,
          //   imageBase64: logo,
          //   margenTextos: 10							
          //  }  
        };
        if (isUserSOWindows()) {
          cuerpo.rubrica = {
            x: this.rubricaData!.x,
            y: this.rubricaData!.y,
            ancho: 200,
            alto: 40,
            pagina: this.rubricaData!.pagina,
            tamanioFuente: 6,
            imagenEscala: 0.5,
            imageBase64: logo,
            margenTextos: 10
          }
        }
        let result: any = await this.servFirmaToken.firmarPDFToken(cuerpo);
        if (result?.finalizado === true) {
          // Swal.fire({
          //   title: 'Documento Firmado Correctamente',
          //   icon: 'success',
          //   confirmButtonColor: '#016191',
          //   confirmButtonText: "Aceptar",
          // });
          alert('Documento firmado correctamente')
          if (!isUserSOWindows()) {
            const imgBase64 = await htmlFirmaToPng(this.titular?.titular.CN, this.titular?.titular.T);
            const pdfData = await insertImagenEnPDF(result.datos.pdf_firmado, imgBase64!, this.rubricaData!.x, this.rubricaData!.y, 200, 40, this.rubricaData!.pagina);
            this.titular.pdf = pdfData.split(",")[1];
          } else {
            this.titular.pdf = result.datos.pdf_firmado;
          }
          if (!this.titular.titular.UID) {
            this.titular.titular.UID = '';
          }
          this.docFirmado.emit(this.titular);
        } else {
          // Swal.fire({
          //   title: result.mensaje,
          //   icon: 'warning',
          //   confirmButtonColor: '#016191',
          //   confirmButtonText: "Aceptar"
          // });
          alert(result.mensaje);
        }
      } else {
        // Swal.fire({
        //   icon: 'error',
        //   title: 'Error',
        //   text: 'Archivo no encontrado!',
        //   timer: 2000,
        //   confirmButtonColor: '#016191',
        // });
        alert('Archivo no encontrado')
      }
    } else {
      // Swal.fire({
      //   title: 'Certificado No Definido',
      //   icon: 'warning',
      //   confirmButtonColor: '#016191',
      //   confirmButtonText: "Aceptar",
      // });
      alert('Certificado no definido')
    }
  }
  async obtToken() {
    console.log('entro');
    console.log('aaaaaaaaaa', this.pass.value);
  }
  async obtenerDatosToken() {
    if (this.pass?.value !== '') {
      this.validpass = 'is-valid';
      let body: any = {
        slot: this.tokens.value,
        pin: this.pass.value,
      };
      let result: any = await this.servFirmaToken.datosToken(body);
      if (result?.finalizado === true) {
        this.validpass = 'is-valid';
        this.titular = result.datos.data_token.data.find(
          (ite: any) => ite.tipo === 'X509_CERTIFICATE'
        );
        console.log(this.titular);

      } else {
        this.validpass = 'is-invalid';
        this.passCorrect = false;
        // Swal.fire({
        //   title: result.mensaje,
        //   icon: 'warning',
        //   confirmButtonColor: '#016191',
        //   confirmButtonText: "Aceptar",
        // });
        alert(result?.mensaje)
      }
    } else {
      this.validpass = 'is-invalid';
    }
  }

  limpiar() {
    this._Doc64Firmado = '';
    this.docSinFirmar = undefined;
    this.tokens = undefined;
    this.pass = undefined;
    this.certs = undefined;
    this._Doc64 = undefined;
    this._objetoTitular = undefined;
  }
  disableBtnFirma: boolean = true;
  async listarTokens() {
    this.disableBtnFirma = true;
    document.getElementById('tokens')!.innerHTML =
      '<option >Token Desconectado</option>`';
    let result: any = await this.servFirmaToken.listaTokens();
    if (result?.finalizado === true) {
      if (result.datos.connected === false) {
        // Swal.fire({
        //   title: 'Debe Conectar su token para seguir con el proceso',
        //   icon: 'warning',
        //   confirmButtonColor: '#016191',
        //   confirmButtonText: "Aceptar",
        // });
        alert('Debe Conectar su token para seguir ')
      } else if (result.datos.connected === true) {
        const tokens = result.datos.tokens;
        var options = '';
        for (let i = 0; i < tokens.length; i++) {
          var selected = '';
          if (i === 0) {
            this.disableBtnFirma = false;
            selected = ' selected';
          }
          options += `<option${selected} value="${tokens[i].slot}">${tokens[i].slot}. ${tokens[i].name}</option>`;
        }
        if (this.disableBtnFirma === false) {
          document.getElementById('tokens')!.innerHTML = options;
        }
      }
    } else {
      // Swal.fire({
      //   title: 'Error Iniciando Token',
      //   text: 'Revise si tiene instalado el software del Token',
      //   icon: 'warning',
      //   confirmButtonColor: '#016191',
      //   confirmButtonText: "Aceptar"
      // });
      alert('Error iniciando Token');
    }
  }

}
