import { Injectable, inject } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';

export interface ToastOptions {
  message: string;
  duration?: number;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'light' | 'medium' | 'dark';
  position?: 'top' | 'middle' | 'bottom';
  showCloseButton?: boolean;
}

export interface AlertOptions {
  header?: string;
  subHeader?: string;
  message: string;
  buttons?: any[];
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private toastController = inject(ToastController);
  private alertController = inject(AlertController);

  async showToast(options: ToastOptions): Promise<void> {
    const toast = await this.toastController.create({
      message: options.message,
      duration: options.duration || 3000,
      color: options.color || 'medium',
      position: options.position || 'top',
      buttons: options.showCloseButton ? [
        {
          text: 'Fermer',
          role: 'cancel'
        }
      ] : undefined
    });

    await toast.present();
  }

  async showSuccess(message: string, duration: number = 3000): Promise<void> {
    await this.showToast({
      message,
      duration,
      color: 'success'
    });
  }

  async showError(message: string, duration: number = 4000): Promise<void> {
    await this.showToast({
      message,
      duration,
      color: 'danger',
      showCloseButton: true
    });
  }

  async showWarning(message: string, duration: number = 3500): Promise<void> {
    await this.showToast({
      message,
      duration,
      color: 'warning'
    });
  }

  async showInfo(message: string, duration: number = 3000): Promise<void> {
    await this.showToast({
      message,
      duration,
      color: 'primary'
    });
  }

  async showAlert(options: AlertOptions): Promise<void> {
    const alert = await this.alertController.create({
      header: options.header || 'Information',
      subHeader: options.subHeader,
      message: options.message,
      buttons: options.buttons || ['OK']
    });

    await alert.present();
  }

  async showConfirmDialog(
    message: string,
    header: string = 'Confirmation',
    confirmText: string = 'Confirmer',
    cancelText: string = 'Annuler'
  ): Promise<boolean> {
    return new Promise(async (resolve) => {
      const alert = await this.alertController.create({
        header,
        message,
        buttons: [
          {
            text: cancelText,
            role: 'cancel',
            handler: () => resolve(false)
          },
          {
            text: confirmText,
            handler: () => resolve(true)
          }
        ]
      });

      await alert.present();
    });
  }
}
