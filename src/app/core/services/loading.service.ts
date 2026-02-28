import { Injectable, inject } from '@angular/core';
import { LoadingController } from '@ionic/angular';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingCount = 0;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  private currentLoading: HTMLIonLoadingElement | null = null;
  private loadingController = inject(LoadingController);

  async show(message: string = 'Chargement...'): Promise<void> {
    this.loadingCount++;

    if (this.loadingCount === 1) {
      this.loadingSubject.next(true);

      this.currentLoading = await this.loadingController.create({
        message,
        spinner: 'crescent',
        translucent: true,
        cssClass: 'custom-loading'
      });

      await this.currentLoading.present();
    }
  }

  async hide(): Promise<void> {
    if (this.loadingCount > 0) {
      this.loadingCount--;
    }

    if (this.loadingCount === 0) {
      this.loadingSubject.next(false);

      if (this.currentLoading) {
        await this.currentLoading.dismiss();
        this.currentLoading = null;
      }
    }
  }

  isLoading(): boolean {
    return this.loadingCount > 0;
  }

  forceHide(): void {
    this.loadingCount = 0;
    this.loadingSubject.next(false);

    if (this.currentLoading) {
      this.currentLoading.dismiss();
      this.currentLoading = null;
    }
  }
}
