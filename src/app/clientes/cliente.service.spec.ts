import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ClienteService, normalizeTelefone } from './cliente.service';

describe('normalizeTelefone', () => {
  it('normaliza formatos comuns removendo máscara e +55', () => {
    expect(normalizeTelefone('(11) 99999-8888')).toBe('11999998888');
    expect(normalizeTelefone('+55 11 99999-8888')).toBe('11999998888');
    expect(normalizeTelefone('11 99999-8888')).toBe('11999998888');
    expect(normalizeTelefone('(11) 3333-4444')).toBe('1133334444');
  });
});

describe('ClienteService', () => {
  let service: ClienteService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClienteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('POST /api/clientes com nome, telefone e e-mail', () => {
    service.cadastrar({ nome: 'Ana', telefone: '11999998888', email: 'ana@x.com' }).subscribe((c) => {
      expect(c.id).toBe(1);
    });
    const req = httpMock.expectOne('/api/clientes');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nome: 'Ana', telefone: '11999998888', email: 'ana@x.com' });
    req.flush({ id: 1, nome: 'Ana', telefone: '11999998888', email: 'ana@x.com' });
  });
});
