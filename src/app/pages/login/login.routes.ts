
import { Routes } from '@angular/router';
/*import { authGuard } from '../../core/guards/auth.guard';*/


export const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'auth',
        loadComponent: () => import('./pages/auth/auth.page').then(m => m.AuthPage),
      },
      {
        path: 'verify-code',
        loadComponent: () => import('./pages/verify-code/verify-code.component').then(m => m.VerifyCodeComponent),
      },
      // {
      //   path: 'register',
      //   loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage),
      // },
      {
        path: 'signup_admin/:token',
        loadComponent: () => import('./pages/signup-admin/signup-admin.component').then(m => m.SignupAdminComponent),
      },

      { path: '', redirectTo: 'auth', pathMatch: 'full' },
      { path: '**', redirectTo: 'auth' }
    ]
  }
];

