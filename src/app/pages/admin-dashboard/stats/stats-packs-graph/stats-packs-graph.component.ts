import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  IonContent,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonGrid,
  IonRow,
  IonCol,
  IonSpinner,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonIcon,
  IonBadge,
  IonRefresher,
  IonRefresherContent,
  IonChip
} from '@ionic/angular/standalone';
import { RefresherCustomEvent } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { addIcons } from 'ionicons';
import {
  walletOutline,
  cubeOutline,
  trendingUpOutline,
  cardOutline,
  trophyOutline,
  cashOutline,
  flashOutline,
  alertCircleOutline,
  refreshOutline
} from 'ionicons/icons';
import { AdminStatsService, PackStats } from '../../services/admin-stats.service';

interface MetricTile {
  label: string;
  value: string;
  helper: string;
  icon: string;
}

interface LeaderboardCard {
  title: string;
  packName: string;
  metricLabel: string;
  metricValue: string;
  icon: string;
}

interface RevenueDistributionRow {
  label: string;
  value: string;
  share: number;
  color: string;
}

type PackCardView = PackStats & {
  revenueShare: number;
  soldShare: number;
  lastSaleLabel: string;
  accent: string;
};

type NumericMetricKey = keyof Pick<
  PackStats,
  'totalSold' | 'totalRevenue' | 'averagePrice' | 'conversionRate'
>;

@Component({
  selector: 'app-stats-packs-graph',
  templateUrl: './stats-packs-graph.component.html',
  styleUrls: ['./stats-packs-graph.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonContent,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonGrid,
    IonRow,
    IonCol,
    IonSpinner,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonIcon,
    IonBadge,
    IonRefresher,
    IonRefresherContent,
    IonChip
  ]
})
export class StatsPacksGraphComponent implements OnInit {
  isLoading = false;
  hasError = false;
  usingFallback = false;

  packs: PackStats[] = [];
  metrics: MetricTile[] = [];
  leaderboard: LeaderboardCard[] = [];
  revenueDistribution: RevenueDistributionRow[] = [];
  packCards: PackCardView[] = [];

  totalRevenue = 0;
  totalSold = 0;

  private readonly palette = ['#e7bf87', '#5c8df6', '#44d28b', '#ff8a65', '#c883ff'];

  private readonly fallbackPacks: PackStats[] = [
    {
      packId: 1,
      packName: 'Pack Gold',
      packType: 'N3',
      totalSold: 120,
      totalRevenue: 320000,
      averagePrice: 289,
      conversionRate: 2.8,
      lastSaleDate: '2025-10-01'
    },
    {
      packId: 2,
      packName: 'Pack Silver',
      packType: 'N2',
      totalSold: 96,
      totalRevenue: 196000,
      averagePrice: 199,
      conversionRate: 2.3,
      lastSaleDate: '2025-09-30'
    },
    {
      packId: 3,
      packName: 'Pack Bronze',
      packType: 'N1',
      totalSold: 78,
      totalRevenue: 101000,
      averagePrice: 129,
      conversionRate: 1.9,
      lastSaleDate: '2025-09-28'
    }
  ];

  constructor(private readonly adminStats: AdminStatsService) {
    addIcons({
      'wallet-outline': walletOutline,
      'cube-outline': cubeOutline,
      'trending-up-outline': trendingUpOutline,
      'card-outline': cardOutline,
      'trophy-outline': trophyOutline,
      'cash-outline': cashOutline,
      'flash-outline': flashOutline,
      'alert-circle-outline': alertCircleOutline,
      'refresh-outline': refreshOutline
    });
  }

  ngOnInit(): void {
    void this.load();
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.load();
    event.target.complete();
  }

  trackByLabel(_: number, item: { label?: string; title?: string }): string {
    return item.label ?? item.title ?? '';
  }

  trackByPack(_: number, item: PackCardView): number {
    return item.packId;
  }

  formatNumber(value: number): string {
    if (!Number.isFinite(value)) {
      return '0';
    }
    return new Intl.NumberFormat('fr-FR').format(value);
  }

  formatCurrency(value: number): string {
    if (!Number.isFinite(value)) {
      return '0';
    }
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(value);
  }

  formatPercent(value: number, fractionDigits = 1): string {
    if (!Number.isFinite(value)) {
      return '0 %';
    }
    return `${new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits
    }).format(value)} %`;
  }

  private async load(): Promise<void> {
    this.isLoading = true;
    this.hasError = false;
    this.usingFallback = false;

    try {
      const response = await firstValueFrom(this.adminStats.getPacksStats());
      this.packs = Array.isArray(response) ? response.filter(Boolean) : [];

      if (!this.packs.length) {
        this.packs = [...this.fallbackPacks];
        this.usingFallback = true;
      }
    } catch (error) {
      console.error('Failed to load pack statistics', error);
      this.hasError = true;
      this.packs = [...this.fallbackPacks];
      this.usingFallback = true;
    } finally {
      this.buildViewModel();
      this.isLoading = false;
    }
  }

  private buildViewModel(): void {
    if (!this.packs.length) {
      this.metrics = [];
      this.leaderboard = [];
      this.revenueDistribution = [];
      this.packCards = [];
      this.totalRevenue = 0;
      this.totalSold = 0;
      return;
    }

    this.totalRevenue = this.packs.reduce((sum, pack) => sum + (pack.totalRevenue ?? 0), 0);
    this.totalSold = this.packs.reduce((sum, pack) => sum + (pack.totalSold ?? 0), 0);

    const totalConversion = this.packs.reduce((sum, pack) => sum + (pack.conversionRate ?? 0), 0);
    const totalTicket = this.packs.reduce((sum, pack) => sum + (pack.averagePrice ?? 0), 0);

    const avgConversion = this.packs.length ? totalConversion / this.packs.length : 0;
    const avgTicket = this.packs.length ? totalTicket / this.packs.length : 0;

    this.metrics = [
      {
        label: 'Revenu total',
        value: this.formatCurrency(this.totalRevenue),
        helper: 'Tous les packs',
        icon: 'wallet-outline'
      },
      {
        label: 'Packs vendus',
        value: this.formatNumber(this.totalSold),
        helper: 'Volume cumule',
        icon: 'cube-outline'
      },
      {
        label: 'Conversion moyenne',
        value: this.formatPercent(avgConversion),
        helper: 'Taux moyen',
        icon: 'trending-up-outline'
      },
      {
        label: 'Ticket moyen',
        value: this.formatCurrency(avgTicket),
        helper: 'Panier moyen',
        icon: 'card-outline'
      }
    ];

    const bestSeller = this.getBestByMetric('totalSold');
    const highestRevenue = this.getBestByMetric('totalRevenue');
    const bestConversion = this.getBestByMetric('conversionRate');

    this.leaderboard = [
      {
        title: 'Meilleur vendeur',
        packName: bestSeller?.packName ?? 'Aucun pack',
        metricLabel: 'Ventes',
        metricValue: this.formatNumber(bestSeller?.totalSold ?? 0),
        icon: 'trophy-outline'
      },
      {
        title: 'Revenu leader',
        packName: highestRevenue?.packName ?? 'Aucun pack',
        metricLabel: 'Chiffre',
        metricValue: this.formatCurrency(highestRevenue?.totalRevenue ?? 0),
        icon: 'cash-outline'
      },
      {
        title: 'Conversion rapide',
        packName: bestConversion?.packName ?? 'Aucun pack',
        metricLabel: 'Taux',
        metricValue: this.formatPercent(bestConversion?.conversionRate ?? 0),
        icon: 'flash-outline'
      }
    ];

    this.revenueDistribution = this.packs
      .map((pack, index) => {
        const share = this.totalRevenue
          ? Math.round(((pack.totalRevenue ?? 0) / this.totalRevenue) * 1000) / 10
          : 0;

        return {
          label: pack.packName,
          value: this.formatCurrency(pack.totalRevenue ?? 0),
          share,
          color: this.palette[index % this.palette.length]
        };
      })
      .sort((a, b) => b.share - a.share);

    this.packCards = this.packs
      .map((pack, index) => {
        const revenueShare = this.totalRevenue
          ? Math.round(((pack.totalRevenue ?? 0) / this.totalRevenue) * 1000) / 10
          : 0;
        const soldShare = this.totalSold
          ? Math.round(((pack.totalSold ?? 0) / this.totalSold) * 1000) / 10
          : 0;

        return {
          ...pack,
          revenueShare,
          soldShare,
          lastSaleLabel: this.getLastSaleLabel(pack),
          accent: this.palette[index % this.palette.length]
        };
      })
      .sort((a, b) => (b.totalRevenue ?? 0) - (a.totalRevenue ?? 0));
  }

  private getBestByMetric(metric: NumericMetricKey): PackStats | undefined {
    if (!this.packs.length) {
      return undefined;
    }

    return this.packs.reduce<PackStats>((best, current) => {
      const bestValue = best[metric] ?? 0;
      const currentValue = current[metric] ?? 0;
      return currentValue > bestValue ? current : best;
    }, this.packs[0]);
  }

  private getLastSaleLabel(pack: PackStats): string {
    if (!pack.lastSaleDate) {
      return 'Aucune vente recente';
    }

    const saleDate = new Date(pack.lastSaleDate);
    if (Number.isNaN(saleDate.getTime())) {
      return 'Derniere vente inconnue';
    }

    const now = new Date();
    const diffMs = now.getTime() - saleDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return 'Derniere vente aujourd hui';
    }

    if (diffDays === 1) {
      return 'Il y a 1 jour';
    }

    if (diffDays < 7) {
      return `Il y a ${diffDays} jours`;
    }

    const diffWeeks = Math.floor(diffDays / 7);
    if (diffWeeks === 1) {
      return 'Il y a 1 semaine';
    }

    return `Il y a ${diffWeeks} semaines`;
  }
}
