import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** Normaliza para dígitos (DDD+número), removendo +55/55 quando total 12/13 dígitos. Igual ao servidor. */
export function normalizeTelefone(telefone = ''): string {
  let digits = String(telefone).replace(/\D/g, '');
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) digits = digits.slice(2);
  return digits;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
