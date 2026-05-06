import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';

export interface AvaliacaoPayload {
  descricao: string;
  nota: number;
}

export interface AvaliacaoResponse {
  success: boolean;
}

export interface IntervalosResponse {
  intervalos: {
    '0_3': number;
    '4_6': number;
    '7_10': number;
  };
}

@Injectable({ providedIn: 'root' })
export class AvaliacaoService {
  private http = inject(HttpClient);

  private baseUrl: string = "http://localhost:8080"

  enviar(payload: AvaliacaoPayload): Observable<AvaliacaoResponse> {
    return this.http.post<AvaliacaoResponse>(`${this.baseUrl}/avaliacao`, payload);
  }

  buscarIntervalos(): Observable<IntervalosResponse> {
    return this.http.get<IntervalosResponse>(`${this.baseUrl}/intervalos`);
  }
}
