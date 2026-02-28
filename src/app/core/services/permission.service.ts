import { Injectable, inject } from '@angular/core';
import { AuthService } from '../../pages/login/services/api/auth.service';

export type RoleName = 'SUPERADMIN' | 'ADMIN' | 'MANAGER' | 'VIEWER';

export type PermissionKey =
  | 'packs.manage'
  | 'packContents.manage'
  | 'users.view'
  | 'users.manage'
  | 'users.block'
  | 'users.admin.create'
  | 'users.admin.manage'
  | 'rewards.manage'
  | 'media.upload'
  | 'stats.access'
  | 'system.logs';

const PERMISSION_MATRIX: Record<PermissionKey, ReadonlyArray<RoleName>> = {
  'packs.manage': ['SUPERADMIN', 'ADMIN'],
  'packContents.manage': ['SUPERADMIN', 'ADMIN'],
  'users.view': ['SUPERADMIN', 'ADMIN', 'MANAGER', 'VIEWER'],
  'users.manage': ['SUPERADMIN', 'ADMIN'],
  'users.block': ['SUPERADMIN', 'ADMIN'],
  'users.admin.create': ['SUPERADMIN'],
  'users.admin.manage': ['SUPERADMIN'],
  'rewards.manage': ['SUPERADMIN', 'ADMIN'],
  'media.upload': ['SUPERADMIN', 'ADMIN', 'MANAGER'],
  'stats.access': ['SUPERADMIN', 'ADMIN', 'MANAGER', 'VIEWER'],
  'system.logs': ['SUPERADMIN'],
};

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly authService = inject(AuthService);

  can(permission: PermissionKey): boolean {
    const roles = PERMISSION_MATRIX[permission];
    if (!roles || roles.length === 0) {
      return false;
    }
    return this.authService.hasAnyRole(roles);
  }

  get currentRole(): RoleName | null {
    const role = this.authService.getUserRole();
    return role ? (role as RoleName) : null;
  }

  hasRole(role: RoleName): boolean {
    return this.authService.hasRole(role);
  }
}

