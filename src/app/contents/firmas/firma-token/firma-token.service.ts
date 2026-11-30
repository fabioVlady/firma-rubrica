import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { DataFirmasPdfRes } from './firma-token-interface';
import { catchError, of, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FirmaTokenService {

  headers: HttpHeaders;
  constructor(private http: HttpClient) { this.headers = new HttpHeaders(); }

  async listaTokens() {
    try {
      return await this.http
        .get<any>(`https://localhost:9000/api/token/connected`, { headers: { 'Accept': '*' } })
        .toPromise();
    } catch (e) { }
  }

  async validaFirmaDePDF(pdf: string): Promise<DataFirmasPdfRes | null | undefined> {
    return this.http.post<DataFirmasPdfRes>(`https://localhost:9000/api/validar_pdf`, { pdf })
      .pipe(
        catchError((error) => {
          console.error('Error validando la firma del PDF:', error);
          // Devolver null en caso de error
          return of(null);
        })
      ).toPromise();
  }
  async datosToken(body: any) {
    try {
      return await this.http
        .post<any>(`https://localhost:9000/api/token/data`, body)
        .toPromise();
    } catch (e) {
      console.log(e);
    }
  }


  async firmarPDFToken(body: any) {
    try {
      return await this.http
        .post<any>(`https://localhost:9000/api/token/firmar_pdf`, body)
        .toPromise();
    } catch (e) {
      console.log(e);
    }
  }

}
