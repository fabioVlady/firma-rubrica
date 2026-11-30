import { Component, ElementRef, EventEmitter, HostListener, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ArchivoRequest, Rubrica } from '../firmas/firma-token/firma-token-interface';
import * as pdfjs from 'pdfjs-dist';
interface DistancePosition {
  x: number,
  y: number
}

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.component.html',
  styleUrls: ['./pdf-viewer.component.scss']
})
export class PdfViewerComponent {
  @Input() selectedFileToPreview!: ArchivoRequest;
  @ViewChild('zoomableDiv') zoomableDiv!: ElementRef<HTMLDivElement>;
  @ViewChild('pdfContainer') pdfContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('scrollPdfContainer') scrollPdfContainer!: ElementRef<HTMLDivElement>;

  @ViewChild('rubricaBox') rubricaBox!: ElementRef<HTMLDivElement>;

  @Output() obtenerPdfActualizado: EventEmitter<ArchivoRequest> = new EventEmitter<ArchivoRequest>();

  private zoomLevel = 1;
  public isZooming = false;
  private isMouseOver = false;
  pages: any[] = [];
  @Input() isStaticPages? = false;
  @Input() withFirma? = false;
  currentPage = 1;
  pdfLocal!: pdfjs.PDFDocumentProxy | null;
  rubricaData!: Rubrica;
  pageWidth!: number;
  pageHeight!: number;
  async ngOnChanges(changes: SimpleChanges) {
    if (changes['selectedFileToPreview'] && changes['selectedFileToPreview'].currentValue) {
      await this.loadPdf();
    }
  }
  // async ngOnInit() {
  //   await this.loadPdf();
  // }
  // async ngOnChanges(changes:SimpleChanges){
  //   if (changes['selectedFileToPreview']) {
  //     await this.loadPdf();

  //   }

  // }
  async loadPdf() {
    if (this.pdfContainer) {
      this.pdfContainer.nativeElement.replaceChildren("");
    }

    this.pages = [];
    this.pdfLocal = null;//revisar si funciona para limpiar 
    if (this.selectedFileToPreview.tipoArchivo!.indexOf('pdf') !== -1) {
      const pdfBase64 = this.selectedFileToPreview.preview!.split(",")[1];
      pdfjs.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.js';
      const pdfData = atob(pdfBase64);
      try {
        this.pdfLocal = await pdfjs.getDocument({ data: pdfData }).promise;
        const numPages = this.pdfLocal.numPages;
        if (!this.isStaticPages) {
          for (let pageNumber = 1; pageNumber <= numPages; pageNumber++) {
            this.renderPage(pageNumber);
          }
        } else {
          this.renderPage(this.currentPage);
        }
      } catch (error) {

        console.error('Error al cargar el PDF:', error);

      }

    }
  }
  renderPage(nroPage: number) {
    this.pdfLocal!.getPage(nroPage).then((page: any) => {
      const canvas = document.createElement('canvas') as HTMLCanvasElement;
      const context = canvas.getContext('2d');
      const viewportOrigin = page.getViewport({ scale: 1 });
      this.pageWidth = viewportOrigin.width;
      this.pageHeight = viewportOrigin.height;
      const viewport = page.getViewport({ scale: this.isStaticPages ? 2 : 4 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.padding = "5px"
      canvas.style.maxWidth = "max-content"
      if (this.isStaticPages) {
        canvas.style.height = "100%";
        this.pdfContainer.nativeElement.replaceChildren(canvas);
      } else {
        canvas.style.width = "100%";
        this.pdfContainer.nativeElement.appendChild(canvas);
      }
      this.pages.push({ canvas, context, viewport });
      page.render({ canvasContext: context, viewport });
    });
  }
  nextPage() {
    if (this.currentPage < this.pdfLocal!.numPages) {
      this.currentPage = this.currentPage + 1;
      this.renderPage(this.currentPage);
    }
  }
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage = this.currentPage - 1;
      this.renderPage(this.currentPage);
    }
  }
  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Verificar si se presiona la tecla Ctrl
    if (event.ctrlKey && event.key === 'Control') {
      event.preventDefault(); // Evitar comportamiento por defecto
    }
  }


  zoomIn() {
    this.zoomLevel += 0.2;
    this.isZooming = true;
    this.zoomableDiv.nativeElement.style.transform = `scale(${this.zoomLevel})`;

  }
  zoomOut() {
    this.zoomLevel += -0.2;

    if (this.zoomLevel < 1) {
      this.zoomLevel = 1;
      this.zoomableDiv.nativeElement.classList.remove('zooming');
      this.isZooming = false;
    } else {
      this.zoomableDiv.nativeElement.classList.add('zooming');
    }
    this.zoomableDiv.nativeElement.style.transform = `scale(${this.zoomLevel})`;

  }

  startZooming() {
    this.isZooming = true; // Iniciar la acción de zoom
  }

  endZooming() {
    this.isZooming = false; // Finalizar la acción de zoom
  }
  @HostListener('wheel', ['$event'])
  onWheel(event: WheelEvent) {
    // Verificar si se presiona la tecla Ctrl al hacer scroll
    if (this.isMouseOver && event.ctrlKey && !this.isStaticPages) {
      event.preventDefault(); // Evitar scroll por defecto
      this.isZooming = true; // Indicar que se está haciendo zoom
      const delta = Math.sign(event.deltaY); // Detectar dirección de scroll


      this.zoomLevel += -1 * delta * 0.1;
      if (this.zoomLevel < 1) {
        this.zoomLevel = 1;
        this.zoomableDiv.nativeElement.classList.remove('zooming');
      } else {
        this.zoomableDiv.nativeElement.classList.add('zooming');
      }
      const rect = this.zoomableDiv.nativeElement.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      // console.log("tamaño del pdf", Math.round(rect.height));
      // console.log("tamaño del scroll", this.scrollPdfContainer.nativeElement.scrollHeight);

      // Calcula el punto de origen de la transformación basado en la posición del cursor
      const originX = offsetX / rect.width * 100 + '%';
      const originY = offsetY / rect.height * 100 + '%';

      // Aplica el punto de origen al estilo del div zoomable
      this.zoomableDiv.nativeElement.style.transformOrigin = `${originX} ${originY}`;
      this.zoomableDiv.nativeElement.style.transform = `scale(${this.zoomLevel})`; // Aplicar zoom al div
    }
    if (this.isStaticPages) {
      event.preventDefault();
      const delta = Math.sign(event.deltaY);
      if (delta > 0) {
        this.nextPage();
      } else {
        this.prevPage();
      }
    }
  }
  onMouseEnter() {
    this.isMouseOver = true;
    if (this.isZooming) {
      this.zoomableDiv.nativeElement.classList.add('zooming');
    }

  }
  onMouseLeave() {
    this.isMouseOver = false;
    this.isDragging = false;

    // Detener zoom si el cursor sale del div
  }
  onMouseMove(event: MouseEvent) {

    const rect = this.zoomableDiv.nativeElement.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    // Calcula el punto de origen de la transformación basado en la posición del cursor
    const originX = offsetX / rect.width * 100 + '%';
    const originY = offsetY / rect.height * 100 + '%';
    // Aplica el punto de origen al estilo del div zoomable
    this.zoomableDiv.nativeElement.style.transformOrigin = `${originX} ${originY}`;


  }
  isDragging = false;
  startX = 0;
  startY = 0;
  translateX = 0;
  translateY = 0;
  scale = 1;

  onMouseDown(event: MouseEvent) {
    this.isDragging = true;
  }

  onMouseUp() {
    this.isDragging = false;
  }

  // onMouseMove(event: MouseEvent) {
  //   if (this.isDragging && this.zoomLevel > 1) {
  //     this.translateX = event.clientX - this.startX;
  //     this.translateY = event.clientY - this.startY;
  //     this.zoomableDiv.nativeElement.style.transform = `scale(${this.zoomLevel}) translate(${this.translateX}px,${this.translateY}px)`

  //     //con el scroll

  //   }
  // }

  rubricaPosition: DistancePosition = {
    x: 0, y: 0
  }
  rubricaPositionInitial: DistancePosition = {
    x: 0, y: 0
  }
  isRubricaWithBeatAnimation = true;
  dropRubrica(event: any) {
    this.isRubricaWithBeatAnimation = false;
    this.rubricaPosition = {
      x: (event.distance as DistancePosition).x,
      y: (event.distance as DistancePosition).y,
    }
  }
  resetPosition() {
    this.rubricaPosition = {
      x: 0, y: 0
    }
    this.rubricaPositionInitial = { x: 0, y: 0 };
    this.isRubricaWithBeatAnimation = true;
  }
  logo = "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";
  openModalFirmaDigital(): void {
    const rect = this.zoomableDiv.nativeElement.getBoundingClientRect();
    const xReal = (this.pageWidth / rect.width) * this.rubricaPosition.x;
    const yReal = (this.pageHeight / rect.height) * -1 * this.rubricaPosition.y;
    console.log("(" + this.pageWidth + "/" + rect.width + ")*" + this.rubricaPosition.x + "=" + xReal);
    console.log("(" + this.pageHeight + "/" + rect.height + ")*" + this.rubricaPosition.y + "=" + yReal);
    this.rubricaData = {
      x: xReal,
      y: yReal,
      pagina: this.currentPage,
      imageBase64: this.logo,

      ancho: 200,
      alto: 40,
      tamanioFuente: 6,
      // imagenEscala: 0.5,
      margenTextos: 10
    }
    this.modalFirmaDigital.nativeElement.style.display = 'block';
    this.activamodalfirmadigital = true;

  }
  @ViewChild('modalFirmaDigital') modalFirmaDigital!: ElementRef;
  activamodalfirmadigital = false;
  closeModalFirmaDigital() {
    // this.pdfb64sinF = '';
    this.activamodalfirmadigital = false;
    this.modalFirmaDigital.nativeElement.style.display = 'none';
    this.resetPosition();
  }
  async recuperaDocb64(event: any) {
    console.log('dpf', event);
    if (event.pdf && event.alias) {
      console.log(event.pdf);
      this.selectedFileToPreview.preview = "data:application/pdf;base64," + event.pdf;
      this.loadPdf();
      this.resetPosition();
      this.obtenerPdfActualizado.emit(this.selectedFileToPreview);
      this.closeModalFirmaDigital();
    } else {
      this.closeModalFirmaDigital();
      // Swal.fire({
      //   title: 'No se pudo recuperar la firma',
      //   icon: 'warning',
      // });
      alert('No se pudo recuperar la firma')
    }
  }

}
