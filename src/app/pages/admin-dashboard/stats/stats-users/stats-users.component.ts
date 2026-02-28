import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline, 
  arrowBackOutline,
  searchOutline,
  downloadOutline,
  trophyOutline,
  starOutline,
  timeOutline,
  eyeOutline
} from 'ionicons/icons';

interface UserStats {
  id: number;
  userName: string;
  email: string;
  packsBought: number;
  slotsOwned: number;
  nftsOwned: number;
  access: 'Early' | 'Regular' | 'VIP';
  totalSpent: number;
  registrationDate: Date;
  lastActive: Date;
  avatar?: string;
}

@Component({
  selector: 'app-stats-users',
  templateUrl: './stats-users.component.html',
  styleUrls: ['./stats-users.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule]
})
export class StatsUsersComponent implements OnInit {
  
  usersStats: UserStats[] = [];
  filteredUsers: UserStats[] = [];
  searchTerm: string = '';
  selectedFilter: string = 'all';

  // Computed properties for template
  get totalUsers(): number {
    return this.usersStats.length;
  }

  get totalPacksSold(): number {
    return this.usersStats.reduce((sum, user) => sum + user.packsBought, 0);
  }

  get totalRevenue(): number {
    return this.usersStats.reduce((sum, user) => sum + user.totalSpent, 0);
  }
  
  constructor() {
    addIcons({
      personCircleOutline,
      arrowBackOutline,
      searchOutline,
      downloadOutline,
      trophyOutline,
      starOutline,
      timeOutline,
      eyeOutline
    });
  }

  ngOnInit() {
    this.loadUsersStats();
  }

  loadUsersStats() {
    // Mock data - replace with actual service call
    this.usersStats = [
      {
        id: 1,
        userName: 'AlexCrypto',
        email: 'alex@example.com',
        packsBought: 12,
        slotsOwned: 6,
        nftsOwned: 2,
        access: 'Early',
        totalSpent: 1250.00,
        registrationDate: new Date('2024-01-15'),
        lastActive: new Date('2024-09-20')
      },
      {
        id: 2,
        userName: 'SarahDigital',
        email: 'sarah@example.com',
        packsBought: 8,
        slotsOwned: 4,
        nftsOwned: 1,
        access: 'Regular',
        totalSpent: 890.00,
        registrationDate: new Date('2024-02-20'),
        lastActive: new Date('2024-09-19')
      },
      {
        id: 3,
        userName: 'MaxCollector',
        email: 'max@example.com',
        packsBought: 15,
        slotsOwned: 8,
        nftsOwned: 3,
        access: 'VIP',
        totalSpent: 2100.00,
        registrationDate: new Date('2023-12-10'),
        lastActive: new Date('2024-09-21')
      },
      {
        id: 4,
        userName: 'LuckyTrader',
        email: 'lucky@example.com',
        packsBought: 5,
        slotsOwned: 3,
        nftsOwned: 0,
        access: 'Early',
        totalSpent: 450.00,
        registrationDate: new Date('2024-03-05'),
        lastActive: new Date('2024-09-18')
      },
      {
        id: 5,
        userName: 'NftMaster',
        email: 'nftmaster@example.com',
        packsBought: 20,
        slotsOwned: 12,
        nftsOwned: 5,
        access: 'VIP',
        totalSpent: 3200.00,
        registrationDate: new Date('2023-11-01'),
        lastActive: new Date('2024-09-21')
      }
    ];
    
    this.filteredUsers = [...this.usersStats];
  }

  filterUsers(filter: string) {
    this.selectedFilter = filter;
    
    switch (filter) {
      case 'top_buyers':
        this.filteredUsers = this.usersStats
          .filter(user => user.packsBought >= 10)
          .sort((a, b) => b.totalSpent - a.totalSpent);
        break;
      case 'early_access':
        this.filteredUsers = this.usersStats.filter(user => user.access === 'Early');
        break;
      case 'vip':
        this.filteredUsers = this.usersStats.filter(user => user.access === 'VIP');
        break;
      case 'recent':
        this.filteredUsers = this.usersStats
          .sort((a, b) => b.lastActive.getTime() - a.lastActive.getTime());
        break;
      default:
        this.filteredUsers = [...this.usersStats];
    }
  }

  searchUsers() {
    if (!this.searchTerm.trim()) {
      this.filterUsers(this.selectedFilter);
      return;
    }

    this.filteredUsers = this.usersStats.filter(user =>
      user.userName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  onSearchChange(event: any) {
    this.searchTerm = event.target.value || '';
    this.searchUsers();
  }

  getAccessColor(access: string): string {
    switch (access) {
      case 'Early': return 'warning';
      case 'VIP': return 'success';
      default: return 'medium';
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  exportToCSV() {
    const headers = ['User Name', 'Email', 'Packs Bought', 'Slots Owned', 'NFTs Owned', 'Access', 'Total Spent', 'Registration Date'];
    const csvContent = [
      headers.join(','),
      ...this.filteredUsers.map(user => [
        user.userName,
        user.email,
        user.packsBought,
        user.slotsOwned,
        user.nftsOwned,
        user.access,
        user.totalSpent,
        this.formatDate(user.registrationDate)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'users-stats.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }

  viewUserDetails(user: UserStats) {
    // Navigate to user details or open modal
    console.log('View details for user:', user);
  }

  trackByUserId(index: number, user: UserStats): number {
    return user.id;
  }
}
