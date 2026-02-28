import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoggerService } from './logger.service';
import { StorageService } from './storage.service';

export interface Pack {
  id: number;
  name: string;
  description: string;
  price_usd: number;
  price_eth: string;
  image_url: string;
  type: 'premium' | 'standard' | 'basic';
  is_active: boolean;
  created_at: string;
  updated_at: string;
  limited_quantity: number | null;
  bonus_threshold: boolean;
  pack_contents: PackContent[];
}

export interface PackContent {
  id: number;
  pack_id: number;
  slot_id: number;
  nft_id: number;
  quantity: number;
  probability: number;
  created_at: string;
  updated_at: string;
  slot?: Slot;
  nft?: NFT;
}

export interface Slot {
  id: number;
  name: string;
  description: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface NFT {
  id: number;
  name: string;
  description: string;
  image_url: string;
  rarity: string;
  created_at: string;
  updated_at: string;
}

export interface PackResponse {
  success: boolean;
  message?: string;
  data: Pack[];
}

export interface CreatePackRequest {
  name: string;
  description: string;
  price_usd: number;
  image_url: string;
  type: 'premium' | 'standard' | 'basic';
  is_active: boolean;
  limited_quantity?: number | null;
  bonus_threshold?: boolean;
}

export interface CreatePackContentRequest {
  pack_id: number;
  slot_id: number;
  nft_id: number;
  quantity: number;
  probability: number;
}

@Injectable({
  providedIn: 'root',
})
export class UnifiedPackService {
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private readonly logger = inject(LoggerService);
  private readonly storage = inject(StorageService);

  private selectedPackSubject = new BehaviorSubject<Pack | null>(null);
  readonly selectedPack$ = this.selectedPackSubject.asObservable();

  private packsListSubject = new BehaviorSubject<Pack[]>([]);
  readonly packsList$ = this.packsListSubject.asObservable();

  getPacksList(): Observable<PackResponse> {
    this.logger.info('Fetching pack list');

    return this.http
      .get<PackResponse>(`${this.apiUrl}/admin/packs/list`, {
        headers: this.getAuthHeaders(),
      })
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this.packsListSubject.next(response.data);
            this.logger.info('Pack list updated', {
              count: response.data.length,
            });
          }
        }),
      );
  }

  getPackDetails(id: number): Observable<Pack> {
    this.logger.info('Fetching pack details', { packId: id });

    return this.http
      .get<{ success: boolean; data: Pack }>(`${this.apiUrl}/admin/packs/${id}`, {
        headers: this.getAuthHeaders(),
      })
      .pipe(
        map((response) => response.data),
        tap((pack) => {
          this.selectedPackSubject.next(pack);
          this.logger.info('Selected pack updated', { packId: pack.id });
        }),
      );
  }

  createPack(packData: CreatePackRequest): Observable<unknown> {
    this.logger.info('Creating pack', { name: packData.name });

    return this.http
      .post(`${this.apiUrl}/admin/packs/addPack`, packData, {
        headers: this.getAuthHeaders(),
      })
      .pipe(tap(() => this.refreshPacksList()));
  }

  updatePack(id: number, packData: CreatePackRequest): Observable<unknown> {
    this.logger.info('Updating pack', { packId: id });

    return this.http
      .put(`${this.apiUrl}/admin/packs/${id}/update`, packData, {
        headers: this.getAuthHeaders(),
      })
      .pipe(
        tap(() => {
          this.refreshPacksList();
          void this.getPackDetails(id).subscribe();
        }),
      );
  }

  activatePack(id: number): Observable<unknown> {
    this.logger.info('Activating pack', { packId: id });

    return this.http
      .patch(`${this.apiUrl}/admin/packs/${id}/activate`, {}, { headers: this.getAuthHeaders() })
      .pipe(tap(() => this.updatePackStatusLocally(id, true)));
  }

  deactivatePack(id: number): Observable<unknown> {
    this.logger.info('Deactivating pack', { packId: id });

    return this.http
      .patch(`${this.apiUrl}/admin/packs/${id}/deactivate`, {}, { headers: this.getAuthHeaders() })
      .pipe(tap(() => this.updatePackStatusLocally(id, false)));
  }

  togglePackStatus(id: number): Observable<unknown> {
    this.logger.info('Toggling pack status', { packId: id });

    return this.http
      .patch(`${this.apiUrl}/admin/packs/${id}/toggle`, {}, { headers: this.getAuthHeaders() })
      .pipe(
        tap((response: any) => {
          if (response?.success && response?.data) {
            this.updatePackStatusLocally(id, response.data.is_active);
          }
        }),
      );
  }

  addPackContent(contentData: CreatePackContentRequest): Observable<unknown> {
    this.logger.info('Adding pack content', { packId: contentData.pack_id });

    return this.http.post(
      `${this.apiUrl}/admin/packs/addPackContent`,
      contentData,
      { headers: this.getAuthHeaders() },
    );
  }

  updatePackContent(
    id: number,
    contentData: CreatePackContentRequest,
  ): Observable<unknown> {
    this.logger.info('Updating pack content', { contentId: id });

    return this.http.put(
      `${this.apiUrl}/admin/packs/pack-contents/${id}/update`,
      contentData,
      { headers: this.getAuthHeaders() },
    );
  }

  deletePack(id: number): Observable<unknown> {
    this.logger.info('Deleting pack', { packId: id });

    return this.http
      .delete(`${this.apiUrl}/admin/packs/${id}`, {
        headers: this.getAuthHeaders(),
      })
      .pipe(
        tap(() => {
          const currentPacks = this.packsListSubject.value;
          const updatedPacks = currentPacks.filter((pack) => pack.id !== id);
          this.packsListSubject.next(updatedPacks);

          const selectedPack = this.selectedPackSubject.value;
          if (selectedPack?.id === id) {
            this.selectedPackSubject.next(null);
          }
        }),
      );
  }

  selectPack(pack: Pack): void {
    this.selectedPackSubject.next(pack);
    this.logger.info('Pack selected', { packId: pack.id });
  }

  clearSelectedPack(): void {
    this.selectedPackSubject.next(null);
    this.logger.info('Pack selection cleared');
  }

  get selectedPack(): Pack | null {
    return this.selectedPackSubject.value;
  }

  get packsList(): Pack[] {
    return this.packsListSubject.value;
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'success' : 'danger';
  }

  private updatePackStatusLocally(packId: number, isActive: boolean): void {
    const updatedPacks = this.packsListSubject.value.map((pack) =>
      pack.id === packId ? { ...pack, is_active: isActive } : pack,
    );
    this.packsListSubject.next(updatedPacks);

    const selectedPack = this.selectedPackSubject.value;
    if (selectedPack?.id === packId) {
      this.selectedPackSubject.next({ ...selectedPack, is_active: isActive });
    }

    this.logger.info('Pack status updated locally', {
      packId,
      isActive,
    });
  }

  private refreshPacksList(): void {
    void this.getPacksList().subscribe();
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.storage.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`,
      'Content-Type': 'application/json',
    });
  }
}
