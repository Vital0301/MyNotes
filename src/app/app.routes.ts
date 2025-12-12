import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { LoginComponent } from './login/login.component';
import { FormularioComponent } from './formulario/formulario.component';
import { ListaNotasComponent } from './lista-notas/lista-notas.component';
import { CriarNotaComponent } from './criar-nota/criar-nota.component';
import { EditarNotaComponent } from './editar-nota/editar-nota.component';
import { ContatoUsuarioComponent } from './contato-usuario/contato-usuario.component';

export const routes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'login' },
    { path: 'login', component: LoginComponent },
    { path: 'formulario', component: FormularioComponent },
    { path: 'lista-notas', component: ListaNotasComponent, canActivate: [authGuard]},
    { path: 'nova-nota', component: CriarNotaComponent, canActivate: [authGuard] },
    { path: 'editar-nota/:id', component: EditarNotaComponent, canActivate: [authGuard] },
    { path: 'contato-usuario/:id', component: ContatoUsuarioComponent, canActivate: [authGuard]},
    { path: '**', redirectTo: 'login' }
];