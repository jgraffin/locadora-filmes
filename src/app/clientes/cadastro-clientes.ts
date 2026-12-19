import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClienteService } from './cliente.service';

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
          @if (form.controls.nome.touched && form.controls.nome.invalid) {
            <p class="mt-1 text-sm text-red-600">Nome é obrigatório.</p>
          }
        </div>

        <div>
          <label for="telefone" class="block text-sm font-medium">Telefone *</label>
          <input id="telefone" formControlName="telefone" class="w-full rounded border p-2" />
          @if (form.controls.telefone.touched && form.controls.telefone.invalid) {
            <p class="mt-1 text-sm text-red-600">Telefone é obrigatório e deve ser válido.</p>
          }
        </div>

        <div>
          <label for="email" class="block text-sm font-medium">E-mail *</label>
          <input id="email" type="email" formControlName="email" class="w-full rounded border p-2" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <p class="mt-1 text-sm text-red-600">E-mail é obrigatório e deve ser válido.</p>
          }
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

  protected readonly form = this.fb.nonNullable.group({
    nome: ['', Validators.required],
    telefone: ['', [Validators.required, Validators.pattern(/^[+\d][\d\s()-]{7,}$/)]],
    email: ['', [Validators.required, Validators.email]],
  });

  protected salvar(): void {
    this.form.markAllAsTouched();
    this.serverError.set('');
    this.successMessage.set('');
    if (this.form.invalid) return;

    this.saving.set(true);
    this.clientes.cadastrar(this.form.getRawValue()).subscribe({
      next: (cliente) => {
        this.saving.set(false);
        this.successMessage.set(`Cliente ${cliente.nome} cadastrado e disponível para locação.`);
        this.form.reset();
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.serverError.set(err.error?.message ?? 'Não foi possível cadastrar. Tente novamente.');
      },
    });
  }
}
