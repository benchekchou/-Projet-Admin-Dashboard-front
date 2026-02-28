import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonChip,
  IonBadge,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  search,
  add,
  create,
  trash,
  arrowUp,
  arrowDown,
  refresh,
  checkmarkCircle,
  imagesOutline
} from 'ionicons/icons';
import { MediaService } from '../../services/admin-media.service';
import { ApiResponse, MediaResponse } from '../../models/media.model';
import { routes } from 'src/app/app.routes';
import { Router } from '@angular/router';
import { PermissionService } from '../../../../core/services/permission.service';
// Interface pour les éléments du carrousel
interface CarouselItem {
  id: number;
  order: number;
  name: string;
  fileName: string;
  imagePath: string;
  fileSize: string;
  isActive: boolean;
  alt: string;
}

@Component({
  selector: 'app-carousel-list',
  templateUrl: './carousel-list.component.html',
  styleUrls: ['./carousel-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonChip,
    IonBadge,
    IonRefresher,
    IonRefresherContent
  ]
})
export class CarouselListComponent implements OnInit {

  // Données statiques pour le carrousel
  carouselItems: CarouselItem[] = [];
  filteredItems: CarouselItem[] = [];

  // Propriétés pour la recherche et le filtrage
  searchTerm: string = '';
  mediaService: MediaService;
  toastMessage: string = '';
  canManageMedia = false;


  constructor(
    mediaService: MediaService,
    private router: Router,
    private permissionService: PermissionService,
  ) {
    addIcons({
      search,
      add,
      create,
      trash,
      arrowUp,
      arrowDown,
      refresh,
      checkmarkCircle,
      imagesOutline
    });
    this.mediaService = mediaService;
  }

   loadCarousel() {
    this.mediaService.getCarousel().subscribe({
      next: (res: MediaResponse) => {
        if (res.success && res.medias) {
          this.carouselItems = res.medias
            .sort((a, b) => a.order_index - b.order_index) // tri par ordre
            .map((m, index) => {
              const resolvedName = this.resolveMediaName(m.name, m.url);
              return {
                id: m.id,
                order: m.order_index,
                name: resolvedName,
                fileName: this.deriveNameFromUrl(m.url),
                imagePath: m.url,
                fileSize: 'N/A', // ? compl?ter si ton backend renvoie la taille
                isActive: true,
                alt: resolvedName || `Slide ${index + 1}`
              };
            });

          this.filteredItems = [...this.carouselItems];
        }
      },
      error: (err) => {
        console.error('Erreur lors du chargement du carrousel', err);
      }
    });
  }


  ngOnInit() {
    this.canManageMedia = this.permissionService.can('media.upload');
    this.loadCarousel();
  }

  // Méthodes pour les actions
  searchItems() {
    if (!this.searchTerm.trim()) {
      this.filteredItems = [...this.carouselItems];
      return;
    }

    const query = this.searchTerm.toLowerCase();
    this.filteredItems = this.carouselItems.filter(item =>
      [item.name, item.fileName]
        .filter((value): value is string => !!value)
        .some(value => value.toLowerCase().includes(query))
    );
  }

  addNewSlide() {
    if (!this.canManageMedia) {
      return;
    }
    this.router.navigate(['admin/carousel/upload']);
    console.log('Ajouter nouvelle slide');
    // Logique pour ajouter une nouvelle slide
  }

  refresh(event: CustomEvent) {
    this.loadCarousel();
    setTimeout(() => event.detail.complete(), 600);
  }

  editSlide(item: any) {
    if (!this.canManageMedia) {
      return;
    }
    console.log('Modifier slide:', item);
    // Logique pour modifier une slide
  }

  moveUp(item: CarouselItem, list: CarouselItem[]) {
    if (!this.canManageMedia) {
      return;
    }
    const currentIndex = list.findIndex((i) => i.id === item.id);
    if (currentIndex <= 0) {
      console.log('🔸 L’élément est déjà tout en haut.');
      return;
    }

    const aboveItem = list[currentIndex - 1];

    // 🔁 Échanger les ordres localement
    const currentOrder = item.order;
    const newOrder = aboveItem.order;

    item.order = newOrder;
    aboveItem.order = currentOrder;

    // 🔹 Mettre à jour dans la BDD (type = 'image' car carousel)
    this.mediaService.updateMediaOrder(item.id, 'image', newOrder, item.name).subscribe({
      next: () => {
        console.log(`✅ ${item.name} déplacée vers le haut (ordre ${newOrder})`);
        this.toastMessage = 'Image déplacée vers le haut';
      },
      error: (err) => {
        console.error('❌ Erreur update ordre:', err);
        this.toastMessage = 'Erreur lors de la mise à jour';
      },
    });

    this.mediaService.updateMediaOrder(aboveItem.id, 'image', currentOrder, aboveItem.name).subscribe({
      next: () => console.log(`↕️ Échange réussi avec ${aboveItem.name}`),
      error: (err) => console.error('❌ Erreur update item du dessus:', err),
    });

    // 🔁 Mettre à jour l’ordre local pour affichage instantané
    list[currentIndex - 1] = item;
    list[currentIndex] = aboveItem;
  }



  moveDown(item: CarouselItem, list: CarouselItem[]) {
    if (!this.canManageMedia) {
      return;
    }
    const currentIndex = list.findIndex((i) => i.id === item.id);
    if (currentIndex === -1 || currentIndex >= list.length - 1) {
      console.log('🔸 L’élément est déjà tout en bas.');
      return;
    }

    const belowItem = list[currentIndex + 1];

    // 🔁 Échanger les ordres localement
    const currentOrder = item.order;
    const newOrder = belowItem.order;

    item.order = newOrder;
    belowItem.order = currentOrder;

    // 🔹 Mettre à jour dans la BDD
    this.mediaService.updateMediaOrder(item.id, 'image', newOrder, item.name).subscribe({
      next: () => {
        console.log(`✅ ${item.name} déplacée vers le bas (ordre ${newOrder})`);
        this.toastMessage = 'Image déplacée vers le bas';
      },
      error: (err) => {
        console.error('❌ Erreur update ordre (item):', err);
        this.toastMessage = 'Erreur lors de la mise à jour';
      },
    });

    this.mediaService.updateMediaOrder(belowItem.id, 'image', currentOrder, belowItem.name).subscribe({
      next: () => console.log(`↕️ Échange réussi avec ${belowItem.name}`),
      error: (err) => console.error('❌ Erreur update item du dessous:', err),
    });

    // 🔁 Réordonner localement la liste
    list[currentIndex] = belowItem;
    list[currentIndex + 1] = item;
  }

  deleteSlide(item: CarouselItem) {
    if (!this.canManageMedia || !item) {
      return;
    }

    const confirmation = confirm(
      `Etes-vous sur de vouloir supprimer "${item.name}" ?`,
    );
    if (!confirmation) {
      return;
    }

    this.mediaService.deleteMedia(item.id).subscribe({
      next: (response: ApiResponse) => {
        if (response && response.success === false) {
          this.toastMessage = response.message ?? 'Erreur lors de la suppression';
          return;
        }

        this.carouselItems = this.carouselItems.filter(
          (carouselItem) => carouselItem.id !== item.id,
        );
        this.searchItems();
        this.toastMessage = 'Image supprimee avec succes';
      },
      error: (err) => {
        console.error('Erreur lors de la suppression du media', err);
        this.toastMessage = 'Erreur lors de la suppression';
      },
    });
  }

  reorganizeSlides() {
    if (!this.canManageMedia) {
      return;
    }
    console.log('Réorganiser les slides');
    // Logique pour réorganiser
  }

  activateAllSlides() {
    if (!this.canManageMedia) {
      return;
    }
    console.log('Activer toutes les slides');
    this.carouselItems.forEach(item => item.isActive = true);
    this.filteredItems = [...this.carouselItems];
  }

  getStatusBadgeColor(isActive: boolean): string {
    return isActive ? 'success' : 'medium';
  }

  getStatusBadgeText(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }

  private resolveMediaName(name: string | undefined, url: string | undefined): string {
    const trimmed = name?.trim();
    if (trimmed) {
      return trimmed;
    }
    return this.deriveNameFromUrl(url);
  }

  private deriveNameFromUrl(url: string | undefined): string {
    if (!url) {
      return 'media';
    }
    try {
      const sanitized = url.split('?')[0];
      const extracted = sanitized.split('/').pop() ?? 'media';
      return decodeURIComponent(extracted);
    } catch {
      return 'media';
    }
  }
}

