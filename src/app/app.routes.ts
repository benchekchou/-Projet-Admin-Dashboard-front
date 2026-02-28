import { Routes } from '@angular/router';
import { AdminCanMatchGuard, AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'signup_admin/:token',
    redirectTo: 'login/signup_admin/:token',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadChildren: () =>
      import('./pages/login/login.routes').then((m) => m.routes),
  },
  {
    path: 'admin',
    //canActivate: [AuthGuard],
    canMatch: [AdminCanMatchGuard],
    loadChildren: () =>
      import('./pages/admin-dashboard/admin.routes').then((m) => m.adminRoutes),
  },
  {
    path: '',
    redirectTo: 'admin',
    pathMatch: 'full',
  },
  { path: '**', redirectTo: 'admin' },
];
