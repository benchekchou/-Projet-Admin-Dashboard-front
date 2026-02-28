import { Injectable, inject } from '@angular/core';
import { LoggerService } from './logger.service';

export interface StorageOptions {
  useSessionStorage?: boolean;
  encrypt?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private logger = inject(LoggerService);

  setItem(key: string, value: unknown, options: StorageOptions = {}): void {
    try {
      const storage = this.resolveStorage(options);
      const stringValue =
        typeof value === 'string' ? value : JSON.stringify(value);
      const finalValue = options.encrypt
        ? this.encrypt(stringValue)
        : stringValue;

      storage.setItem(key, finalValue);
      this.logger.debug('Storage set', {
        key,
        storage: options.useSessionStorage ? 'session' : 'local',
      });
    } catch (error) {
      this.logger.error('Storage set failed', { key, error });
    }
  }

  getItem<T = unknown>(key: string, options: StorageOptions = {}): T | null {
    try {
      const storage = this.resolveStorage(options);
      const value = storage.getItem(key);

      if (value === null) {
        return null;
      }

      const decoded = options.encrypt ? this.decrypt(value) : value;

      try {
        return JSON.parse(decoded) as T;
      } catch {
        return decoded as unknown as T;
      }
    } catch (error) {
      this.logger.error('Storage get failed', { key, error });
      return null;
    }
  }

  removeItem(key: string, options: StorageOptions = {}): void {
    try {
      const storage = this.resolveStorage(options);
      storage.removeItem(key);
      this.logger.debug('Storage remove', {
        key,
        storage: options.useSessionStorage ? 'session' : 'local',
      });
    } catch (error) {
      this.logger.error('Storage remove failed', { key, error });
    }
  }

  hasItem(key: string, options: StorageOptions = {}): boolean {
    const storage = this.resolveStorage(options);
    return storage.getItem(key) !== null;
  }

  clear(options: StorageOptions = {}): void {
    try {
      const storage = this.resolveStorage(options);
      storage.clear();
      this.logger.info('Storage cleared', {
        storage: options.useSessionStorage ? 'session' : 'local',
      });
    } catch (error) {
      this.logger.error('Storage clear failed', error);
    }
  }

  getKeys(options: StorageOptions = {}): string[] {
    try {
      const storage = this.resolveStorage(options);
      const keys: string[] = [];

      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key) {
          keys.push(key);
        }
      }

      return keys;
    } catch (error) {
      this.logger.error('Storage getKeys failed', error);
      return [];
    }
  }

  setToken(token: string): void {
    this.setItem('token', token);
  }

  getToken(): string | null {
    return this.getItem<string>('token');
  }

  removeToken(): void {
    this.removeItem('token');
  }

  setUser(user: unknown): void {
    this.setItem('user', user, { useSessionStorage: true });
  }

  getUser<T = unknown>(): T | null {
    return this.getItem<T>('user', { useSessionStorage: true });
  }

  removeUser(): void {
    this.removeItem('user', { useSessionStorage: true });
  }

  setUserPreferences(preferences: unknown): void {
    this.setItem('userPreferences', preferences);
  }

  getUserPreferences<T = unknown>(): T | null {
    return this.getItem<T>('userPreferences');
  }

  setLanguage(language: string): void {
    this.setItem('language', language);
  }

  getLanguage(): string {
    return this.getItem<string>('language') ?? 'fr';
  }

  setTheme(theme: string): void {
    this.setItem('theme', theme);
  }

  getTheme(): string {
    return this.getItem<string>('theme') ?? 'light';
  }

  getStorageSize(options: StorageOptions = {}): number {
    try {
      const storage = this.resolveStorage(options);
      let total = 0;

      for (const key in storage) {
        if (Object.prototype.hasOwnProperty.call(storage, key)) {
          total += storage[key].length + key.length;
        }
      }

      return total;
    } catch (error) {
      this.logger.error('Storage size calculation failed', error);
      return 0;
    }
  }

  cleanExpiredData(): void {
    this.logger.info('Storage cleanExpiredData called (not implemented)');
  }

  saveAppState(state: unknown): void {
    this.setItem('appState', state, { useSessionStorage: true });
  }

  getAppState<T = unknown>(): T | null {
    return this.getItem<T>('appState', { useSessionStorage: true });
  }

  clearAuthData(): void {
    this.removeToken();
    this.removeUser();
    this.logger.info('Authentication data cleared');
  }

  clearUserData(): void {
    this.clearAuthData();
    this.removeItem('userPreferences');
    this.removeItem('appState', { useSessionStorage: true });
    this.logger.info('User data cleared');
  }

  private resolveStorage(options: StorageOptions): Storage {
    return options.useSessionStorage ? sessionStorage : localStorage;
  }

  private encrypt(value: string): string {
    return btoa(value);
  }

  private decrypt(value: string): string {
    try {
      return atob(value);
    } catch {
      return value;
    }
  }
}
