import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../../shared/components/shared-table/shared-table.component';
import { AdminPacksService } from '../../services/admin-packs.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Pack } from '../../models/pack.model';
import { IonContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-pack-list-refact',
  templateUrl: './pack-list-refact.component.html',
  styleUrls: ['./pack-list-refact.component.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, GenericTableComponent],
})
export class PackListRefactComponent implements OnInit {

  /** Données */
  packs: Pack[] = [];
  isLoading = false;

  /** Colonnes du tableau */
  columns = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'price_usd', label: 'Prix (USD)', sortable: true },
    { key: 'price_eth', label: 'Prix (ETH)', sortable: true },
    { key: 'created_at', label: 'Créé le', sortable: true },
    { key: 'updated_at', label: 'Modifié le', sortable: true },
    { key: 'is_active', label: 'Statut', sortable: true }
  ];

  constructor(
    private adminPacksService: AdminPacksService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.loadPacks();
  }

  /** Charger les données */
  async loadPacks() {
    this.isLoading = true;
    try {
      const res = await firstValueFrom(this.adminPacksService.getPacksList());
      this.packs = res.data;
    } catch (error) {
      console.error('❌ Erreur lors du chargement des packs:', error);
    } finally {
      this.isLoading = false;
    }
  }

  /** Gérer les actions envoyées par le composant générique */
  handleAction(event: { type: string; item: Pack | null }) {
    switch (event.type) {
      case 'create':
        this.createNewPack();
        break;
      case 'view':
        if (event.item) this.viewPack(event.item);
        break;
      case 'edit':
        if (event.item) this.editPack(event.item);
        break;
      case 'toggle':
        if (event.item) this.togglePackStatus(event.item);
        break;
    }
  }

  /** Navigation / Actions */
  createNewPack() {
    this.router.navigate(['/admin/packs/form']);
  }

  viewPack(pack: Pack) {
    this.router.navigate(['/admin/pack-contents'], { state: { pack } });
  }

  editPack(pack: Pack) {
    this.router.navigate(['/admin/packs/form'], { queryParams: { id: pack.id } });
  }

  togglePackStatus(pack: Pack) {
    console.log('🔄 Toggle status for pack:', pack);
    // Ici, tu peux appeler ton service backend :
    // await firstValueFrom(this.adminPacksService.togglePackStatus(pack.id, !pack.is_active));
  }
}
