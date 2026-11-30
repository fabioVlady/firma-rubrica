import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FirmaDigitalService {
  constructor(private http: HttpClient) { }
  url = 'https://localhost:9000/api/';
  async tokenLista() {
    // return {
    //   "datos": {
    //     "connected": true,
    //     "tokens": [
    //       {
    //         "slot": 1,
    //         "serial": "26FF435300058025",
    //         "name": "Feitian Technologies Co., Ltd",
    //         "model": "ePass2003"
    //       }, {
    //         "slot": 2,
    //         "serial": "26FF4353000580252",
    //         "name": "Feitian Technologieaqwes Co., Ltd",
    //         "model": "ePass200321"
    //       }
    //     ]
    //   },
    //   "finalizado": true,
    //   "mensaje": "Lista de Tokens obtenida"
    // }
    return await lastValueFrom(this.http.get(`${this.url}token/connected`));
  }

  async tokenInfo(body: ITokenInfo) {
    return await lastValueFrom(this.http.post(`${this.url}token/data`, body));
  }

  async tokenFirmar(body: ITokenFirmar) {
    return await lastValueFrom(this.http.post(`${this.url}token/firmar_pdf`, body));
  }

  async verFirmas(body: IVerFirmas) {
    return await lastValueFrom(this.http.post(`${this.url}validar_pdf`, body));
  }
}
export interface ITokenInfo {
  slot: number,
  pin: string,
}
export interface ITokenFirmar {
  slot: number,
  pin: string,
  alias: string,
  pdf: string,
}
export interface IVerFirmas {
  pdf: string
}
