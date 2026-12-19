import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { CadastroClientes } from './cadastro-clientes';

describe('CadastroClientes', () => {
  let fixture: ComponentFixture<CadastroClientes>;
  let component: CadastroClientes;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastroClientes],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CadastroClientes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  function fill(nome: string, telefone: string, email: string) {
    const form = (component as any).form;
    form.setValue({ nome, telefone, email });
    form.markAllAsTouched();
    fixture.detectChanges();
  }

  it('renderiza uma única tela com nome, telefone e e-mail e botão desabilitado se inválido', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Cadastrar cliente');
    expect(text).toContain('Nome');
    expect(text).toContain('Telefone');
    expect(text).toContain('E-mail');
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it('formulário inválido não salva e mostra erros', () => {
    fill('', 'abc', 'invalido');
    (component as any).salvar();
    fixture.detectChanges();
    httpMock.expectNone('/api/clientes');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nome é obrigatório');
  });

  it('cadastro válido mostra sucesso', () => {
    fill('Ana', '11999998888', 'ana@x.com');
    (component as any).salvar();
    const req = httpMock.expectOne('/api/clientes');
    req.flush({ id: 1, nome: 'Ana', telefone: '11999998888', email: 'ana@x.com' });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('disponível para locação');
  });

  it('nome só com espaços não envia POST e mostra erro em linha', () => {
    fill('   ', '11999998888', 'ana@x.com');
    (component as any).salvar();
    fixture.detectChanges();
    httpMock.expectNone('/api/clientes');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nome é obrigatório');
  });

  it('e-mail "ana@x" (sem domínio com ponto) não envia POST e mostra erro em linha', () => {
    fill('Ana', '11999998888', 'ana@x');
    (component as any).salvar();
    fixture.detectChanges();
    httpMock.expectNone('/api/clientes');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('E-mail é obrigatório e deve ser válido');
  });

  it('resposta 422 com errors por campo aparece no campo correspondente', () => {
    fill('Ana', '11999998888', 'ana@x.com');
    (component as any).salvar();
    const req = httpMock.expectOne('/api/clientes');
    req.flush(
      { error: 'validation', message: 'Dados inválidos.', errors: { email: 'E-mail inválido.', telefone: 'Telefone inválido.' } },
      { status: 422, statusText: 'Unprocessable Entity' },
    );
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('E-mail inválido.');
    expect(text).toContain('Telefone inválido.');
    expect((component as any).serverFieldErrors()).toEqual({ email: 'E-mail inválido.', telefone: 'Telefone inválido.' });
  });

  it('telefone formatado é aceito e enviado normalizado', () => {
    fill('Ana', '(11) 99999-8888', 'ana@x.com');
    (component as any).salvar();
    const req = httpMock.expectOne('/api/clientes');
    expect(req.request.body.telefone).toBe('11999998888');
    req.flush({ id: 1, nome: 'Ana', telefone: '11999998888', email: 'ana@x.com' });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('disponível para locação');
  });

  it('duplicidade da API mostra mensagem clara', () => {
    fill('Ana', '11999998888', 'ana@x.com');
    (component as any).salvar();
    const req = httpMock.expectOne('/api/clientes');
    req.flush(
      { error: 'duplicate', message: 'Já existe um cliente com este e-mail.' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Já existe um cliente com este e-mail');
  });
});
