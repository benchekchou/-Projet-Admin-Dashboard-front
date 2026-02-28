import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Slot } from '../../models/slot.model';
import { CommonModule } from '@angular/common';
import {
  // IonHeader,
  // IonToolbar,
  // IonTitle,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonIcon,
  IonBadge,
  IonButton,
  IonToast,
  IonChip,
} from '@ionic/angular/standalone';
import { SlotsService  } from '../../services/admin-slot.service'; // Ajout de l'import du service
import { ToastController, AlertController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowUpOutline, arrowDownOutline, removeOutline, search, power, powerOutline, create } from 'ionicons/icons';

@Component({
  selector: 'app-slot-list',
  templateUrl: './slot-list.component.html',
  styleUrls: ['./slot-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonIcon,
    IonBadge,
    IonButton,
    IonToast,
    IonChip,
  ],
})
export class SlotListComponent implements OnInit {
  slots: Slot[] = [];
  filteredSlots: Slot[] = [];
  pagedSlots: Slot[] = [];
  isLoading = false;
  toastMessage = '';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 0;

  // Sorting
  sortBy: keyof Slot = 'created_at';
  sortOrder: 'asc' | 'desc' = 'desc';

  // Search
  searchTerm = '';

  constructor(
    private router: Router,
    private slotService: SlotsService, // Injection du service
    private toastController: ToastController,
    private alertController: AlertController
  ) {
    addIcons({
      arrowUpOutline,
      arrowDownOutline,
      removeOutline,
      search,
      power,
      powerOutline,
      create
    });
  }
  private async presentToast(message: string, color: 'success' | 'danger' = 'success') {
    const t = await this.toastController.create({ message, duration: 2500, color });
    await t.present();
  }

  private async setSlotActive(slot: Slot, nextActive: boolean) {
    try {
      await this.slotService.toggleSlotStatus(slot.id, nextActive).toPromise();
      this.slots = this.slots.map(s => s.id === slot.id ? { ...s, is_active: nextActive, updated_at: new Date().toISOString() } : s);
      this.applyFiltersAndSort();
      await this.presentToast(`Slot ${ nextActive ? 'activé' : 'désactivé' } avec succès`, 'success');
    } catch (error) {
      console.error('Erreur lors de la modification du statut du slot:', error);
      await this.presentToast(`Erreur lors de la ${ nextActive ? 'activation' : 'désactivation' }`, 'danger');
    }
  }

  ngOnInit() {
    this.loadSlots();
  }

  async loadSlots() {
    try {
      this.isLoading = true;

      // Utilisation du vrai service
      interface SlotListResponse {
        success: boolean;
        data: Slot[];
        message?: string;
      }

      interface SlotListError {
        message?: string;
      }

      this.slotService.getList().subscribe({
        next: (response: SlotListResponse) => {
          if (response.success) {
            this.slots = response.data;
            this.applyFiltersAndSort();
          } else {
            console.error('Erreur API:', response.message);
            this.toastMessage = response.message || 'Erreur lors du chargement des slots';
          }
        },
        error: (error: SlotListError) => {
          console.error('Erreur lors du chargement des slots:', error);
          this.toastMessage = 'Erreur lors du chargement des slots';

          // Fallback avec données de test en cas d'erreur
          this.slots = [];
          this.applyFiltersAndSort();
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });

    } catch (error) {
      console.error('Erreur lors du chargement des slots:', error);
      this.toastMessage = 'Erreur lors du chargement des slots';
      this.isLoading = false;
    }
  }
  createNewSlot() {
    this.router.navigate(['/admin/slots/add']);
  }

  search(term: string) {
    this.searchTerm = term.toLowerCase();
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }


  onSearchChange(event: any) {
    const term = event.target.value.toLowerCase();
    if (term.length === 0) {
      this.searchTerm = '';
      this.applyFiltersAndSort();
    }
  }

  applyFiltersAndSort() {
    // Filtrage
    this.filteredSlots = this.slots.filter(
      (slot) =>
        slot.name.toLowerCase().includes(this.searchTerm) ||
        slot.level.toString().includes(this.searchTerm) ||
        slot.base_price_usd.includes(this.searchTerm)
    );

    // Tri
    this.filteredSlots.sort((a, b) => {
      let aValue: any = a[this.sortBy];
      let bValue: any = b[this.sortBy];

      if (this.sortBy === 'level') {
        aValue = Number(aValue);
        bValue = Number(bValue);
      } else if (this.sortBy === 'base_price_usd') {
        aValue = parseFloat(aValue);
        bValue = parseFloat(bValue);
      } else if (this.sortBy === 'created_at' || this.sortBy === 'updated_at') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (aValue < bValue) return this.sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    this.updatePagination();
  }

  onSort(field: keyof Slot) {
    if (this.sortBy === field) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortOrder = 'asc';
    }
    this.applyFiltersAndSort();
  }

  getSortIcon(field: keyof Slot): string {
    if (this.sortBy !== field) return 'remove-outline';
    return this.sortOrder === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredSlots.length / this.itemsPerPage);
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.pagedSlots = this.filteredSlots.slice(startIndex, endIndex);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getPages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  // createNewSlot() {
  //   this.router.navigate(['/admin/slots/create']);
  // }

  editSlot(slot: Slot) {
    this.router.navigate(['/admin/slots', slot.id, 'update'], { state: { slot } });
  }
  async toggleSlotStatus(slot: Slot) {
    const action = slot.is_active ? 'désactiver' : 'activer';
    const actionTitle = slot.is_active ? 'Désactiver' : 'Activer';

    const alert = await this.alertController.create({
      header: `${actionTitle} le Slot`,
      message: `Êtes-vous sûr de vouloir ${action} le slot "${slot.name}" ?`,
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
              const next = !slot.is_active;
              await this.setSlotActive(slot, next);
            } catch (error) {
              console.error('Error toggling slot status:', error);
              await this.presentToast('Erreur lors de la modification du statut', 'danger');
            }
          }
        }
      ]
    });

    await alert.present();
  }
  getStatusText(isActive: boolean): string {
    // console.log(`🔍 getStatusText - Valeur reçue:`, isActive, typeof isActive);
    const result = isActive === true ? 'Actif' : 'Inactif';
    // console.log(`🔍 getStatusText - Résultat:`, result);
    return result;
  }

  // async toggleSlotStatus(slot: Slot) {
  //   const next = !slot.is_active;
  //   await this.setSlotActive(slot, next);
  // }

  formatPrice(price: string): string {
    const numPrice = parseFloat(price);
    return `$${numPrice.toFixed(2)}`;
  }

  async refresh(event: any) {
    await this.loadSlots();
    event.target.complete();
  }
}
