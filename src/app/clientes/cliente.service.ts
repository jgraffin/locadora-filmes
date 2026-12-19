import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface ClienteInput {
  nome: string;
  telefone: string;
  email: string;
}

export interface Cliente extends ClienteInput {
  id: number;
}

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly http = inject(HttpClient);

  cadastrar(input: ClienteInput): Observable<Cliente> {
    return this.http.post<Cliente>('/api/clientes', input);
  }

  listar(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>('/api/clientes');
  }
}
