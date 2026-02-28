import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpParams,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoggerService } from './logger.service';
import { ApiResponse, ErrorResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private readonly baseUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private readonly logger = inject(LoggerService);

  private getHeaders(): HttpHeaders {
    const token =
      localStorage.getItem('token') ?? sessionStorage.getItem('token');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return new HttpHeaders(headers);
  }

  get<T>(endpoint: string, params?: HttpParams): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    this.logger.debug(`GET ${url}`, params);

    return this.http
      .get<ApiResponse<T>>(url, {
        headers: this.getHeaders(),
        params,
      })
      .pipe(
        map((response) => this.handleSuccess(response)),
        catchError((error) => this.handleError(error, 'GET', url)),
      );
  }

  post<T>(endpoint: string, body: unknown): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    this.logger.debug(`POST ${url}`, body);

    return this.http
      .post<ApiResponse<T>>(url, body, {
        headers: this.getHeaders(),
      })
      .pipe(
        map((response) => this.handleSuccess(response)),
        catchError((error) => this.handleError(error, 'POST', url)),
      );
  }

  put<T>(endpoint: string, body: unknown): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    this.logger.debug(`PUT ${url}`, body);

    return this.http
      .put<ApiResponse<T>>(url, body, {
        headers: this.getHeaders(),
      })
      .pipe(
        map((response) => this.handleSuccess(response)),
        catchError((error) => this.handleError(error, 'PUT', url)),
      );
  }

  delete<T>(endpoint: string): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    this.logger.debug(`DELETE ${url}`);

    return this.http
      .delete<ApiResponse<T>>(url, {
        headers: this.getHeaders(),
      })
      .pipe(
        map((response) => this.handleSuccess(response)),
        catchError((error) => this.handleError(error, 'DELETE', url)),
      );
  }

  private handleSuccess<T>(response: ApiResponse<T>): ApiResponse<T> {
    this.logger.info('API Success', response);
    return response;
  }

  private handleError(
    error: any,
    method: string,
    url: string,
  ): Observable<never> {
    const errorResponse: ErrorResponse = {
      success: false,
      message: this.getErrorMessage(error),
      statusCode: error.status,
      errors: error.error?.errors ?? [],
    };

    this.logger.error(`${method} ${url} failed`, errorResponse);
    return throwError(() => errorResponse);
  }

  private getErrorMessage(error: any): string {
    if (error.error?.message) {
      return error.error.message;
    }

    switch (error.status) {
      case 401:
        return "Non autorise. Veuillez vous connecter.";
      case 403:
        return "Acces interdit.";
      case 404:
        return "Ressource non trouvee.";
      case 500:
        return "Erreur serveur. Veuillez reessayer plus tard.";
      default:
        return "Une erreur inattendue s'est produite.";
    }
  }
}
