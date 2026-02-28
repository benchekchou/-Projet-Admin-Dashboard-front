import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController, ToastController } from '@ionic/angular';

import {
  IonContent,
  IonButton,
  IonIcon,
  IonBadge,
  IonChip,
  IonSpinner,
  IonToast,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import {
  add,
  create,
  eye,
  power,
  powerOutline,
  search,
  cubeOutline,
  arrowUpOutline,
  arrowDownOutline,
  removeOutline
} from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AdminPacksService } from '../../services/admin-packs.service';
import { AdminStatsService } from '../../services/admin-stats.service';
import { Pack } from '../../models/pack.model';
import { PackStateService } from '../../services/pack-state.service';
import { PermissionService } from '../../../../core/services/permission.service';


@Component({
  selector: 'app-pack-list',
  templateUrl: './pack-list.component.html',
  styleUrls: ['./pack-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonBadge,
    IonChip,
    IonSpinner,
    IonToast,
    IonRefresher,
    IonRefresherContent,
  ]
})
export class PackListComponent implements OnInit {
  packs: Pack[] = [];
  filteredPacks: Pack[] = [];
  pagedPacks: Pack[] = [];

  isLoading = false;
  searchTerm = '';
  filterType = 'all';
  currentPage = 1;
  pageSize = 5;
  totalPages = 1;

  sortField: 'name' | 'type' | 'price_usd' | 'price_eth' | 'stock' | 'bonus' | 'created_at' | 'updated_at' | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';

  toastMessage = '';

  private searchDebounceTimer: any;
  canManagePacks = false;

  constructor(
    private alertController: AlertController,
    private adminPacksService: AdminPacksService,
    private router: Router,
    private packStateService: PackStateService,
    private adminStatsService: AdminStatsService,
    private toastController: ToastController,
    private permissionService: PermissionService,
  ) {
    addIcons({
      search,
      eye,
      create,
      cubeOutline,
      add,
      power,
      powerOutline,
      arrowUpOutline,
      arrowDownOutline,
      removeOutline
    });
  }
  private async presentToast(message: string, color: 'success' | 'danger' = 'success') {
    const t = await this.toastController.create({ message, duration: 2500, color });
    await t.present();
  }

  private async setPackActive(pack: Pack, nextActive: boolean) {
    if (!this.canManagePacks) {
      return;
    }
    try {
      await firstValueFrom(this.adminPacksService.togglePackStatus(pack.id, nextActive));

      this.packs = this.packs.map(p => p.id === pack.id ? { ...p, is_active: nextActive } : p);
      this.filteredPacks = this.filteredPacks.map(p => p.id === pack.id ? { ...p, is_active: nextActive } : p);
      this.updatePagination();

      this.packStateService.updatePackStatus(pack.id, nextActive);
      await this.presentToast(`Pack ${nextActive ? 'activé' : 'désactivé'} avec succès`, 'success');
    } catch (error) {
      console.error('Error updating pack status:', error);
      await this.presentToast(`Erreur lors de la ${nextActive ? 'activation' : 'désactivation'}`, 'danger');
    }
  }


  ngOnInit() {
    this.canManagePacks = this.permissionService.can('packs.manage');
    this.loadPacks();
  }

  async loadPacks() {
    this.isLoading = true;
    try {
      const response = await firstValueFrom(this.adminPacksService.getPacksList());
      this.packs = response.data;
      this.filterPacks();
    } catch (error) {
      console.error('Error loading packs:', error);
      this.showToast('Erreur lors du chargement des packs');
    } finally {
      this.isLoading = false;
    }
  }

  // ✅ Confirmation AVANT toggle
  async confirmTogglePackStatus(pack: Pack, event?: Event) {
    if (!this.canManagePacks) {
      return;
    }
    event?.preventDefault();
    console.log('confirmTogglePackStatus called for pack:', pack);

    const action = pack.is_active ? 'désactiver' : 'activer';

    const alert = await this.alertController.create({
        header: 'Confirmation',
        message: `Voulez-vous vraiment ${action} le pack <b>${pack.name}</b> ?`,
        buttons: [
            {
                text: 'Annuler',
                role: 'cancel',
            },
            {
                text: 'Confirmer',
                handler: () => {
                    this.togglePackStatus(pack);
                },
            },
        ],
    });

    await alert.present();
    console.log('Alert presented');
  }

  // ✅ Action toggle avec alerte de confirmation
  async togglePackStatus(pack: Pack) {
    if (!this.canManagePacks) {
      return;
    }
    const action = pack.is_active ? 'désactiver' : 'activer';
    const actionTitle = pack.is_active ? 'Désactiver' : 'Activer';

    const alert = await this.alertController.create({
      header: `${actionTitle} le Pack`,
      message: `Êtes-vous sûr de vouloir ${action} le pack "${pack.name}" ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: actionTitle,
          handler: async () => {
            try {
              const next = !pack.is_active;
              await this.setPackActive(pack, next);
            } catch (error) {
              console.error('Error toggling pack status:', error);
              await this.presentToast('Erreur lors de la modification du statut', 'danger');
            }
          }
        }
      ]
    });

    await alert.present();
  }

  // ✅ Méthode spécifique pour activer
  // async activatePack(pack: Pack) {
  //   const alert = await this.alertController.create({
  //     header: 'Activer le Pack',
  //     message: `Êtes-vous sûr de vouloir activer le pack "${pack.name}" ?`,
  //     buttons: [
  //       {
  //         text: 'Annuler',
  //         role: 'cancel',
  //         cssClass: 'secondary'
  //       },
  //       {
  //         text: 'Activer',
  //         handler: async () => {
  //           try {

  //             // 1. D'abord, activer sur le backend
  //             const activateResult = await firstValueFrom(
  //               this.adminPacksService.activatePack(pack.id)
  //             );

  //             // 2. Ensuite, récupérer le statut mis à jour via getPacksByIdController
  //             const updated = await firstValueFrom(
  //               this.adminPacksService.getPackDetails(pack.id)
  //             );

  //             // Mise à jour avec la réponse du serveur
  //             pack.is_active = Boolean(updated.is_active);


  //             // Forcer la mise à jour de tous les packs avec le même ID
  //             this.packs.forEach(p => {
  //               if (p.id === pack.id) {
  //                 p.is_active = pack.is_active;
  //               }
  //             });

  //             // Rafraîchir la liste filtrée
  //             this.filterPacks();

  //             // Synchroniser avec le service
  //             this.packStateService.updatePack(pack);
  //             this.packStateService.updatePackStatus(pack.id, pack.is_active);

  //             // Mettre à jour les statistiques pour l'activation
  //             await this.updateStats();

  //             this.showToast('Pack activé avec succès');
  //           } catch (error) {
  //             console.error('Error activating pack:', error);
  //             // Restaurer le statut en cas d'erreur
  //             pack.is_active = false;
  //             this.filterPacks();
  //             this.showToast('Erreur lors de l\'activation');
  //           }
  //         }
  //       }
  //     ]
  //   });

  //   await alert.present();
  // }

  // ✅ Méthode spécifique pour désactiver
  // async deactivatePack(pack: Pack) {
  //   const alert = await this.alertController.create({
  //     header: 'Désactiver le Pack',
  //     message: `Êtes-vous sûr de vouloir désactiver le pack "${pack.name}" ?`,
  //     buttons: [
  //       {
  //         text: 'Annuler',
  //         role: 'cancel',
  //         cssClass: 'secondary'
  //       },
  //       {
  //         text: 'Désactiver',
  //         handler: async () => {
  //           try {
  //             console.log(`🔄 Désactivation - Pack ${pack.id}: ${pack.is_active ? 'actif' : 'inactif'}`);

  //             // 1. D'abord, désactiver sur le backend
  //             const deactivateResult = await firstValueFrom(
  //               this.adminPacksService.deactivatePack(pack.id)
  //             );
  //             console.log(`🔄 Désactivation backend terminée:`, deactivateResult);

  //             // 2. Ensuite, récupérer le statut mis à jour via getPacksByIdController
  //             const updated = await firstValueFrom(
  //               this.adminPacksService.getPackDetails(pack.id)
  //             );
  //             console.log(`🔄 Pack récupéré via getPacksByIdController:`, updated);

  //             // Mise à jour avec la réponse du serveur
  //             pack.is_active = Boolean(updated.is_active);


  //             // Forcer la mise à jour de tous les packs avec le même ID (immutabilité)
  //             this.packs = this.packs.map(p => (
  //               p.id === pack.id ? { ...p, is_active: pack.is_active } : p
  //             ));

  //             // Rafraîchir la liste filtrée
  //             this.filterPacks();

  //             // Synchroniser avec le service
  //             this.packStateService.updatePack(pack);
  //             this.packStateService.updatePackStatus(pack.id, pack.is_active);

  //             // Mettre à jour les statistiques pour la désactivation
  //             console.log(`📊 Pack désactivé - Mise à jour des statistiques`);
  //             await this.updateStats();

  //             this.showToast('Pack désactivé avec succès');
  //           } catch (error) {
  //             console.error('Error deactivating pack:', error);
  //             // Restaurer le statut en cas d'erreur
  //             pack.is_active = true;
  //             this.filterPacks();
  //             this.showToast('Erreur lors de la désactivation');
  //           }
  //         }
  //       }
  //     ]
  //   });

  //   await alert.present();
  // }

  // ================= Filters & Search =================
  filterPacks() {
    this.filteredPacks = this.packs.filter(pack => {
      const matchesSearch =
        pack.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (pack.description ?? '').toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesType = this.filterType === 'all' || pack.type === this.filterType;
      return matchesSearch && matchesType;
    });

    this.currentPage = 1;
    this.applySort();
    this.updatePagination();
  }

  search(value: string) {
    this.searchTerm = value || '';
    this.filterPacks();
  }

  onSearchChange(event: any) {
    const value = event?.target?.value ?? '';
    this.searchTerm = value;
    if (this.searchDebounceTimer) clearTimeout(this.searchDebounceTimer);

    this.searchDebounceTimer = setTimeout(() => {
      this.filterPacks();
    }, 300);
  }

  // ================= Utilitaires =================
  // Convertir booléen en texte (Active/Inactive)
  getStatusText(isActive: boolean): string {
    // console.log(`🔍 getStatusText - Valeur reçue:`, isActive, typeof isActive);
    const result = isActive === true ? 'Actif' : 'Inactif';
    // console.log(`🔍 getStatusText - Résultat:`, result);
    return result;
  }

  // Convertir nombre en booléen
  getStatusBoolean(status: number): boolean {
    return status === 1;
  }

  // Mettre à jour les statistiques après changement de statut
  async updateStats() {
    try {
      console.log(`📊 Mise à jour des statistiques...`);

      // Récupérer les statistiques mises à jour
      const statsOverview = await firstValueFrom(
        this.adminStatsService.getStatsOverviewData()
      );

      const packsStats = await firstValueFrom(
        this.adminStatsService.getPacksStats()
      );

      console.log(`📊 Statistiques mises à jour:`, {
        overview: statsOverview,
        packs: packsStats
      });

      // Ici vous pouvez émettre un événement ou mettre à jour un service de state
      // pour notifier les autres composants que les statistiques ont changé

    } catch (error) {
      console.error('Erreur lors de la mise à jour des statistiques:', error);
    }
  }

  // ================= Navigation =================
  async refresh(event: any) {
    await this.loadPacks();
    event.target.complete();
  }

  viewPack(pack: Pack) {
    // console.log(`👁️ Navigation vers pack ${pack.id}:`, pack);
    // Mettre à jour le pack dans le service de state
    this.packStateService.updatePack(pack);
    // console.log(`✅ Pack ${pack.id} stocké dans le service`);
    this.router.navigate(['/admin/pack-contents'], { state: { pack } });
  }

  editPack(pack: Pack) {
    if (!this.canManagePacks) {
      return;
    }
    this.router.navigate(['/admin/packs/form'], { queryParams: { id: pack.id } });
  }

  createNewPack() {
    if (!this.canManagePacks) {
      return;
    }
    this.router.navigate(['admin/packs/form']);
  }

  // ================= Helpers =================
  getPackTypeColor(type: string): string {
    switch (type) {
      case 'bronze': return 'warning';
      case 'silver': return 'medium';
      case 'gold': return 'tertiary';
      case 'N1': return 'primary';
      case 'N2': return 'secondary';
      case 'N3': return 'tertiary';
      default: return 'medium';
    }
  }

  formatPrice(priceUsd: string | number | null | undefined): string {
    const safeNum = Number(priceUsd ?? 0);
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' })
      .format(Number.isFinite(safeNum) ? safeNum : 0);
  }

  formatEth(priceEth: string | number | null | undefined): string {
    if (priceEth === null || priceEth === undefined || priceEth === '') return 'N/A';
    const num = typeof priceEth === 'number'
      ? priceEth
      : Number(String(priceEth).replace(/[^0-9.,-]/g, '').replace(',', '.'));
    if (!Number.isFinite(num)) return 'N/A';
    return `${num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 8 })} ETH`;
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return 'remove-outline';
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  // ================= Sorting =================
  onSort(field: typeof this.sortField) {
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

    const getValue = (pack: Pack) => {
      switch (this.sortField) {
        case 'name': return pack.name.toLowerCase();
        case 'type': return pack.type.toLowerCase();
        case 'price_usd': return Number(pack.price_usd) || 0;
        case 'price_eth': return Number(pack.price_eth) || 0;
        case 'stock': return pack.limited_quantity == null ? -1 : pack.limited_quantity;
        case 'bonus': return pack.bonus_threshold ? 1 : 0;
        case 'created_at': return new Date(pack.created_at).getTime();
        case 'updated_at': return new Date(pack.updated_at).getTime();
        default: return 0;
      }
    };

    this.filteredPacks = [...this.filteredPacks].sort((a, b) => {
      const va = getValue(a);
      const vb = getValue(b);
      if (va < vb) return -1 * dir;
      if (va > vb) return 1 * dir;
      return 0;
    });
  }

  // ================= Pagination =================
  updatePagination() {
    this.totalPages = Math.max(1, Math.ceil(this.filteredPacks.length / this.pageSize));
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedPacks = this.filteredPacks.slice(start, end);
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

    return Array.from(new Set(pages));
  }

  // ================= Toast =================
  showToast(message: string) {
    this.toastMessage = message;
  }
}

