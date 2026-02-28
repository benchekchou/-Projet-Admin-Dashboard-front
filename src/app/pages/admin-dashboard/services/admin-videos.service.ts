import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpEvent,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { MediaResponse, Media } from '../models/media.model';
import { StorageService } from '../../../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class AdminVideosService {
  private readonly apiUrl = `${environment.apiUrl}/admin/media`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getVideosList(): Observable<MediaResponse> {
    return this.http.get<MediaResponse>(`${this.apiUrl}/videos`, {
      headers: this.getHeaders(),
    });
  }

  getVideoById(id: number): Observable<Media> {
    return this.http.get<Media>(`${this.apiUrl}/videos/${id}`, {
      headers: this.getHeaders(),
    });
  }

  getVideosByCategory(category: string): Observable<Media[]> {
    return this.http.get<Media[]>(`${this.apiUrl}/videos/list`, {
      headers: this.getHeaders(),
      params: { category },
    });
  }

  uploadVideo(
    file: File,
    videoData: {
      title: string;
      description: string;
      category: string;
      tags: string[];
    },
  ): Observable<HttpEvent<unknown>> {
    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', videoData.title);
    formData.append('description', videoData.description);
    formData.append('category', videoData.category);
    formData.append('tags', JSON.stringify(videoData.tags));

    return this.http.post(`${this.apiUrl}/videos/upload`, formData, {
      headers: this.getHeaders(),
      reportProgress: true,
      observe: 'events',
    });
  }

  updateVideo(id: number, videoData: Partial<Media>): Observable<Media> {
    return this.http.put<Media>(`${this.apiUrl}/videos/${id}`, videoData, {
      headers: this.getHeaders(),
    });
  }

  deleteVideo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete/${id}`, {
      headers: this.getHeaders(),
    });
  }

  toggleVideoStatus(id: number, isActive: boolean): Observable<Media> {
    return this.http.patch<Media>(
      `${this.apiUrl}/videos/${id}/status`,
      { isActive },
      { headers: this.getHeaders() },
    );
  }

  getVideoAnalytics(id: number): Observable<unknown> {
    return this.http.get(`${this.apiUrl}/videos/${id}/analytics`, {
      headers: this.getHeaders(),
    });
  }

  generateThumbnail(
    id: number,
    timestamp: number,
  ): Observable<{ thumbnailUrl: string }> {
    return this.http.post<{ thumbnailUrl: string }>(
      `${this.apiUrl}/videos/${id}/thumbnail`,
      { timestamp },
      { headers: this.getHeaders() },
    );
  }

  searchVideos(query: string): Observable<Media[]> {
    return this.http.get<Media[]>(`${this.apiUrl}/videos/search`, {
      headers: this.getHeaders(),
      params: { q: query },
    });
  }

  private getHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}
