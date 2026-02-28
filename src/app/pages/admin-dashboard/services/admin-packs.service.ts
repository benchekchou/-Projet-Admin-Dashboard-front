import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  CreatePackContentRequest,
  CreatePackRequest,
  CreateSlotRequest,
  Pack,
  PackContent,
  PackContentRequest,
  PackPostRequest,
  PackResponse,
  Slot,
} from '../models/pack.model';
import { StorageService } from '../../../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class AdminPacksService {
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getPacksList(): Observable<PackResponse> {
    return this.http.get<PackResponse>(`${this.apiUrl}/admin/packs/list`, {
      headers: this.getHeaders(),
    });
  }

  getPackDetails(id: number): Observable<Pack> {
    return this.http.get<Pack>(
      `${this.apiUrl}/admin/packs/${id}/details`,
      { headers: this.getHeaders() },
    );
  }

  createPack(packData: CreatePackRequest): Observable<PackPostRequest> {
    return this.http.post<PackPostRequest>(
      `${this.apiUrl}/admin/packs/addPack`,
      packData,
      { headers: this.getHeaders() },
    );
  }

  createPackContents(
    packData: PackContentRequest | PackContentRequest[],
  ): Observable<PackContent | PackContent[]> {
    const url = `${this.apiUrl}/admin/packs/addPackContent`;
    const headers = this.getHeaders();

    if (Array.isArray(packData)) {
      const normalizedPayloads = packData
        .map((payload) => this.normalizePackContentPayload(payload))
        .filter((payload): payload is PackContentRequest => payload !== null);

      if (!normalizedPayloads.length) {
        return of([]);
      }

      const requests = normalizedPayloads.map((payload) =>
        this.http.post<PackContent>(url, payload, { headers }),
      );
      return forkJoin(requests);
    }

    const normalizedPayload = this.normalizePackContentPayload(packData);
    if (!normalizedPayload) {
      return throwError(() => new Error('Invalid pack content payload'));
    }

    return this.http.post<PackContent>(url, normalizedPayload, { headers });
  }

  updatePack(
    id: number,
    packData: Partial<CreatePackRequest>,
  ): Observable<Pack> {
    return this.http.put<Pack>(
      `${this.apiUrl}/admin/packs/${id}/update`,
      packData,
      { headers: this.getHeaders() },
    );
  }

  deletePack(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/admin/packs/${id}/delete`,
      { headers: this.getHeaders() },
    );
  }

  deletePackContents(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/admin/packcontents/${id}/delete`,
      { headers: this.getHeaders() },
    );
  }

  activatePack(id: number): Observable<Pack> {
    return this.http.patch<Pack>(
      `${this.apiUrl}/admin/packs/${id}/activate`,
      {},
      { headers: this.getHeaders() },
    );
  }

  deactivatePack(id: number): Observable<Pack> {
    return this.http.patch<Pack>(
      `${this.apiUrl}/admin/packs/${id}/activate`,
      {},
      { headers: this.getHeaders() },
    );
  }

  togglePackStatus(id: number, isActive: boolean): Observable<Pack> {
    return isActive ? this.activatePack(id) : this.deactivatePack(id);
  }

  createSlot(slotData: CreateSlotRequest): Observable<Slot> {
    return this.http.post<Slot>(
      `${this.apiUrl}/admin/packs/addSlot`,
      slotData,
      { headers: this.getHeaders() },
    );
  }

  createPackContent(
    contentData: CreatePackContentRequest,
  ): Observable<PackContent> {
    return this.http.post<PackContent>(
      `${this.apiUrl}/admin/packs/addPackContents`,
      contentData,
      { headers: this.getHeaders() },
    );
  }

  updatePackContent(
    id: number,
    contentData: Partial<CreatePackContentRequest>,
  ): Observable<PackContent> {
    return this.http.put<PackContent>(
      `${this.apiUrl}/admin/packs/pack-contents/${id}`,
      contentData,
      { headers: this.getHeaders() },
    );
  }

  getPackContents(packId: number): Observable<PackContent[]> {
    return this.http.get<PackContent[]>(
      `${this.apiUrl}/admin/packs/${packId}/contents`,
      { headers: this.getHeaders() },
    );
  }

  private getHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }

  private normalizePackContentPayload(
    payload: PackContentRequest,
  ): PackContentRequest | null {
    if (!payload) {
      return null;
    }

    const source = payload as unknown as Record<string, unknown>;

    const packIdCandidate =
      source['pack_id'] ?? source['packId'] ?? source['pack'];
    const packId = Number(packIdCandidate);

    const itemTypeCandidate =
      source['item_type'] ?? source['itemType'] ?? source['type'];

    const itemRefCandidate =
      source['item_ref'] ?? source['itemRef'] ?? source['ref'] ?? source['id'];
    const itemRef = Number(itemRefCandidate);

    const quantity = Number(payload.quantity ?? source['quantity'] ?? 1);
    const normalizedTypeRaw =
      typeof itemTypeCandidate === 'string'
        ? itemTypeCandidate.trim()
        : typeof payload.item_type === 'string'
          ? payload.item_type.trim()
          : '';
    const itemType = normalizedTypeRaw
      ? (normalizedTypeRaw as PackContent['item_type'])
      : undefined;

    if (
      !Number.isFinite(packId) ||
      !itemType ||
      !Number.isFinite(itemRef) ||
      itemRef <= 0
    ) {
      return null;
    }

    const normalizedQuantity =
      Number.isFinite(quantity) && quantity > 0 ? quantity : 1;

    return {
      pack_id: packId,
      item_type: itemType,
      item_ref: itemRef,
      quantity: normalizedQuantity,
    };
  }
}
