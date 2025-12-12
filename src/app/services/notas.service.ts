import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Nota } from '../models/notas.model';
import { environment } from '../../environments/environments';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class NotasService {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);

  private getHeaders() {
    const token = this.tokenService.get();
    return new HttpHeaders({
      Authorization: 'Bearer ' + token
    });
  }

  getAll(): Observable<Nota[]> {
    const headers = this.getHeaders();
    return this.http.get<Nota[]>(`${environment.apiContatos}/anotacoes`, { headers });
  }

  getById(id: number): Observable<Nota> {
    const headers = this.getHeaders();
    return this.http.get<Nota>(`${environment.apiContatos}/anotacoes/${id}`, { headers });
  }

  create(request: any): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post(`${environment.apiContatos}/anotacoes`, request, { headers });
  }

  update(id: number, request: any): Observable<any> {
    const headers = this.getHeaders();
    return this.http.put(`${environment.apiContatos}/anotacoes/${id}`, request, { headers });
  }

  delete(id: number): Observable<any> {
    const headers = this.getHeaders();
    return this.http.delete(`${environment.apiContatos}/anotacoes/${id}`, { headers });
  }
}
