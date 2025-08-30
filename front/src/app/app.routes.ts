import { Routes } from '@angular/router'
import { LoginComponent } from './auth/login.component'
import { HomeComponent } from './home/home.component'
import { authGuard } from './auth/auth.guard'
import { AppLayoutComponent } from './layout/app-layout.component'

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    canActivate: [authGuard],
    component: AppLayoutComponent,
    children: [
      { path: 'home', component: HomeComponent },
      { path: 'peliculas', loadComponent: () => import('./peliculas/peliculas-list.component').then(m => m.PeliculasListComponent) },
      { path: 'peliculas/nuevo', loadComponent: () => import('./peliculas/peliculas-form.component').then(m => m.PeliculasFormComponent) },
      { path: 'peliculas/:id/editar', loadComponent: () => import('./peliculas/peliculas-form.component').then(m => m.PeliculasFormComponent) },
      { path: 'peliculas/:id/turnos', loadComponent: () => import('./turnos/turnos-list.component').then(m => m.TurnosListComponent) },
      { path: 'peliculas/:id/turnos/nuevo', loadComponent: () => import('./turnos/turnos-form.component').then(m => m.TurnosFormComponent) },
      { path: 'peliculas/:id/turnos/:turnoId/editar', loadComponent: () => import('./turnos/turnos-form.component').then(m => m.TurnosFormComponent) },
      { path: '', pathMatch: 'full', redirectTo: 'home' },
    ]
  },
  { path: '**', redirectTo: '' }
]
