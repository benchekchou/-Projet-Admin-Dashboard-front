import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { StorageService } from '../../core/services/storage.service';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  total?: number;
  page?: number;
  limit?: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
}

export interface CrudConfig {
  endpoint: string;
  primaryKey?: string;
  searchFields?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class BaseCrudService<T = any> {
  private dataSubject = new BehaviorSubject<T[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  public data$ = this.dataSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  private http = inject(HttpClient);
  private storage = inject(StorageService);

  // Configuration should be set via method or injection token
  private config: CrudConfig = { endpoint: '' };

  setConfig(config: CrudConfig) {
    this.config = config;
  }

  private getHeaders(): HttpHeaders {
    const token = this.storage.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`,
      'Content-Type': 'application/json'
    });
  }

  private getApiUrl(endpoint?: string): string {
    return `${environment.apiUrl}/admin/${endpoint || this.config.endpoint}`;
  }

  // GET - List with pagination and search
  getList(params: PaginationParams = {}): Observable<ApiResponse<T[]>> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let httpParams = new HttpParams();

    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params.sort) httpParams = httpParams.set('sort', params.sort);
    if (params.order) httpParams = httpParams.set('order', params.order);
    if (params.search) httpParams = httpParams.set('search', params.search);

    return this.http.get<ApiResponse<T[]>>(this.getApiUrl(), {
      headers: this.getHeaders(),
      params: httpParams
    }).pipe(
      tap(response => {
        if (response.success) {
          this.dataSubject.next(response.data);
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.errorSubject.next(this.handleError(error));
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  // GET - Single item
  getById(id: string | number): Observable<ApiResponse<T>> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<ApiResponse<T>>(`${this.getApiUrl()}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => this.loadingSubject.next(false)),
      catchError(error => {
        this.errorSubject.next(this.handleError(error));
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  // POST - Create
  create(item: Partial<T>): Observable<ApiResponse<T>> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.post<ApiResponse<T>>(this.getApiUrl(), item, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (response.success) {
          const currentData = this.dataSubject.value;
          this.dataSubject.next([...currentData, response.data]);
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.errorSubject.next(this.handleError(error));
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  // PUT - Update
  update(id: string | number, item: Partial<T>): Observable<ApiResponse<T>> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.put<ApiResponse<T>>(`${this.getApiUrl()}/${id}`, item, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (response.success) {
          const currentData = this.dataSubject.value;
          const index = currentData.findIndex(item =>
            (item as any)[this.config.primaryKey || 'id'] === id
          );
          if (index !== -1) {
            currentData[index] = response.data;
            this.dataSubject.next([...currentData]);
          }
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.errorSubject.next(this.handleError(error));
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  // DELETE - Remove
  delete(id: string | number): Observable<ApiResponse<void>> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.delete<ApiResponse<void>>(`${this.getApiUrl()}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (response.success) {
          const currentData = this.dataSubject.value;
          const filteredData = currentData.filter(item =>
            (item as any)[this.config.primaryKey || 'id'] !== id
          );
          this.dataSubject.next(filteredData);
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.errorSubject.next(this.handleError(error));
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  // PATCH - Partial update
  patch(id: string | number, updates: Partial<T>): Observable<ApiResponse<T>> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.patch<ApiResponse<T>>(`${this.getApiUrl()}/${id}`, updates, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (response.success) {
          const currentData = this.dataSubject.value;
          const index = currentData.findIndex(item =>
            (item as any)[this.config.primaryKey || 'id'] === id
          );
          if (index !== -1) {
            currentData[index] = { ...currentData[index], ...(response.data as any) };
            this.dataSubject.next([...currentData]);
          }
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.errorSubject.next(this.handleError(error));
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  // Bulk operations
  bulkDelete(ids: (string | number)[]): Observable<ApiResponse<void>> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.post<ApiResponse<void>>(`${this.getApiUrl()}/bulk-delete`, { ids }, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (response.success) {
          const currentData = this.dataSubject.value;
          const filteredData = currentData.filter(item =>
            !ids.includes((item as any)[this.config.primaryKey || 'id'])
          );
          this.dataSubject.next(filteredData);
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.errorSubject.next(this.handleError(error));
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  // Utility methods
  refresh(): void {
    void this.getList().subscribe();
  }

  clearError(): void {
    this.errorSubject.next(null);
  }

  private handleError(error: any): string {
    if (error.error?.message) {
      return error.error.message;
    }
    if (error.message) {
      return error.message;
    }
    return 'Une erreur inattendue s\'est produite';
  }
}
