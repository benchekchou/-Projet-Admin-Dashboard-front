import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonButton,
  IonIcon,
  IonBadge,
  IonSpinner,
  IonToast,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular/standalone';
import {
  add, create, eye, power, powerOutline, searchOutline,
  personOutline, cubeOutline,
  arrowUpOutline, arrowDownOutline, removeOutline // ✅ Ajout des icônes manquantes
} from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { Router } from '@angular/router';
import { AdminUsersService } from '../../services/admin-users.service';
import { User } from '../../models/user.model';
import { UserListAdminComponent } from '../user-list-admin/user-list-admin.component';
import { PermissionService } from '../../../../core/services/permission.service';

@Component({
  selector: 'app-users-list',
  templateUrl: './users-list.component.html',
  styleUrls: ['./users-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonBadge,
    IonSpinner,
    IonToast,
    IonRefresher,
    IonRefresherContent,
    UserListAdminComponent
  ]
})
export class UsersListComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  pagedUsers: User[] = [];
  isLoading = false;
  searchTerm = '';
  currentPage = 1;
  pageSize = 5;
  totalPages = 1;

  // Sorting
  sortField: 'email' | 'displayName' | 'country' | 'emailVerifiedAt' | 'createdAt' | 'last_processus_bonus' | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';
  toastMessage = '';
  private searchDebounceTimer: any;

  // Toggle admin list visibility
  showAdminList = false;
  canCreateAdmin = false;

  constructor(
    private adminUsersService: AdminUsersService,
    private router: Router,
    private permissionService: PermissionService,
  ) {
    // ✅ Ajout des icônes manquantes dans addIcons
    addIcons({
      searchOutline,
      eye,
      personOutline,
      cubeOutline,
      add,
      create,
      power,
      powerOutline,
      arrowUpOutline,    // ✅ Icône flèche haut
      arrowDownOutline,  // ✅ Icône flèche bas
      removeOutline      // ✅ Icône pour "pas de tri"
    });
  }

  ngOnInit() {
    this.canCreateAdmin = this.permissionService.can('users.admin.manage');
    this.loadUsers();
  }

  async loadUsers() {
    this.isLoading = true;
    try {
      const response = await this.adminUsersService.getUserData().toPromise();
      if (response && response.success) {
        this.users = response.data;
      } else {
        this.showToast('Erreur lors du chargement des utilisateurs');
      }
      this.filterUsers();
    } catch (error) {
      console.error('Error loading users:', error);
      this.showToast('Erreur lors du chargement des utilisateurs');
    } finally {
      this.isLoading = false;
    }
  }

  // ✅ Méthode corrigée avec les bons noms d'icônes
  getSortIcon(field: string): string {
    if (this.sortField !== field) return 'remove-outline';
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  onBlockAndDeblockUser(userId: string) {
    this.adminUsersService.blockAndDeblockUser(userId).subscribe({
      next: (res) => {
        console.log(res.message);
        alert(res.message);
        // ✅ Recharger la liste après modification
        this.loadUsers();
      },
      error: (err) => {
        console.error('Erreur API:', err);
        alert('❌ Impossible de bloquer cet utilisateur');
      }
    });
  }

  filterUsers() {
    this.filteredUsers = this.users.filter(user => {
      const term = this.searchTerm.toLowerCase();
      return (
        user.email?.toLowerCase().includes(term) ||
        user.displayName?.toLowerCase().includes(term) ||
        user.country?.toLowerCase().includes(term)
      );
    });
    this.currentPage = 1;
    this.applySort();
    this.updatePagination();
  }

  onSearchChange(event: any) {
    const value = event?.target?.value ?? '';
    this.searchTerm = value;
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
    }
    this.searchDebounceTimer = setTimeout(() => {
      this.filterUsers();
    }, 300);
  }

  search(value: string) {
    this.searchTerm = value || '';
    this.filterUsers();
  }

  toAdminList() {
    if (!this.canCreateAdmin) {
      return;
    }
    this.router.navigate(['/admin/users/userAdmin']);
  }

  async refresh(event: any) {
    await this.loadUsers();
    event.target.complete();
  }

  viewUser(user: User) {
    this.router.navigate(['/admin/users/details', user.id]);
  }

  getUserStatusColor(user: User): string {
    if (user.isBlock) return 'danger';
    if (user.emailVerifiedAt) return 'success';
    return 'warning';
  }

  getUserStatus(user: User): string {
    if (user.isBlock) return 'Bloqué';
    if (user.emailVerifiedAt) return 'Vérifié';
    return 'Non vérifié';
  }

  // Sorting helpers
  onSort(field: 'email' | 'displayName' | 'country' | 'emailVerifiedAt' | 'createdAt' | 'last_processus_bonus') {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.applySort();
    this.updatePagination();
  }

  private applySort() {
    if (!this.sortField) return;
    const dir = this.sortDirection === 'asc' ? 1 : -1;
    const getValue = (user: User) => {
      switch (this.sortField) {
        case 'email': return (user.email || '').toLowerCase();
        case 'displayName': return (user.displayName || '').toLowerCase();
        case 'country': return (user.country || '').toLowerCase();
        case 'emailVerifiedAt': return user.emailVerifiedAt ? new Date(user.emailVerifiedAt).getTime() : 0;
        case 'createdAt': return new Date(user.createdAt).getTime();
        case 'last_processus_bonus': return user.last_processus_bonus ? new Date(user.last_processus_bonus).getTime() : 0;
        default: return 0;
      }
    };
    this.filteredUsers = [...this.filteredUsers].sort((a, b) => {
      const va = getValue(a);
      const vb = getValue(b);
      if (va < vb) return -1 * dir;
      if (va > vb) return 1 * dir;
      return 0;
    });
  }

  updatePagination() {
    this.totalPages = Math.max(1, Math.ceil(this.filteredUsers.length / this.pageSize));
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedUsers = this.filteredUsers.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  getPages(): number[] {
    const pages: number[] = [];
    const total = this.totalPages;
    const current = this.currentPage;
    const windowSize = 2;
    const start = Math.max(1, current - windowSize);
    const end = Math.min(total, current + windowSize);
    for (let p = start; p <= end; p++) pages.push(p);
    if (pages[0] !== 1) pages.unshift(1);
    if (pages[pages.length - 1] !== total) pages.push(total);
    return Array.from(new Set(pages)).filter(p => p >= 1 && p <= total);
  }

  showToast(message: string) {
    this.toastMessage = message;
  }

  // ✅ Méthode utilitaire pour le trackBy
  trackByUserId(index: number, user: User): string {
    return user.id;
  }
}
