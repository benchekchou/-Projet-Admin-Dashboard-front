import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonButton, IonIcon, IonBadge, IonChip,
  IonRefresher, IonRefresherContent, IonToast, IonSpinner
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-generic-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonBadge,
    IonChip,
    IonRefresher,
    IonRefresherContent,
    IonToast,
  ],
  templateUrl: './shared-table.component.html',
  styleUrls: ['./shared-table.component.scss']
})
export class GenericTableComponent {
  /** ✅ Données brutes (listes) */
  @Input() items: any[] = [];

  /** ✅ Colonnes à afficher */
  @Input() columns: { key: string; label: string; sortable?: boolean }[] = [];

  /** ✅ Message de chargement */
  @Input() loadingMessage: string = 'Chargement...';

  /** ✅ Clé unique d’ID (pour trackBy) */
  @Input() idKey: string = 'id';

  /** ✅ Nombre d’éléments par page */
  @Input() pageSize = 5;

  /** ✅ Chargement en cours */
  @Input() isLoading = false;

  /** ✅ Événements sortants */
  @Output() search = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<void>();
  @Output() sort = new EventEmitter<{ key: string; direction: 'asc' | 'desc' }>();
  @Output() action = new EventEmitter<{ type: string; item: any }>();

  /** ✅ État interne */
  searchTerm = '';
  currentPage = 1;
  sortKey: string | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';
  filteredItems: any[] = [];
  pagedItems: any[] = [];

  ngOnChanges() {
    this.filterData();
  }

  // 🔍 Filtrage
  filterData() {
    const term = this.searchTerm.toLowerCase();
    this.filteredItems = this.items.filter(item =>
      Object.values(item).some(v => String(v ?? '').toLowerCase().includes(term))
    );
    this.applySort();
    this.updatePagination();
  }

  // ⬆️ Tri
  onSort(key: string) {
    if (!this.columns.find(c => c.key === key)?.sortable) return;
    this.sortKey = key;
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sort.emit({ key, direction: this.sortDirection });
    this.applySort();
  }

  applySort() {
    if (!this.sortKey) return;
    const dir = this.sortDirection === 'asc' ? 1 : -1;
    this.filteredItems.sort((a, b) => {
      const va = a[this.sortKey!];
      const vb = b[this.sortKey!];
      return va < vb ? -1 * dir : va > vb ? 1 * dir : 0;
    });
  }

  // 🔁 Pagination
  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.pagedItems = this.filteredItems.slice(start, start + this.pageSize);
  }

  goToPage(page: number) {
    if (page < 1 || page > Math.ceil(this.filteredItems.length / this.pageSize)) return;
    this.currentPage = page;
    this.updatePagination();
  }

  // 🚀 Actions
  triggerAction(type: string, item: any) {
    this.action.emit({ type, item });
  }
}
