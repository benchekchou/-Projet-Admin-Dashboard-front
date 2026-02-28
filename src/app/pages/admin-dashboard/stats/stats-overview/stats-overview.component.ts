import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import{StatsOverviewData}from '../../models/stats.model';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonButton
} from '@ionic/angular/standalone';
import {
  peopleOutline,
  cubeOutline,
  giftOutline,
  walletOutline,
  trophyOutline,
  timeOutline,
  refreshOutline, trendingUpOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { AdminStatsService } from '../../services/admin-stats.service';

@Component({
  selector: 'app-stats-overview',
  templateUrl: './stats-overview.component.html',
  styleUrls: ['./stats-overview.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,

    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonSpinner,
    IonRefresher,
    IonRefresherContent
  ]
})
export class StatsOverviewComponent implements OnInit {
  stats: StatsOverviewData | null = null;
  isLoading = false;

  // Données statiques pour la démonstration
  mockStats: StatsOverviewData = {
    totalUsers: 1245,
    totalSlots: 1500,
    totalPacks: 25,
    packsAcheter: 532,
    slotsAcheter: 1500,
    nftsMinter: 120,
    totalNFTs: 120,
    revenue: {
      usd: 12450,
      eth: 5.5
    }

  };

  // 📌 Tableau de configuration des cartes
  statCards: any[] = [];

  constructor(private adminStatsService: AdminStatsService, private router: Router) {
    addIcons({trendingUpOutline,peopleOutline,trophyOutline,refreshOutline,cubeOutline,giftOutline,walletOutline,timeOutline});
  }

  ngOnInit() {
    this.loadStats();
  }

  async loadStats() {
    this.isLoading = true;
    try {
       const res = await this.adminStatsService.getStatsOverviewData().toPromise();
    if (res?.success) {
      this.stats = res.data; // ✅ utiliser la data du backend
    }    } catch (error) {
      console.error('Error loading stats:', error);
      this.stats = this.mockStats;
    } finally {
      if (this.stats) {
        this.initStatCards(); // mettre à jour les cartes dynamiquement
      }
      this.isLoading = false;
    }
  }

  // 📌 Construire les cartes une fois les stats chargées
  initStatCards() {
    this.statCards = [
      {
        title: 'Utilisateurs',
        icon: 'people-outline',
        value: this.formatNumber(this.stats!.totalUsers),
        details: [
          { label: 'Actifs', value: this.formatNumber(this.stats!.totalUsers) },
          { label: 'Bloqués', value: this.formatNumber(this.stats!.totalUsers) }
        ],
        cssClass: 'users-card'
      },
      {
        title: 'Packs',
        icon: 'cube-outline',
        value: this.formatNumber(this.stats!.totalSlots),
        details: [
          { label: 'Total Packs', value: this.formatNumber(this.stats!.totalPacks) },
          { label: 'Actifs', value: this.formatNumber(this.stats!.totalPacks) }
        ],
        cssClass: 'packs-card'
      },
      {
        title: 'Revenus',
        icon: 'wallet-outline',
        value: this.formatCurrency(this.stats!.revenue.usd),
        details: [
          { label: 'Packs vendus', value: this.formatNumber(this.stats!.totalPacks) },
          { label: 'Moy. par pack', value: this.formatCurrency(this.stats!.nftsMinter / this.stats!.slotsAcheter) }
        ],
        cssClass: 'revenue-card'
      },
      {
        title: 'NFTs Mintés',
        icon: 'trophy-outline',
        value: this.formatNumber(this.stats!.packsAcheter),
        details: [
          { label: 'Récompenses', value: this.formatNumber(this.stats!.nftsMinter) },
          { label: 'Ratio NFT/Pack', value: (this.stats!.packsAcheter / this.stats!.totalPacks).toFixed(1) }
        ],
        cssClass: 'nfts-card'
      },
      {
        title: 'Accès Anticipé',
        icon: 'gift-outline',
        value: this.formatNumber(this.stats!.nftsMinter),
        details: [
          { label: '% du total', value: ((this.stats!.nftsMinter / this.stats!.totalUsers) * 100).toFixed(1) + '%' },
          { label: 'Statut', value: '✅ Actif' }
        ],
        cssClass: 'early-access-card'
      },
      {
        title: 'Dernière MAJ',
        icon: 'time-outline',
        value: this.formatDate(Date.now().toString()),
        details: [
          { label: 'Source', value: 'Auto-sync' },
          { label: 'Statut', value: '✅ À jour' }
        ],
        cssClass: 'last-updated-card'
      }
    ];
  }

  async refresh(event: any) {
    await this.loadStats();
    event.target.complete();
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(value);
  }
  onCardClick(card: any) {
  console.log('Carte cliquée:', card);

  // Exemple : navigation conditionnelle
  switch (card.title) {
    case 'Utilisateurs':
       this.router.navigate(['/admin/users']);
      break;
    case 'Packs':
      this.router.navigate(['admin/stats/packs']);
      break;
    case 'Revenus':
      this.router.navigate(['admin/stats/packs-graph']);
      break;
    default:
      console.log('Pas de route associée');
  }
}


  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
