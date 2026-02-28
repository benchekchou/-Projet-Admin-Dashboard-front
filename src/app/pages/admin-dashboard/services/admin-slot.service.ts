import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Slot } from '../models/slot.model';
import { environment } from '../../../../environments/environment';
import { StorageService } from '../../../core/services/storage.service';

export interface SlotResponse {
  success: boolean;
  message: string;
  data: Slot[];
}

@Injectable({
  providedIn: 'root',
})
export class SlotsService {
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getList(): Observable<SlotResponse> {
    return this.http.get<SlotResponse>(`${this.apiUrl}/admin/slots/list`, {
      headers: this.getHeaders(),
    });
  }

  activateSlot(id: number): Observable<Slot> {
    return this.http.patch<Slot>(
      `${this.apiUrl}/admin/slots/${id}/activate`,
      {},
      { headers: this.getHeaders() },
    );
  }

  deactivateSlot(id: number): Observable<Slot> {
    return this.http.patch<Slot>(
      `${this.apiUrl}/admin/slots/${id}/activate`,
      {},
      { headers: this.getHeaders() },
    );
  }

  toggleSlotStatus(id: number, isActive: boolean): Observable<Slot> {
    return isActive ? this.activateSlot(id) : this.deactivateSlot(id);
  }

  private getHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }
}
