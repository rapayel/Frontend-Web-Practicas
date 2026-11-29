import { Routes } from '@angular/router';
import { Panel } from './componentes/panel/panel';
import { adminGuard } from './guardias/admin.guard';
import { Login } from './paginas/login/login';
import { cambiosSinGuardarGuard } from './guardias/cambios-sin-guardar.guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Panel,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'clases', pathMatch: 'full' },
      {
        path: 'clases',
        loadComponent: () =>
          import('./paginas/lista-clases/lista-clases').then((module) => module.ListaClases),
      },
      {
        path: 'clases/nueva',
        canDeactivate: [cambiosSinGuardarGuard],
        loadComponent: () =>
          import('./paginas/formulario-clase/formulario-clase').then(
            (module) => module.FormularioClase,
          ),
      },
      {
        path: 'clases/:id/editar',
        canDeactivate: [cambiosSinGuardarGuard],
        loadComponent: () =>
          import('./paginas/formulario-clase/formulario-clase').then(
            (module) => module.FormularioClase,
          ),
      },
      {
        path: 'horarios',
        loadComponent: () =>
          import('./paginas/horarios/horarios').then((module) => module.Horarios),
      },
      {
        path: 'miembros',
        loadComponent: () =>
          import('./paginas/miembros/miembros').then((module) => module.Miembros),
      },
    ],
  },
  { path: '**', redirectTo: 'clases' },
];