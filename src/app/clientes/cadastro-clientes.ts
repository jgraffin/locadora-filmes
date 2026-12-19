import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ClienteService, EMAIL_REGEX, normalizeTelefone } from './cliente.service';

function requiredTrim(control: AbstractControl): ValidationErrors | null {
  return control.value?.trim() ? null : { required: true };
}
function emailSameAsServer(control: AbstractControl): ValidationErrors | null {
  const v = control.value?.trim() ?? '';
  return !v || EMAIL_REGEX.test(v) ? null : { email: true };
}
function telefoneValid(control: AbstractControl): ValidationErrors | null {
  const v = control.value?.trim() ?? '';
  if (!v) return null;
  const ok = /^[\d\s()+\-]+$/.test(v) && [10, 11].includes(normalizeTelefone(v).length);
  return ok ? null : { telefone: true };
}

@Component({
  selector: 'app-cadastro-clientes',
  imports: [ReactiveFormsModule],
  template: `
    <main class="mx-auto max-w-md p-6">
      <h1 class="mb-4 text-2xl font-bold">Cadastrar cliente</h1>

      <form [formGroup]="form" (ngSubmit)="salvar()" novalidate class="space-y-4">
        <div>
          <label for="nome" class="block text-sm font-medium">Nome *</label>
          <input id="nome" formControlName="nome" class="w-full rounded border p-2" />
          @if (nomeError()) { <p class="mt-1 text-sm text-red-600">{{ nomeError() }}</p> }
        </div>

        <div>
          <label for="telefone" class="block text-sm font-medium">Telefone *</label>
          <input id="telefone" formControlName="telefone" class="w-full rounded border p-2" />
          @if (telefoneError()) { <p class="mt-1 text-sm text-red-600">{{ telefoneError() }}</p> }
        </div>

        <div>
          <label for="email" class="block text-sm font-medium">E-mail *</label>
          <input id="email" type="email" formControlName="email" class="w-full rounded border p-2" />
          @if (emailError()) { <p class="mt-1 text-sm text-red-600">{{ emailError() }}</p> }
        </div>

        @if (serverError()) { <p role="alert" class="text-sm text-red-600">{{ serverError() }}</p> }
        @if (successMessage()) { <p role="status" class="text-sm text-green-700">{{ successMessage() }}</p> }

        <button type="submit" [disabled]="form.invalid || saving()" class="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50">
          {{ saving() ? 'Salvando...' : 'Salvar cliente' }}
        </button>
      </form>
    </main>
  `,
})
export class CadastroClientes {
  private readonly fb = inject(FormBuilder);
  private readonly clientes = inject(ClienteService);

  protected readonly saving = signal(false);
  protected readonly successMessage = signal('');
  protected readonly serverError = signal('');
  protected readonly serverFieldErrors = signal<Record<string, string>>({});

  protected readonly form = this.fb.nonNullable.group({
    nome: ['', requiredTrim],
    telefone: ['', [Validators.required, telefoneValid]],
    email: ['', [Validators.required, emailSameAsServer]],
  });

  constructor() {
    this.form.valueChanges.subscribe(() => this.serverFieldErrors.set({}));
  }

  protected nomeError(): string {
    return this.serverFieldErrors()['nome'] ?? (this.form.controls.nome.touched && this.form.controls.nome.invalid ? 'Nome é obrigatório.' : '');
  }
  protected telefoneError(): string {
    return this.serverFieldErrors()['telefone'] ?? (this.form.controls.telefone.touched && this.form.controls.telefone.invalid ? 'Telefone é obrigatório e deve ser válido.' : '');
  }
  protected emailError(): string {
    return this.serverFieldErrors()['email'] ?? (this.form.controls.email.touched && this.form.controls.email.invalid ? 'E-mail é obrigatório e deve ser válido.' : '');
  }

  protected salvar(): void {
    this.form.markAllAsTouched();
    this.serverError.set('');
    this.serverFieldErrors.set({});
    this.successMessage.set('');
    if (this.form.invalid) return;

    const value = this.form.getRawValue();
    this.saving.set(true);
    this.clientes.cadastrar({ ...value, nome: value.nome.trim(), telefone: normalizeTelefone(value.telefone), email: value.email.trim() }).subscribe({
      next: (cliente) => {
        this.saving.set(false);
        this.successMessage.set(`Cliente ${cliente.nome} cadastrado e disponível para locação.`);
        this.form.reset();
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        const fieldErrors = err.error?.errors as Record<string, string> | undefined;
        if (err.status === 422 && fieldErrors) {
          this.serverFieldErrors.set(fieldErrors);
          this.form.markAllAsTouched();
        } else {
          this.serverError.set(err.error?.message ?? 'Não foi possível cadastrar. Tente novamente.');
        }
      },
    });
  }
}
