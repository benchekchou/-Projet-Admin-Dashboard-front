import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonButton, IonIcon, IonSpinner, IonRefresher, IonRefresherContent, IonBadge } from '@ionic/angular/standalone';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  type?: 'text' | 'date' | 'status' | 'action' | 'custom';
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableAction {
  key: string;
  label: string;
  icon: string;
  color?: string;
  condition?: (item: any) => boolean;
}

export interface PaginationConfig {
  pageSize: number;
  showSizeSelector?: boolean;
  pageSizeOptions?: number[];
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
    IonBadge
  ]
})
export class DataTableComponent<T = any> implements OnInit, OnChanges {
  @Input() data: T[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() actions: TableAction[] = [];
  @Input() loading = false;
  @Input() searchPlaceholder = 'Rechercher...';
  @Input() emptyMessage = 'Aucune donnée trouvée';
  @Input() emptyIcon = 'document-outline';
  @Input() pagination: PaginationConfig = { pageSize: 10 };
  @Input() showSearch = true;
  @Input() showPagination = true;
  @Input() showRefresh = true;
  @Input() customRowTemplate = false;

  @Output() refresh = new EventEmitter<void>();
  @Output() search = new EventEmitter<string>();
  @Output() sort = new EventEmitter<{ field: string; direction: 'asc' | 'desc' }>();
  @Output() action = new EventEmitter<{ action: string; item: T }>();
  @Output() pageChange = new EventEmitter<number>();

  // Internal state
  filteredData: T[] = [];
  pagedData: T[] = [];
  searchTerm = '';
  currentPage = 1;
  totalPages = 1;
  sortField: string | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';

  private searchDebounceTimer: any;

  ngOnInit() {
    this.updateFilteredData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data'] || changes['pagination']) {
      this.updateFilteredData();
    }
  }

  onSearchChange(event: Event) {
    const value = (event.target as HTMLInputElement).value || '';
    clearTimeout(this.searchDebounceTimer);
    this.searchDebounceTimer = setTimeout(() => {
      this.searchTerm = value;
      this.search.emit(value);
      this.updateFilteredData();
    }, 250);
  }

  onSort(field: string) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.sort.emit({ field, direction: this.sortDirection });
    this.updateFilteredData();
  }

  onActionClick(action: string, item: T) {
    this.action.emit({ action, item });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.pageChange.emit(page);
    this.updateFilteredData();
  }

  onRefresh() {
    this.refresh.emit();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return 'remove-outline';
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  private updateFilteredData() {
    this.filteredData = [...this.data];
    this.calculatePagination();
  }

  private calculatePagination() {
    this.totalPages = Math.max(1, Math.ceil(this.filteredData.length / this.pagination.pageSize));
    const start = (this.currentPage - 1) * this.pagination.pageSize;
    const end = start + this.pagination.pageSize;
    this.pagedData = this.filteredData.slice(start, end);
  }

  getPages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    const start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    const end = Math.min(this.totalPages, start + maxVisible - 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  trackByFn(index: number, item: T): any {
    return (item as any)['id'] || index;
  }

  getColumnValue(item: T, key: string): any {
    return item[key as keyof T];
  }

  getStatusColor(item: T, key: string): string {
    const value = this.getColumnValue(item, key);
    if (typeof value === 'boolean') {
      return value ? 'success' : 'danger';
    }
    if (typeof value === 'number') {
      return value === 1 ? 'success' : 'danger';
    }
    const lowerValue = String(value).toLowerCase();
    if (['active', 'actif', 'enabled', 'success', 'valid'].includes(lowerValue)) {
      return 'success';
    }
    return 'danger';
  }
}
