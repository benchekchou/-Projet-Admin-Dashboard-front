import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonChip,
  IonBadge,
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonButtons,
  IonBackButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cubeOutline,
  storefrontOutline,
  walletOutline,
  trendingUpOutline,
  funnel,
  eye,
  create,
  downloadOutline,
  refreshOutline,
  settingsOutline,
  arrowBackOutline,
  trophyOutline,
  cashOutline,
  arrowUpOutline,
  arrowDownOutline,
  removeOutline
} from 'ionicons/icons';
import { AdminStatsService, PackStats } from '../../services/admin-stats.service';
import { LoggerService } from '../../../../core/services/logger.service';

// Interface étendue pour les propriétés supplémentaires
interface ExtendedPackStats extends PackStats {
  isActive?: boolean;
  salesGrowth?: number;
}

@Component({
  selector: 'app-stats-packs',
  templateUrl: './stats-packs.component.html',
  styleUrls: ['./stats-packs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonChip,
    IonBadge,
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
    IonButtons,
    IonBackButton
    ]
})
export class StatsPacksComponent implements OnInit {

  packsStats: ExtendedPackStats[] = [];
  filteredPacks: ExtendedPackStats[] = [];
  isLoading = false;
  searchTerm = '';
  selectedStatus = 'all';
  sortField = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Données statiques pour la démonstration (avec interface étendue)
  mockPacksStats: ExtendedPackStats[] = [
    {
      packId: 1,
      packName: 'Pack Premium N1',
      packType: 'N1',
      totalSold: 150,
      totalRevenue: 15000,
      averagePrice: 100,
      lastSaleDate: '2024-01-15',
      conversionRate: 12.5,
      isActive: true,
      salesGrowth: 8.5
    },
    {
      packId: 2,
      packName: 'Pack Elite N2',
      packType: 'N2',
      totalSold: 89,
      totalRevenue: 22250,
      averagePrice: 250,
      lastSaleDate: '2024-01-14',
      conversionRate: 18.2,
      isActive: true,
      salesGrowth: 15.3
    },
    {
      packId: 3,
      packName: 'Pack Legendary N3',
      packType: 'N3',
      totalSold: 45,
      totalRevenue: 22500,
      averagePrice: 500,
      lastSaleDate: '2024-01-13',
      conversionRate: 25.7,
      isActive: true,
      salesGrowth: 22.1
    },
    {
      packId: 4,
      packName: 'Pack Standard N1',
      packType: 'N1',
      totalSold: 75,
      totalRevenue: 3750,
      averagePrice: 50,
      lastSaleDate: '2024-01-12',
      conversionRate: 8.9,
      isActive: false,
      salesGrowth: -2.1
    }
  ];

  constructor(
    private adminStatsService: AdminStatsService,
    private logger: LoggerService
  ) {
    addIcons({
      cubeOutline,
      storefrontOutline,
      walletOutline,
      trendingUpOutline,
      funnel,
      eye,
      create,
      downloadOutline,
      refreshOutline,
      settingsOutline,
      arrowBackOutline,
      trophyOutline,
      cashOutline,
      arrowUpOutline,
      arrowDownOutline,
      removeOutline
    });
  }

  ngOnInit() {
    this.loadPacksStats();
  }

  async loadPacksStats() {
    this.isLoading = true;
    try {
      // Tenter de charger les vraies données, sinon utiliser les données mock
      // this.packsStats = await this.adminStatsService.getPacksStats().toPromise() || [];
      // if (this.packsStats.length === 0) {
      //   this.packsStats = this.mockPacksStats;
      // }
            this.packsStats = this.mockPacksStats;

    } catch (error) {
      this.logger.error('Erreur lors du chargement des statistiques de packs', error);
      // Utiliser les données mock en cas d'erreur
      this.packsStats = this.mockPacksStats;
    } finally {
      this.isLoading = false;
      this.filterPacks();
    }
  }

  async refresh(event: any) {
    await this.loadPacksStats();
    event.target.complete();
  }

  filterPacks() {
    let filtered = [...this.packsStats];

    // Filtrer par terme de recherche
    if (this.searchTerm.trim()) {
      filtered = filtered.filter(pack =>
        pack.packName.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Filtrer par statut
    if (this.selectedStatus !== 'all') {
      const isActive = this.selectedStatus === 'active';
      filtered = filtered.filter(pack => pack.isActive === isActive);
    }

    // Appliquer le tri
    if (this.sortField) {
      filtered.sort((a, b) => {
        const aVal = (a as any)[this.sortField];
        const bVal = (b as any)[this.sortField];

        if (typeof aVal === 'string') {
          return this.sortDirection === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        } else {
          return this.sortDirection === 'asc'
            ? aVal - bVal
            : bVal - aVal;
        }
      });
    }

    this.filteredPacks = filtered;
  }

  sortBy(field: string) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.filterPacks();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return 'remove-outline';
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  // Méthodes utilitaires
  formatNumber(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(value);
  }

  getPackIcon(packType: string): string {
    switch (packType) {
      case 'N1': return 'cube-outline';
      case 'N2': return 'storefront-outline';
      case 'N3': return 'trophy-outline';
      default: return 'cube-outline';
    }
  }

  getPackTypeColor(packType: string): string {
    switch (packType) {
      case 'N1': return 'primary';
      case 'N2': return 'warning';
      case 'N3': return 'success';
      default: return 'medium';
    }
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'success' : 'medium';
  }

  // Méthodes de calcul des totaux
  getTotalPacks(): number {
    return this.packsStats.length;
  }

  getTotalSold(): number {
    return this.packsStats.reduce((total, pack) => total + pack.totalSold, 0);
  }

  getTotalRevenue(): number {
    return this.packsStats.reduce((total, pack) => total + pack.totalRevenue, 0);
  }

  getAveragePrice(): number {
    if (this.packsStats.length === 0) return 0;
    return this.getTotalRevenue() / this.getTotalSold();
  }

  // Méthodes d'analyse
  getBestPerformer(): ExtendedPackStats | undefined {
    if (this.packsStats.length === 0) return undefined;
    return this.packsStats.reduce((best, pack) =>
      pack.totalSold > best.totalSold ? pack : best
    );
  }

  getHighestRevenue(): ExtendedPackStats | undefined {
    if (this.packsStats.length === 0) return undefined;
    return this.packsStats.reduce((highest, pack) =>
      pack.totalRevenue > highest.totalRevenue ? pack : highest
    );
  }

  getBestConversion(): ExtendedPackStats | undefined {
    if (this.packsStats.length === 0) return undefined;
    return this.packsStats.reduce((best, pack) =>
      pack.conversionRate > best.conversionRate ? pack : best
    );
  }

  // Actions
  viewPackDetails(pack: any) {
    this.logger.info('Affichage des détails du pack', { packId: pack.packId, packName: pack.packName });
    // Navigation vers les détails du pack
  }

  editPack(pack: any) {
    this.logger.info('Modification du pack', { packId: pack.packId, packName: pack.packName });
    // Navigation vers l'édition du pack
  }

  exportData() {
    this.logger.info('Export des données de statistiques des packs');
    // Logique d'export CSV
  }

  refreshData() {
    this.loadPacksStats();
  }

}
