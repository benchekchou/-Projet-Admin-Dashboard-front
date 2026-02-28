import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, MediaResponse, UploadResponse } from '../pages/admin-dashboard/models/media.model';
import { environment } from 'src/environments/environment';
import { StorageService } from '../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class MediaService {
  private readonly apiUrl = `${environment.apiUrl}/admin/media`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  uploadMedia(
    file: File,
    type: 'image' | 'videos',
    orderIndex: number,
  ): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<UploadResponse>(
      `${this.apiUrl}/upload/${type}/${orderIndex}`,
      formData,
      { headers: this.getAuthHeaders() },
    );
  }

  updateMedia(
    id: number,
    file: File,
    type: 'image' | 'videos',
    orderIndex: number,
  ): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.put<UploadResponse>(
      `${this.apiUrl}/update/${id}/${type}/${orderIndex}`,
      formData,
      { headers: this.getAuthHeaders() },
    );
  }

  deleteMedia(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}/delete/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }

  getVideos(): Observable<MediaResponse> {
    return this.http.get<MediaResponse>(`${this.apiUrl}/videos`, {
      headers: this.getAuthHeaders(),
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}
