import { PDFDocument } from 'pdf-lib';

export function obtenerBlob(pdfData: string): string {
    let byteCharacters = atob(pdfData.replace(/^data.*base64,/, ''));
    let byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    let byteArray = new Uint8Array(byteNumbers);
    let blob = new Blob([byteArray], { type: 'application/pdf' });
    let pdfurl = URL.createObjectURL(blob);
    return pdfurl;
}
export function obtenerBlobAnyType(pdfData: string, type: string): string {
    let byteCharacters = atob(pdfData.replace(/^data.*base64,/, ''));
    let byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    let byteArray = new Uint8Array(byteNumbers);
    let blob = new Blob([byteArray], { type: type });
    let pdfurl = URL.createObjectURL(blob);
    return pdfurl;
}
export function descargarBlob(arch: string, nombre: string) {
    let a = document.createElement('a');
    a.href = arch;
    a.download = nombre;
    a.click();
}

// export async function insertImagenEnPDF(pdfBase64: string, imgData: string, x: number, y: number, width: number, height: number, nroPage: number): Promise<string> {
//     // Convertir Base64 del PDF a Uint8Array
//     console.log('Iniciando la conversión de Base64 a Uint8Array');
//     const pdfData = atob(pdfBase64);
//     const pdfBytes = new Uint8Array(pdfData.length);
//     for (let i = 0; i < pdfData.length; i++) {
//         pdfBytes[i] = pdfData.charCodeAt(i);
//     }
//     console.log('PDF Base64 convertido a Uint8Array');
//     // Cargar el PDF existente usando pdf-lib
//     const pdfDoc = await PDFDocument.load(pdfBytes);

//     // Obtener la primera página del PDF (puedes modificar esto para otras páginas)
//     const pages = pdfDoc.getPages();
//     const pageN = pages[nroPage - 1];

//     // Embeder la imagen en el PDF
//     const img = await pdfDoc.embedPng(imgData); // Si es PNG usa embedPng
//     pageN.drawImage(img, {
//         x: x,
//         y: y,
//         width: width - 25,
//         height: height,
//     });

//     // Serializar el PDF a Base64
//     const pdfBytesModified = await pdfDoc.saveAsBase64({ dataUri: true });
//     console.log('PDF modificado con imagen insertada', pdfBytesModified);
//     return pdfBytesModified;
// }

export async function insertImagenEnPDF(
    pdfBase64: string,
    imgData: string,
    x: number,
    y: number,
    width: number,
    height: number,
    nroPage: number
): Promise<string> {
    // Convertir Base64 a Uint8Array
    const pdfData = atob(pdfBase64);
    const pdfBytes = new Uint8Array(pdfData.length);
    for (let i = 0; i < pdfData.length; i++) {
        pdfBytes[i] = pdfData.charCodeAt(i);
    }

    // Cargar el PDF original
    const originalPdf = await PDFDocument.load(pdfBytes);

    // Crear un nuevo PDF vacío
    const newPdf = await PDFDocument.create();

    // Importar la página requerida del original
    const [importedPage] = await newPdf.copyPages(originalPdf, [nroPage - 1]);
    newPdf.addPage(importedPage);

    // Embeder la imagen
    const img = await newPdf.embedPng(imgData);

    // Insertar imagen en la nueva página
    importedPage.drawImage(img, {
        x: x,
        y: y,
        width: width,
        height: height,
    });

    // Exportar el nuevo PDF en base64
    const newPdfBase64 = await newPdf.saveAsBase64({ dataUri: true });
    console.log('PDF modificado con imagen insertada' + newPdfBase64);
    return newPdfBase64;
}


export async function insertarFirmaVisualEnPDF(
    pdfBase64: string,
    imgBase64: string,
    x: number,
    y: number,
    width: number,
    height: number,
    pageIndex: number
): Promise<string> {
    const pdfBytes = Uint8Array.from(atob(pdfBase64), c => c.charCodeAt(0));
    const pdfDoc = await PDFDocument.load(pdfBytes);

    const image = imgBase64.startsWith('data:image/jpeg')
        ? await pdfDoc.embedJpg(imgBase64)
        : await pdfDoc.embedPng(imgBase64);

    const pages = pdfDoc.getPages();
    const page = pages[pageIndex];

    page.drawImage(image, {
        x,
        y,
        width,
        height,
    });

    const modifiedPdfBytes = await pdfDoc.save();
    const base64 = btoa(String.fromCharCode(...modifiedPdfBytes));
    console.log('PDF modificado con firma visual insertada', base64);
    return `data:application/pdf;base64,${base64}`;
}
