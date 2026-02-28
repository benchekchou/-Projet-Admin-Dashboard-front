import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PaginatedUsers } from '../pages/admin-dashboard/models/user.model';
import { StorageService } from '../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly apiUrl = `${environment.apiUrl}/api/admin/users`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getUsers(page = 1, limit = 10): Observable<PaginatedUsers> {
    return this.http.get<PaginatedUsers>(`${this.apiUrl}/`, {
      headers: this.getAuthHeaders(),
      params: {
        page: String(page),
        limit: String(limit),
      },
    });
  }

  toggleBlockUser(id: string): Observable<unknown> {
    return this.http.patch(
      `${this.apiUrl}/${id}/block`,
      {},
      { headers: this.getAuthHeaders() },
    );
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}
