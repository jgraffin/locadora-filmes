import { Routes } from '@angular/router';
import { CadastroClientes } from './clientes/cadastro-clientes';

export const routes: Routes = [
  { path: '', redirectTo: 'clientes', pathMatch: 'full' },
  { path: 'clientes', component: CadastroClientes },
];
