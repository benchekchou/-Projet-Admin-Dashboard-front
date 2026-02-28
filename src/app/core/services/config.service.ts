import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private config = environment;

  constructor() {}

  // Application
  get appName(): string {
    return this.config.appName;
  }

  get version(): string {
    return this.config.version;
  }

  get isProduction(): boolean {
    return this.config.production;
  }

  // API
  get apiUrl(): string {
    return this.config.apiUrl;
  }

  get apiTimeout(): number {
    return this.config.apiTimeout;
  }

  // Authentication
  get tokenStorageKey(): string {
    return this.config.tokenStorageKey;
  }

  get userStorageKey(): string {
    return this.config.userStorageKey;
  }

  get sessionTimeout(): number {
    return this.config.sessionTimeout;
  }

  // Features
  get isLoggingEnabled(): boolean {
    return this.config.features.enableLogging;
  }

  get isErrorReportingEnabled(): boolean {
    return this.config.features.enableErrorReporting;
  }

  get isPerformanceMonitoringEnabled(): boolean {
    return this.config.features.enablePerformanceMonitoring;
  }

  get is2FAEnabled(): boolean {
    return this.config.features.enable2FA;
  }

  get isWalletConnectEnabled(): boolean {
    return this.config.features.enableWalletConnect;
  }

  get isFirebaseEnabled(): boolean {
    return this.config.features.enableFirebase;
  }

  // UI Configuration
  get defaultTheme(): string {
    return this.config.ui.defaultTheme;
  }

  get supportedLanguages(): string[] {
    return this.config.ui.supportedLanguages;
  }

  get defaultLanguage(): string {
    return this.config.ui.defaultLanguage;
  }

  get itemsPerPage(): number {
    return this.config.ui.itemsPerPage;
  }

  get maxFileUploadSize(): number {
    return this.config.ui.maxFileUploadSize;
  }

  get supportedImageFormats(): string[] {
    return this.config.ui.supportedImageFormats;
  }

  get supportedVideoFormats(): string[] {
    return this.config.ui.supportedVideoFormats;
  }

  // External Services
  get walletConnectProjectId(): string {
    return this.config.walletConnectProjectId;
  }

  get firebaseConfig(): any {
    return this.config.firebaseConfig;
  }

  // Development
  get isDebugLogsEnabled(): boolean {
    return this.config.development.enableDebugLogs;
  }

  get mockApiDelay(): number {
    return this.config.development.mockApiDelay;
  }

  get skipAuthentication(): boolean {
    return this.config.development.skipAuthentication;
  }

  get showPerformanceMetrics(): boolean {
    return this.config.development.showPerformanceMetrics;
  }

  // Utility methods
  isFeatureEnabled(feature: string): boolean {
    return (this.config.features as any)[feature] || false;
  }

  getApiEndpoint(path: string): string {
    return `${this.apiUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  isFileFormatSupported(filename: string, type: 'image' | 'video'): boolean {
    const extension = filename.split('.').pop()?.toLowerCase();
    if (!extension) return false;

    const supportedFormats = type === 'image'
      ? this.supportedImageFormats
      : this.supportedVideoFormats;

    return supportedFormats.includes(extension);
  }

  isFileSizeValid(fileSize: number): boolean {
    return fileSize <= this.maxFileUploadSize;
  }

  getMaxFileSizeFormatted(): string {
    const mb = this.maxFileUploadSize / (1024 * 1024);
    return `${mb}MB`;
  }

  // Environment-specific helpers
  isDevelopment(): boolean {
    return !this.isProduction;
  }

  shouldShowDebugInfo(): boolean {
    return this.isDevelopment() && this.isDebugLogsEnabled;
  }

  // Configuration validation
  validateConfiguration(): boolean {
    const required = [
      'apiUrl',
      'appName',
      'version'
    ];

    return required.every(key => {
      const value = (this.config as any)[key];
      return value !== undefined && value !== null && value !== '';
    });
  }

  // Dynamic configuration updates (if needed)
  updateFeature(feature: string, enabled: boolean): void {
    if (this.config.features.hasOwnProperty(feature)) {
      (this.config.features as any)[feature] = enabled;
    }
  }

  // Get full configuration (for debugging)
  getFullConfig(): any {
    return { ...this.config };
  }
}
