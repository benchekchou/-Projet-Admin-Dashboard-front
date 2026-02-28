import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export enum LogLevel {
  Debug = 0,
  Info = 1,
  Warn = 2,
  Error = 3,
}

@Injectable({
  providedIn: 'root',
})
export class LoggerService {
  private currentLogLevel: LogLevel = environment.production
    ? LogLevel.Warn
    : LogLevel.Debug;

  debug(message: string, data?: unknown): void {
    this.log(LogLevel.Debug, message, data);
  }

  info(message: string, data?: unknown): void {
    this.log(LogLevel.Info, message, data);
  }

  warn(message: string, data?: unknown): void {
    this.log(LogLevel.Warn, message, data);
  }

  error(message: string, error?: unknown): void {
    this.log(LogLevel.Error, message, error);
  }

  private log(level: LogLevel, message: string, data?: unknown): void {
    if (level < this.currentLogLevel) {
      return;
    }

    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${LogLevel[level].toUpperCase()}: ${message}`;

    switch (level) {
      case LogLevel.Debug:
        console.debug(logMessage, data);
        break;
      case LogLevel.Info:
        console.info(logMessage, data);
        break;
      case LogLevel.Warn:
        console.warn(logMessage, data);
        break;
      case LogLevel.Error:
        console.error(logMessage, data);
        if (environment.production) {
          this.sendToMonitoring(level, message, data);
        }
        break;
      default:
        console.log(logMessage, data);
    }
  }

  private sendToMonitoring(level: LogLevel, message: string, data?: unknown): void {
    // Hook for Sentry, LogRocket, etc.
    // Example: Sentry.captureException(new Error(message));
  }
}
