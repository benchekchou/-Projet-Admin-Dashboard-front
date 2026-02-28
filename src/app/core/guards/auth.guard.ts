import {
  CanActivateChildFn,
  CanActivateFn,
  CanMatchFn,
  Router,
  UrlTree,
} from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../../pages/login/services/api/auth.service';

const evaluateAuthentication = (requestedUrl?: string): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  const extras = requestedUrl ? { queryParams: { redirectTo: requestedUrl } } : undefined;
  return router.createUrlTree(['/login'], extras);
};

export const AuthGuard: CanActivateFn = (route, state) =>
  evaluateAuthentication(state.url);

export const AdminCanMatchGuard: CanMatchFn = () =>
  evaluateAuthentication('/admin');

export const AdminCanActivateChildGuard: CanActivateChildFn = () =>
  evaluateAuthentication('/admin');
