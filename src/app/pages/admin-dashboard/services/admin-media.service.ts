import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, Media, MediaResponse } from '../models/media.model';
import { StorageService } from '../../../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class MediaService {
  private readonly apiUrl = `${environment.apiUrl}/admin`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  uploadImage(
    file: File,
    type: string,
    orderIndex: number,
    name: string,
  ): Observable<{ success: boolean; media: Media; error?: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const safeName =
      (name ?? '').toString().trim() || file.name || 'media';
    formData.append('name', safeName);

    return this.http.post<{ success: boolean; media: Media; error?: string }>(
      `${this.apiUrl}/media/upload/${type}/${orderIndex}`,
      formData,
      { headers: this.getAuthHeaders() },
    );
  }

  getMediaById(id: number): Observable<{ success: boolean; media: Media }> {
    return this.http.get<{ success: boolean; media: Media }>(
      `${this.apiUrl}/media/${id}`,
      { headers: this.getAuthHeaders() },
    );
  }

  updateMedia(
    id: string,
    type: string,
    orderIndex: number,
    file: File,
  ): Observable<{ success: boolean; media: Media }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.put<{ success: boolean; media: Media }>(
      `${this.apiUrl}/media/update/${id}/${type}/${orderIndex}`,
      formData,
      { headers: this.getAuthHeaders() },
    );
  }

  deleteMedia(id: number | string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(
      `${this.apiUrl}/media/delete/${id}`,
      {
        headers: this.getAuthHeaders(),
      },
    );
  }

  getCarousel(): Observable<MediaResponse> {
    return this.http.get<MediaResponse>(`${this.apiUrl}/media/carousel`, {
      headers: this.getAuthHeaders(),
    });
  }

  updateMediaOrder(
    id: number,
    type: string,
    orderIndex: number,
    name: string,
    file?: File,
  ): Observable<{ success: boolean; media: Media }> {
    const formData = new FormData();
    formData.append('name', name);
    if (file) {
      formData.append('file', file);
    }

    return this.http.put<{ success: boolean; media: Media }>(
      `${this.apiUrl}/media/update/${id}/${type}/${orderIndex}`,
      formData,
      { headers: this.getAuthHeaders() },
    );
  }

  getVideos(): Observable<MediaResponse> {
    return this.http.get<MediaResponse>(`${this.apiUrl}/videos`, {
      headers: this.getAuthHeaders(),
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }
}
