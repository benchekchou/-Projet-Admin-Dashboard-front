import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LoggerService } from '../services/logger.service';
import { ToastController } from '@ionic/angular';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private router: Router,
    private logger: LoggerService,
    private toastController: ToastController
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        this.handleError(error);
        return throwError(() => error);
      })
    );
  }

  private async handleError(error: HttpErrorResponse): Promise<void> {
    let message = 'Une erreur inattendue s\'est produite';

    switch (error.status) {
      case 0:
        message = 'Erreur de connexion. Vérifiez votre connexion internet.';
        break;
      case 401:
        message = 'Session expirée. Veuillez vous reconnecter.';
        this.handleUnauthorized();
        break;
      case 403:
        message = 'Accès interdit.';
        break;
      case 404:
        message = 'Ressource non trouvée.';
        break;
      case 422:
        message = error.error?.message || 'Données invalides.';
        break;
      case 500:
        message = 'Erreur serveur. Veuillez réessayer plus tard.';
        break;
      default:
        message = error.error?.message || message;
    }

    this.logger.error('Erreur HTTP interceptée', {
      status: error.status,
      message: error.message,
      url: error.url
    });

    // Afficher le toast d'erreur seulement pour les erreurs importantes
    if (error.status !== 401) {
      await this.presentErrorToast(message);
    }
  }

  private handleUnauthorized(): void {
    // Nettoyer les tokens
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');

    // Rediriger vers login
    this.router.navigate(['/login/auth']);
  }

  private async presentErrorToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 4000,
      color: 'danger',
      position: 'top',
      buttons: [
        {
          text: 'Fermer',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }
}
