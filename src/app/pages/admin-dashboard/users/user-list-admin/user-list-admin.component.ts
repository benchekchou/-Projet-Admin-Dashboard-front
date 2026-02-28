import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// import type { HTMLIonSelectElement } from '@ionic/core';
import {
  IonContent,
  IonButton,
  IonIcon,
  IonBadge,
  IonChip,
  IonSpinner,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonRefresher,
  IonRefresherContent,
  ToastController,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  searchOutline,
  add,
  power,
  powerOutline,
  arrowUpOutline,
  arrowDownOutline,
  removeOutline,
  personOutline,
  listOutline,
} from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';
import type { RefresherCustomEvent } from '@ionic/angular';
import { PermissionService } from '../../../../core/services/permission.service';
import { AdminUsersService } from '../../services/admin-users.service';
import { UserAdmin } from '../../models/user.model';

@Component({
  selector: 'app-user-list-admin',
  templateUrl: './user-list-admin.component.html',
  styleUrls: ['./user-list-admin.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonBadge,
    // IonChip,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonToast,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class UserListAdminComponent implements OnInit {
  admins: UserAdmin[] = [];
  filteredUsers: UserAdmin[] = [];
  pagedAdmins: UserAdmin[] = [];

  isLoading = false;
  searchTerm = '';
  currentPage = 1;
  pageSize = 5;
  totalPages = 1;

  sortField: 'email' | 'username' | 'role' | 'created_at' | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';

  toastMessage = '';
  private searchDebounceTimer: any;
  readonly roles: Array<UserAdmin['role']> = ['superadmin', 'admin', 'manager', 'viewer'];
  roleUpdating: Record<number, boolean> = {};
  canCreateAdmin = false;
  canManageAdminAccounts = false;
  canViewLogs = false;
  readonlyMode = false;

  constructor(
    private adminUsersService: AdminUsersService,
    private router: Router,
    private toastController: ToastController,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private permissionService: PermissionService,
  ) {
    addIcons({
      searchOutline,
      add,
      power,
      powerOutline,
      arrowUpOutline,
      arrowDownOutline,
      removeOutline,
      personOutline,
      listOutline,
    });
  }

  ngOnInit(): void {
    this.updatePermissions();
    this.loadUsers();
    this.route.params.subscribe(() => this.loadUsers());
  }

  async loadUsers(): Promise<void> {
    this.isLoading = true;
    try {
      const response = await firstValueFrom(this.adminUsersService.getUserAdminData());
      this.admins = response?.data ?? [];
      this.filterUsers();
    } catch (error) {
      console.error('Error loading admin users:', error);
      this.showToast('Erreur lors du chargement des administrateurs');
    } finally {
      this.isLoading = false;
    }
  }

  refresh(event: RefresherCustomEvent): void {
    this.loadUsers().finally(() => event.target.complete());
  }

  search(term: string): void {
    this.searchTerm = term.trim().toLowerCase();
    this.filterUsers();
  }

  onSearchChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value ?? '';
    clearTimeout(this.searchDebounceTimer);
    this.searchDebounceTimer = setTimeout(() => this.search(value), 250);
  }

  filterUsers(): void {
    const term = this.searchTerm;
    this.filteredUsers = this.admins.filter((user) => {
      const haystack = `${user.username ?? ''} ${user.email ?? ''} ${user.role ?? ''}`.toLowerCase();
      return haystack.includes(term);
    });
    this.applySorting();
    this.updatePagination();
  }

  applySorting(): void {
    if (!this.sortField) {
      return;
    }
    const field = this.sortField;
    const direction = this.sortDirection === 'asc' ? 1 : -1;

    this.filteredUsers = [...this.filteredUsers].sort((a, b) => {
      const valueA = this.getSortableValue(a, field);
      const valueB = this.getSortableValue(b, field);
      if (valueA < valueB) return -1 * direction;
      if (valueA > valueB) return 1 * direction;
      return 0;
    });
  }

  private getSortableValue(user: UserAdmin, field: NonNullable<typeof this.sortField>): string | number {
    switch (field) {
      case 'email':
        return (user.email ?? '').toLowerCase();
      case 'role':
        return (user.role ?? '').toLowerCase();
      case 'created_at':
        return new Date(user.created_at ?? '').getTime();
      case 'username':
      default:
        return (user.username ?? '').toLowerCase();
    }
  }

  onSort(field: 'email' | 'username' | 'role' | 'created_at'): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.applySorting();
    this.updatePagination();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'remove-outline';
    }
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.filteredUsers.length / this.pageSize));
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedAdmins = this.filteredUsers.slice(start, end);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }
    this.currentPage = page;
    this.updatePagination();
  }

  getPages(): number[] {
    const pages: number[] = [];
    const windowSize = 2;
    const start = Math.max(1, this.currentPage - windowSize);
    const end = Math.min(this.totalPages, this.currentPage + windowSize);

    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }

    if (pages[0] !== 1) {
      pages.unshift(1);
    }

    if (pages[pages.length - 1] !== this.totalPages) {
      pages.push(this.totalPages);
    }

    return Array.from(new Set(pages));
  }

  goToCreateUser(): void {
    if (!this.canCreateAdmin) {
      return;
    }
    this.router.navigate(['/admin/users/form']);
  }

  async toggleAdminStatus(admin: UserAdmin): Promise<void> {
    if (!this.canManageAdminAccounts) {
      return;
    }
    const nextActive = !admin.isActive;
    const actionLabel = nextActive ? 'Activer' : 'Bloquer';

    const alert = await this.alertController.create({
      header: `${actionLabel} l'administrateur`,
      message: `Confirmer pour ${actionLabel.toLowerCase()} "${admin.username ?? admin.email}" ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: actionLabel,
          handler: () => this.setAdminActive(admin, nextActive),
        },
      ],
    });

    await alert.present();
  }

  private async setAdminActive(admin: UserAdmin, nextActive: boolean): Promise<void> {
    if (!this.canManageAdminAccounts) {
      return;
    }
    try {
      await firstValueFrom(this.adminUsersService.blockAndDeblockAdmin(admin.id));

      this.admins = this.admins.map((item) =>
        item.id === admin.id ? { ...item, isActive: nextActive, updated_at: new Date().toISOString() } : item,
      );
      this.filterUsers();

      await this.presentToast(`Administrateur ${nextActive ? 'active' : 'bloque'} avec succes`, 'success');
    } catch (error) {
      console.error('Error toggling admin status:', error);
      await this.presentToast(`Erreur lors de la mise a jour du statut`, 'danger');
    }
  }

  openLogs(admin: UserAdmin): void {
    if (!this.canViewLogs) {
      return;
    }
    this.router.navigate(['/admin/users/logs', admin.id], { state: { admin } });
  }

  showToast(message: string): void {
    this.toastMessage = message;
    setTimeout(() => {
      this.toastMessage = '';
    }, 2500);
  }

  private async presentToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2500, color });
    await toast.present();
  }

  getRole(user: UserAdmin): string {
    return user?.role ? String(user.role) : '-';
  }

  formatRoleLabel(role: string): string {
    return role
      .replace(/[_-]+/g, ' ')
      .split(/\s+/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
  }

  roleIsUpdating(adminId: number): boolean {
    return !!this.roleUpdating[adminId];
  }

  async onRoleChange(event: CustomEvent, admin: UserAdmin): Promise<void> {
    if (!this.canManageAdminAccounts) {
      return;
    }
    const select = event.target as HTMLIonSelectElement | null;
    const role = event.detail?.value as UserAdmin['role'] | undefined;

    if (!role || role === admin.role) {
      return;
    }

    const confirmed = await this.confirmRoleChange(admin, role);
    if (!confirmed) {
      if (select) {
        select.value = admin.role;
      }
      return;
    }

    await this.applyRoleChange(admin, role, select ?? undefined);
  }

  private async applyRoleChange(
    admin: UserAdmin,
    role: UserAdmin['role'],
    select?: HTMLIonSelectElement
  ): Promise<void> {
    if (!this.canManageAdminAccounts) {
      return;
    }
    const previousRole = admin.role;
    this.roleUpdating = { ...this.roleUpdating, [admin.id]: true };

    try {
      await firstValueFrom(this.adminUsersService.updateAdminRole(admin.id, role));

      this.admins = this.admins.map((item) => (item.id === admin.id ? { ...item, role } : item));
      this.filterUsers();

      if (select) {
        select.value = role;
      }

      await this.presentToast(`Role mis a jour : ${this.formatRoleLabel(role)}`, 'success');
    } catch (error) {
      console.error('Error updating admin role:', error);
      this.admins = this.admins.map((item) => (item.id === admin.id ? { ...item, role: previousRole } : item));
      this.filterUsers();
      if (select) {
        select.value = previousRole;
      }
      await this.presentToast('Erreur lors de la mise a jour du role', 'danger');
    } finally {
      const updatedState = { ...this.roleUpdating };
      delete updatedState[admin.id];
      this.roleUpdating = updatedState;
    }
  }

  private async confirmRoleChange(admin: UserAdmin, nextRole: UserAdmin['role']): Promise<boolean> {
    if (!this.canManageAdminAccounts) {
      return false;
    }
    const previousRoleLabel = this.formatRoleLabel(admin.role);
    const nextRoleLabel = this.formatRoleLabel(nextRole);
    const targetName = admin.username || admin.email || `ID ${admin.id}`;

    const alert = await this.alertController.create({
      header: 'Confirmer le changement',
      message: `Changer le role de "${targetName}" de ${previousRoleLabel} a ${nextRoleLabel} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Confirmer', role: 'confirm' }
      ],
    });

    await alert.present();
    const result = await alert.onDidDismiss();
    return result.role === 'confirm';
  }

  private updatePermissions(): void {
    this.canCreateAdmin = this.permissionService.can('users.admin.create');
    this.canManageAdminAccounts = this.permissionService.can('users.admin.manage');
    this.canViewLogs = this.permissionService.can('system.logs');
    this.readonlyMode = !this.canManageAdminAccounts;
  }

  get hasActionColumn(): boolean {
    return this.canManageAdminAccounts || this.canViewLogs;
  }

  get canViewOnly(): boolean {
    return this.readonlyMode && !this.canCreateAdmin;
  }
}
