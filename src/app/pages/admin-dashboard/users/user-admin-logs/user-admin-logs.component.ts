import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonButton,
  IonIcon,
  IonToast,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonChip,
  IonBadge,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  searchOutline,
  arrowUpOutline,
  arrowDownOutline,
  removeOutline,
  listOutline,
  search,
} from 'ionicons/icons';
import { AdminUsersService } from '../../services/admin-users.service';

type DetailEntry = { label: string; value: string };

type SortableField = 'id' | 'adminId' | 'action' | 'entityId' | 'createdAt';

export interface AdminLog {
  id: number;
  adminId: number;
  action: string;
  entityId: number | null;
  details: string;
  detailEntries: DetailEntry[];
  createdAt: string;
}

@Component({
  selector: 'app-user-admin-logs',
  templateUrl: './user-admin-logs.component.html',
  styleUrls: ['./user-admin-logs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonButton,
    IonIcon,
    IonToast,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonChip,
    IonBadge,
  ],
})
export class UserAdminLogsComponent implements OnInit {
  logs: AdminLog[] = [];
  filteredLogs: AdminLog[] = [];
  pagedLogs: AdminLog[] = [];

  isLoading = false;
  searchTerm = '';
  currentPage = 1;
  pageSize = 6;
  totalPages = 1;

  sortField: SortableField | null = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';

  toastMessage = '';
  private searchDebounceTimer: any;
  adminId!: number;
  admin: { displayName?: string; username?: string } | null = null;

  constructor(
    private adminUsersService: AdminUsersService,
    private route: ActivatedRoute,
  ) {
    addIcons({ searchOutline, arrowUpOutline, arrowDownOutline, removeOutline, listOutline, search });
  }

  ngOnInit(): void {
    const fromParam = this.route.snapshot.paramMap.get('id');
    const stateAdmin = history.state?.admin;
    const stateAdminId = history.state?.adminId as number | undefined;

    this.admin = stateAdmin ?? null;

    const resolvedId = fromParam ? Number(fromParam) : stateAdminId;
    if (!Number.isNaN(resolvedId) && resolvedId !== undefined) {
      this.adminId = Number(resolvedId);
      this.loadLogs();
    } else {
      this.showToast('Identifiant administrateur manquant');
    }
  }

  get adminDisplayName(): string {
    if (this.admin?.username) {
      return this.admin.username;
    }
    if (this.admin?.displayName) {
      return this.admin.displayName;
    }
    if (Number.isFinite(this.adminId)) {
      return `Admin #${this.adminId}`;
    }
    return 'Administrateur';
  }

  async loadLogs(): Promise<void> {
    this.isLoading = true;
    try {
      const response: any = await this.adminUsersService.getAdminLogs(this.adminId).toPromise();
      const raw = response?.success ? response.data : response;
      if (Array.isArray(raw)) {
        this.logs = raw.map((item: any) => this.normalizeLog(item));
      } else {
        this.showToast('Erreur lors du chargement des logs');
        this.logs = [];
      }
      this.filterLogs();
    } catch (error) {
      console.error('Error loading admin logs:', error);
      this.showToast('Erreur lors du chargement des logs');
    } finally {
      this.isLoading = false;
    }
  }

  private normalizeLog(item: any): AdminLog {
    const detailSource = this.resolveDetailSource(item);
    const detailEntries = this.buildDetailEntries(detailSource);

    const detailsSummary = detailEntries.length
      ? detailEntries.map((entry) => `${entry.label}: ${entry.value}`).join(' | ')
      : this.stringifyValue(detailSource);

    return {
      id: item.id ?? item.logId ?? 0,
      adminId: item.adminId ?? item.admin_id ?? item.userAdminId ?? this.adminId,
      action: item.action ?? item.type ?? '',
      entityId: item.entityId ?? item.entity_id ?? null,
      details: detailsSummary,
      detailEntries,
      createdAt: item.createdAt ?? item.created_at ?? item.created ?? '',
    } as AdminLog;
  }

  private resolveDetailSource(item: any): unknown {
    if (item.details !== undefined) return item.details;
    if (item.detail !== undefined) return item.detail;
    if (item.payload !== undefined) return item.payload;
    return null;
  }

  private buildDetailEntries(raw: unknown): DetailEntry[] {
    if (raw === null || raw === undefined) {
      return [];
    }

    if (Array.isArray(raw)) {
      return raw.map((value, index) => ({
        label: `Element ${index + 1}`,
        value: this.stringifyValue(value),
      }));
    }

    if (typeof raw === 'object') {
      return Object.entries(raw as Record<string, unknown>).map(([key, value]) => ({
        label: this.prettifyLabel(key),
        value: this.stringifyValue(value),
      }));
    }

    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) {
        return [];
      }

      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') {
          return this.buildDetailEntries(parsed);
        }
      } catch (error) {
        // Not a JSON payload, attempt formatted text parsing
      }

      const fragments = trimmed.split(/\s*[|;,]+\s*/).filter(Boolean);
      if (fragments.length > 1) {
        return fragments.map((fragment, index) => {
          const [labelPart, ...valueParts] = fragment.split(':');
          if (valueParts.length) {
            return {
              label: this.prettifyLabel(labelPart),
              value: valueParts.join(':').trim() || '--',
            };
          }
          return {
            label: `Information ${index + 1}`,
            value: fragment.trim(),
          };
        });
      }
    }

    return [];
  }

  private prettifyLabel(input: string): string {
    const label = input.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
    if (!label) return 'Information';
    return label
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  private stringifyValue(value: unknown): string {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    try {
      return JSON.stringify(value);
    } catch (error) {
      return String(value);
    }
  }

  refresh(event: CustomEvent): void {
    this.loadLogs().finally(() => (event.target as HTMLIonRefresherElement).complete());
  }

  search(term: string): void {
    this.searchTerm = (term || '').trim().toLowerCase();
    this.filterLogs();
  }

  onSearchChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value || '';
    clearTimeout(this.searchDebounceTimer);
    this.searchDebounceTimer = setTimeout(() => this.search(value), 250);
  }

  filterLogs(): void {
    const term = this.searchTerm;
    this.filteredLogs = this.logs.filter((log) => {
      const haystack = `${log.id} ${log.adminId} ${log.action} ${log.entityId ?? ''} ${log.details} ${log.createdAt}`.toLowerCase();
      return haystack.includes(term);
    });
    this.currentPage = 1;
    this.applySorting();
    this.updatePagination();
  }

  applySorting(): void {
    if (!this.sortField) {
      return;
    }
    const dir = this.sortDirection === 'asc' ? 1 : -1;
    const field = this.sortField;

    this.filteredLogs = [...this.filteredLogs].sort((a, b) => {
      const valueA = this.getComparableValue(a, field);
      const valueB = this.getComparableValue(b, field);

      if (valueA < valueB) return -1 * dir;
      if (valueA > valueB) return 1 * dir;
      return 0;
    });
  }

  private getComparableValue(log: AdminLog, field: SortableField): number | string {
    switch (field) {
      case 'id':
      case 'adminId':
        return log[field] ?? 0;
      case 'entityId':
        return log.entityId ?? -1;
      case 'createdAt': {
        const timestamp = Date.parse(log.createdAt ?? '');
        return Number.isNaN(timestamp) ? log.createdAt ?? '' : timestamp;
      }
      case 'action':
      default:
        return this.formatAction(log.action).toLowerCase();
    }
  }

  onSort(field: SortableField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = field === 'createdAt' ? 'desc' : 'asc';
    }
    this.applySorting();
    this.updatePagination();
  }

  getSortIcon(field: SortableField): string {
    if (this.sortField !== field) {
      return 'remove-outline';
    }
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.filteredLogs.length / this.pageSize));
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedLogs = this.filteredLogs.slice(start, end);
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

    for (let p = start; p <= end; p += 1) {
      pages.push(p);
    }

    if (pages[0] !== 1) {
      pages.unshift(1);
    }
    if (pages[pages.length - 1] !== this.totalPages) {
      pages.push(this.totalPages);
    }

    return Array.from(new Set(pages));
  }

  formatAction(action: string): string {
    if (!action) {
      return 'Action inconnue';
    }
    return action
      .replace(/[_-]+/g, ' ')
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  getActionColor(action: string): 'success' | 'warning' | 'danger' | 'medium' | 'primary' {
    const normalised = action.toLowerCase();
    if (normalised.includes('create') || normalised.includes('add')) return 'success';
    if (normalised.includes('delete') || normalised.includes('remove')) return 'danger';
    if (normalised.includes('update') || normalised.includes('edit') || normalised.includes('modify')) return 'warning';
    return 'primary';
  }

  formatDate(value: string): string {
    if (!value) {
      return '-';
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return value;
    }
    return parsed.toLocaleString('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  showToast(message: string): void {
    this.toastMessage = message;
    setTimeout(() => (this.toastMessage = ''), 2000);
  }

}
