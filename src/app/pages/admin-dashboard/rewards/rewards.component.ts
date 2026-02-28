import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonButton,
  IonIcon,
  IonChip,
  IonBadge,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  eye,
  funnel,
  giftOutline,
  arrowUpOutline,
  arrowDownOutline,
  removeOutline,
  download,
  alertCircleOutline,
} from 'ionicons/icons';
import { AdminRewardsService, UserReward } from '../services/rewards';
import { PermissionService } from '../../../core/services/permission.service';

type RewardType = 'nft' | 'early_access' | 'boost';
type SortField =
  | 'id'
  | 'userId'
  | 'userDisplayName'
  | 'type'
  | 'value'
  | 'claimed'
  | 'generatedAt'
  | 'updatedAt'
  | null;

interface RewardViewModel {
  id: number;
  userId: string;
  userDisplayName: string;
  userEmail: string | null;
  type: RewardType;
  value: string;
  claimed: boolean;
  generatedAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-user-rewards-list',
  templateUrl: './rewards.component.html',
  styleUrls: ['./rewards.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonChip,
    IonBadge,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class UserRewardsListComponent implements OnInit {
  rewards: RewardViewModel[] = [];
  filteredRewards: RewardViewModel[] = [];
  pagedRewards: RewardViewModel[] = [];

  sortField: SortField = null;
  sortDirection: 'asc' | 'desc' = 'asc';

  selectedFilter: RewardType | 'all' = 'all';
  searchTerm = '';

  currentPage = 1;
  pageSize = 5;
  totalPages = 1;

  isLoading = false;
  errorMessage = '';
  canManageRewards = false;

  constructor(
    private adminRewardsService: AdminRewardsService,
    private permissionService: PermissionService,
  ) {
    addIcons({
      eye,
      funnel,
      giftOutline,
      arrowUpOutline,
      arrowDownOutline,
      removeOutline,
      download,
      alertCircleOutline,
    });
  }

  ngOnInit(): void {
    this.canManageRewards = this.permissionService.can('rewards.manage');
    this.loadRewards();
  }

  loadRewards(refresher?: CustomEvent): void {
    if (!refresher) {
      this.isLoading = true;
    }
    this.errorMessage = '';

    this.adminRewardsService.getRewardsList().subscribe({
      next: (rewards) => {
        this.rewards = (rewards ?? []).map(UserRewardsListComponent.toViewModel);
        this.applyFilter();
        this.isLoading = false;
        refresher?.detail.complete();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des récompenses', error);
        this.errorMessage = 'Impossible de charger les récompenses pour le moment.';
        this.rewards = [];
        this.filteredRewards = [];
        this.updatePagination();
        this.isLoading = false;
        refresher?.detail.complete();
      },
    });
  }

  applyFilter(): void {
    const base =
      this.selectedFilter === 'all'
        ? [...this.rewards]
        : this.rewards.filter((reward) => reward.type === this.selectedFilter);

    const term = this.searchTerm.trim().toLowerCase();
    this.filteredRewards = term
      ? base.filter(
          (reward) =>
            reward.userId.toLowerCase().includes(term) ||
            reward.userDisplayName.toLowerCase().includes(term) ||
            (reward.userEmail ?? '').toLowerCase().includes(term) ||
            reward.value.toLowerCase().includes(term),
        )
      : base;

    this.currentPage = 1;
    this.applySort();
    this.updatePagination();
  }

  onSearchChange(): void {
    this.applyFilter();
  }

  getRewardTypeColor(type: RewardType): string {
    switch (type) {
      case 'nft':
        return 'tertiary';
      case 'boost':
        return 'secondary';
      case 'early_access':
        return 'primary';
      default:
        return 'medium';
    }
  }

  getRewardTypeLabel(type: RewardType): string {
    switch (type) {
      case 'nft':
        return 'NFT';
      case 'boost':
        return 'Boost';
      case 'early_access':
        return 'Accès anticipé';
      default:
        return type;
    }
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'remove-outline';
    }
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  onSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.applySort();
    this.updatePagination();
  }

  private applySort(): void {
    if (!this.sortField) {
      return;
    }

    const direction = this.sortDirection === 'asc' ? 1 : -1;
    this.filteredRewards = [...this.filteredRewards].sort((a, b) => {
      const valueA = this.getSortValue(a, this.sortField!);
      const valueB = this.getSortValue(b, this.sortField!);
      if (valueA < valueB) {
        return -1 * direction;
      }
      if (valueA > valueB) {
        return 1 * direction;
      }
      return 0;
    });
  }

  private getSortValue(reward: RewardViewModel, field: Exclude<SortField, null>): string | number | boolean {
    switch (field) {
      case 'id':
        return reward.id;
      case 'userId':
        return reward.userId.toLowerCase();
      case 'userDisplayName':
        return reward.userDisplayName.toLowerCase();
      case 'type':
        return reward.type;
      case 'value':
        return reward.value.toLowerCase();
      case 'claimed':
        return reward.claimed;
      case 'generatedAt':
        return reward.generatedAt;
      case 'updatedAt':
        return reward.updatedAt;
      default:
        return '';
    }
  }

  updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.filteredRewards.length / this.pageSize));

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
    if (this.currentPage < 1) {
      this.currentPage = 1;
    }

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedRewards = this.filteredRewards.slice(start, end);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }
    this.currentPage = page;
    this.updatePagination();
  }

  goToPreviousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  goToNextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  goToFirstPage(): void {
    this.goToPage(1);
  }

  goToLastPage(): void {
    this.goToPage(this.totalPages);
  }

  getPages(): number[] {
    const pages: number[] = [];
    const total = this.totalPages;
    const current = this.currentPage;
    const windowSize = 2;

    const start = Math.max(1, current - windowSize);
    const end = Math.min(total, current + windowSize);

    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }

    if (pages[0] !== 1) {
      pages.unshift(1);
    }
    if (pages[pages.length - 1] !== total) {
      pages.push(total);
    }

    return Array.from(new Set(pages));
  }

  refresh(event: CustomEvent): void {
    this.loadRewards(event);
  }

  viewReward(reward: RewardViewModel): void {
    console.log('Viewing reward:', reward);
  }

  exportCSV(): void {
    if (!this.canManageRewards) {
      return;
    }
    const header = 'ID,User ID,User Display Name,Reward Type,Reward Value,Claimed,Generated At,Updated At\n';
    const rows = this.filteredRewards
      .map((reward) =>
        [
          reward.id,
          reward.userId,
          `"${reward.userDisplayName.replace(/"/g, '""')}"`,
          reward.type,
          `"${reward.value.replace(/"/g, '""')}"`,
          reward.claimed ? 'Yes' : 'No',
          reward.generatedAt,
          reward.updatedAt,
        ].join(','),
      )
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'user_rewards.csv';
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  getPaginationInfo(): string {
    if (this.filteredRewards.length === 0) {
      return 'Aucun résultat';
    }
    const start = (this.currentPage - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage * this.pageSize, this.filteredRewards.length);
    return `${start}-${end} sur ${this.filteredRewards.length}`;
  }

  private static toViewModel(reward: UserReward): RewardViewModel {
    const user = reward.user ?? null;
    return {
      id: reward.id,
      userId: reward.user_id,
      userDisplayName: user?.displayName ?? reward.user_id,
      userEmail: user?.email ?? null,
      type: reward.reward_type,
      value: reward.reward_value,
      claimed: reward.claimed,
      generatedAt: reward.generated_at,
      updatedAt: reward.updated_at,
    };
  }
}
