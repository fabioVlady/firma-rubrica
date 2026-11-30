export interface Rubrica {
  x: number,
  y: number,
  ancho?: number,
  alto?: number,
  pagina: number,
  tamanioFuente?: number,
  imagenEscala?: number,
  imageBase64?: string,
  margenTextos?: number
}

export interface DataFirmasPdfRes {
  datos: { firmas: Firma[] }
}
export interface Firma {
  cadenaConfianza: boolean,
  certificado: CertificadoVerificacion,
  fechaFirma: string,
  firmadoAntesRevocacion: boolean
  firmadoDuranteVigencia: boolean
  noModificado: boolean
  timeStamp: boolean
  versionado: boolean
}
export interface CertificadoVerificacion {
  cargoSignatario: string
  ci: string
  descripcionECA: string
  emailSignatario: string
  finValidez: string
  inicioValidez: string
  nombreECA: string
  nombreSignatario: string
  organizacionSignatario: string
}
export interface FirmaBody {
  slot: number,
  pin: string,
  alias: string,
  pdf: string,
  rubrica?: Rubrica
}

export interface TitularData {
  tipo: string
  tipo_desc: string
  adsib: boolean
  serialNumber: string
  alias: string
  id: string
  pem: string
  validez: Validez
  titular: Titular
  common_name: string
  emisor: Emisor
  pdf: string
}

export interface Validez {
  desde: string
  hasta: string
}

export interface Titular {
  dnQualifier: string
  uidNumber: string
  UID: string
  CN: string
  T: string
  O: string
  OU: string
  EmailAddress: string
  description: string
}

export interface Emisor {
  CN: string
  O: string
}
export interface ArchivoRequest {
  preview?: string
  tipoArchivo?: string
  nombre?: string
  peso?: string
  tipoDocumento?: number
}
export interface Archivo {
  idArchivo: number
  idEjecucionPaso: number
  idEjecucionPrueba: number
  idCasoPrueba: number
  versionEjecucion: number
  idSolicitudDetalle: number
  servidorArchivosIdFile: string
  preview: string
  nombre: string
}

export interface ResponseApiArchivos {
  codigoRespuesta: string;
  mensaje: string;
  fecha: string;
  data: ArchivoRequest[];
}
