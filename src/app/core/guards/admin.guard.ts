import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../../pages/login/services/api/auth.service';

export const AdminGuard: CanActivateFn = (): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const decoded = auth.decodeToken() as { role?: string } | null;

  if (decoded?.role === 'superadmin') {
    return true;
  }

  auth.removeToken();
  return router.createUrlTree(['/login']);
};
