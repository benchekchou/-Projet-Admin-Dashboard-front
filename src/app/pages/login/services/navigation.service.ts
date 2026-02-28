import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoggerService } from '../../../core/services/logger.service';

export interface NavigationState {
  email?: string;
  fromLogin?: boolean;
  timestamp?: number;
}

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  private readonly router = inject(Router);
  private readonly logger = inject(LoggerService);

  async navigateToVerifyCode(email?: string): Promise<boolean> {
    const navigationState: NavigationState = {
      email,
      fromLogin: true,
      timestamp: Date.now(),
    };

    this.logger.info('Navigation to verify-code', { email });

    return this.router.navigate(['/login/verify-code'], {
      state: navigationState,
    });
  }

  async navigateAfterAuth(user: { id?: number; role?: string } | null): Promise<boolean> {
    this.logger.info('Navigation after login', {
      userId: user?.id,
      role: user?.role,
    });

    if (user?.role === 'admin') {
      this.logger.info('Redirecting to admin dashboard');
      return this.router.navigate(['/admin']);
    }

    this.logger.info('Redirecting to user profile');
    return this.router.navigate(['/profile']);
  }

  async navigateToLogin(): Promise<boolean> {
    this.logger.info('Navigation to login');
    return this.router.navigate(['/login/auth']);
  }

  isValidNavigation(state: unknown): boolean {
    if (!state) {
      return false;
    }

    const navigationState = state as NavigationState;

    if (!navigationState.email || !navigationState.fromLogin) {
      return false;
    }

    const maxAge = 5 * 60 * 1000;
    const timestamp = navigationState.timestamp ?? 0;

    if (Date.now() - timestamp > maxAge) {
      this.logger.warn('Navigation state expired');
      return false;
    }

    return true;
  }

  getNavigationState(): NavigationState | null {
    try {
      const state = history.state;
      return this.isValidNavigation(state) ? (state as NavigationState) : null;
    } catch (error) {
      this.logger.error('Failed to read navigation state', error);
      return null;
    }
  }
}
