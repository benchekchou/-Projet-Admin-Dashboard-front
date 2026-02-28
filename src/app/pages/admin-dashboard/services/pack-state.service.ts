import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Pack } from '../models/pack.model';

@Injectable({
  providedIn: 'root',
})
export class PackStateService {
  private packSubject = new BehaviorSubject<Pack | null>(null);
  readonly pack$ = this.packSubject.asObservable();

  updatePack(pack: Pack): void {
    this.packSubject.next({ ...pack, is_active: Boolean(pack.is_active) });
  }

  getCurrentPack(): Pack | null {
    return this.packSubject.value;
  }

  updatePackStatus(packId: number, isActive: boolean): void {
    const normalized = Boolean(isActive);
    const currentPack = this.getCurrentPack();

    if (currentPack && currentPack.id === packId) {
      this.updatePack({ ...currentPack, is_active: normalized });
      return;
    }

    const tempPack: Pack = {
      id: packId,
      is_active: normalized,
      name: `Pack ${packId}`,
      description: '',
      price_usd: 0,
      price_eth: '',
      image_url: '',
      type: 'premium',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      pack_contents: [],
      limited_quantity: null,
      bonus_threshold: false,
    };

    this.updatePack(tempPack);
  }

  clearPack(): void {
    this.packSubject.next(null);
  }
}
