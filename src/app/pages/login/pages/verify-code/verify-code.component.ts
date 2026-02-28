import { Component, OnInit, ViewChildren, QueryList, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../services/api/auth.service';
import { StorageService } from '../../services/api/storage.service';
import { NavigationService } from '../../services/navigation.service';
import { LoggerService } from '../../../../core/services/logger.service';

@Component({
  selector: 'app-verify-code',
  templateUrl: './verify-code.component.html',
  styleUrls: ['./verify-code.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class VerifyCodeComponent implements OnInit {
  @ViewChildren('codeInput') codeInputs!: QueryList<ElementRef>;

  private authService = inject(AuthService);
  private storage = inject(StorageService);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private navigationService = inject(NavigationService);
  private logger = inject(LoggerService);

  // Configuration du code
  codeLength = 6;
  code: string[] = new Array(this.codeLength).fill('');

  // États du composant
  isLoading = false;
  isVerifying = false;
  hasError = false;
  errorMessage = '';

  // Données utilisateur temporaires
  tempUser: any = null;
  userEmail = '';

  // Timer pour le renvoi
  canResend = false;
  resendTimer = 60;
  resendInterval: any;

  ngOnInit() {
    this.logger.info('VerifyCodeComponent - Initialisation');

    // Récupérer les données de navigation de manière sécurisée
    const navigationState = this.navigationService.getNavigationState();

    // Récupération directe pour fallback
    const directState = history.state;

    if (!navigationState) {
      this.logger.warn('Accès non autorisé à verify-code via service');

      // Fallback: essayer de récupérer depuis history.state directement
      if (directState?.email && directState?.fromLogin) {
        this.logger.info('Données trouvées dans history.state directement');
        this.userEmail = directState.email;
      } else {
        this.logger.error('Aucune donnée email trouvée, redirection vers login');
        this.navigationService.navigateToLogin();
        return;
      }
    } else {
      // Récupérer l'email
      this.userEmail = navigationState.email || '';
    }

    this.logger.info('Composant verify-code initialisé', { email: this.userEmail });

    // Démarrer le timer de renvoi
    this.startResendTimer();

    // Focus automatique sur le premier champ
    setTimeout(() => {
      this.focusInput(0);
    }, 100);
  }

  ngOnDestroy() {
    if (this.resendInterval) {
      clearInterval(this.resendInterval);
    }
  }

  /**
   * Gestion de la saisie dans un champ
   */
  onInput(event: any, index: number) {
    const value = event.target.value;

    // Nettoyer la valeur (garder seulement les chiffres)
    const cleanValue = value.replace(/[^0-9]/g, '');

    if (cleanValue.length > 1) {
      // Si plusieurs caractères sont saisis (collage), traiter comme un collage
      this.handlePaste(cleanValue, index);
      return;
    }

    // Mettre à jour la valeur
    this.code[index] = cleanValue;
    event.target.value = cleanValue;

    // Réinitialiser l'erreur si l'utilisateur tape
    if (this.hasError) {
      this.clearError();
    }

    // Passer au champ suivant si une valeur est saisie
    if (cleanValue && index < this.codeLength - 1) {
      this.focusInput(index + 1);
    }

    // Vérifier automatiquement si le code est complet
    if (this.isCodeComplete()) {
      setTimeout(() => {
        this.verifyCode();
      }, 100);
    }
  }

  /**
   * Gestion des touches spéciales
   */
  onKeyDown(event: KeyboardEvent, index: number) {
    const key = event.key;

    // Backspace: effacer et revenir au champ précédent
    if (key === 'Backspace') {
      if (!this.code[index] && index > 0) {
        this.focusInput(index - 1);
        this.code[index - 1] = '';
        this.updateInputValue(index - 1, '');
      } else {
        this.code[index] = '';
        this.updateInputValue(index, '');
      }
      this.clearError();
    }

    // Flèches gauche/droite pour navigation
    else if (key === 'ArrowLeft' && index > 0) {
      this.focusInput(index - 1);
    }
    else if (key === 'ArrowRight' && index < this.codeLength - 1) {
      this.focusInput(index + 1);
    }

    // Entrée pour vérifier
    else if (key === 'Enter' && this.isCodeComplete()) {
      this.verifyCode();
    }
  }

  /**
   * Gestion du collage
   */
  onPaste(event: ClipboardEvent, index: number) {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text') || '';
    this.handlePaste(pastedData, index);
  }

  /**
   * Traiter le collage de données
   */
  private handlePaste(data: string, startIndex: number) {
    // Nettoyer les données (garder seulement les chiffres)
    const cleanData = data.replace(/[^0-9]/g, '');

    // Remplir les champs à partir de l'index de départ
    for (let i = 0; i < cleanData.length && (startIndex + i) < this.codeLength; i++) {
      const targetIndex = startIndex + i;
      this.code[targetIndex] = cleanData[i];
      this.updateInputValue(targetIndex, cleanData[i]);
    }

    // Focus sur le dernier champ rempli ou le suivant
    const lastFilledIndex = Math.min(startIndex + cleanData.length - 1, this.codeLength - 1);
    const nextIndex = lastFilledIndex < this.codeLength - 1 ? lastFilledIndex + 1 : lastFilledIndex;
    this.focusInput(nextIndex);

    // Vérifier automatiquement si le code est complet
    if (this.isCodeComplete()) {
      setTimeout(() => {
        this.verifyCode();
      }, 100);
    }

    this.clearError();
  }

  /**
   * Mettre le focus sur un champ spécifique
   */
  private focusInput(index: number) {
    setTimeout(() => {
      const inputs = this.codeInputs.toArray();
      if (inputs[index]) {
        inputs[index].nativeElement.focus();
        inputs[index].nativeElement.select();
      }
    }, 10);
  }

  /**
   * Mettre à jour la valeur d'un input
   */
  private updateInputValue(index: number, value: string) {
    const inputs = this.codeInputs.toArray();
    if (inputs[index]) {
      inputs[index].nativeElement.value = value;
    }
  }

  /**
   * Vérifier si le code est complet
   */
  isCodeComplete(): boolean {
    return this.code.every(digit => digit !== '') && this.code.join('').length === this.codeLength;
  }

  /**
   * Obtenir le code complet
   */
  private getFullCode(): string {
    return this.code.join('');
  }

  /**
   * Vérifier le code auprès de l'API
   */
  async verifyCode() {
    if (!this.isCodeComplete() || this.isVerifying) return;

    this.isVerifying = true;
    this.clearError();

    try {
      const fullCode = this.getFullCode();
      this.logger.info('Vérification du code en cours...');

      const response: any = await this.authService.verifyCode(fullCode).toPromise();

      if (!response?.success) {
        this.showError(response?.message || 'Code invalide.');
        this.clearCode();
        return;
      }

      // ✅ Le token est déjà stocké dans localStorage par AuthService

      // Vérifie la session (avec token dans header)
      const connectCheck = await this.authService.isConnect().toPromise();
      if (!connectCheck?.isConnect) {
        this.showError('Session invalide. Veuillez vous reconnecter.');
        this.authService.removeToken();
        this.router.navigate(['/auth']);
        return;
      }
      // console.log('✅ Token enregistré :', this.authService.getToken());


      await this.presentSuccessToast('Connexion réussie !');
      console.log('✅ Token enregistré :', this.authService.getToken());

      setTimeout(() => this.router.navigate(['/admin']), 1000);

    } catch (error) {
      this.logger.error('Erreur verifyCode', error);
      this.showError('Erreur de connexion.');
    } finally {
      this.isVerifying = false;
    }
  }


  /**
   * Renvoyer le code
   */
  async resendCode() {
    if (!this.canResend || this.isLoading) {
      return;
    }

    this.isLoading = true;

    try {
      const response: any = await this.authService.resendCode().toPromise();

      if (response?.success) {
        await this.presentSuccessToast('Un nouveau code a été envoyé à votre email.');
        this.clearCode();
        this.startResendTimer();
        this.focusInput(0);
      } else {
        await this.presentErrorToast(response?.message || 'Erreur lors du renvoi du code.');
      }

    } catch (error) {
      this.logger.error('Erreur lors du renvoi du code', error);
      await this.presentErrorToast('Erreur lors du renvoi. Veuillez réessayer.');
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Démarrer le timer de renvoi
   */
  private startResendTimer() {
    this.canResend = false;
    this.resendTimer = 60;

    this.resendInterval = setInterval(() => {
      this.resendTimer--;
      if (this.resendTimer <= 0) {
        this.canResend = true;
        clearInterval(this.resendInterval);
      }
    }, 1000);
  }

  /**
   * Effacer le code
   */
  private clearCode() {
    this.code = new Array(this.codeLength).fill('');
    const inputs = this.codeInputs.toArray();
    inputs.forEach(input => {
      input.nativeElement.value = '';
    });
  }

  /**
   * Afficher une erreur
   */
  private showError(message: string) {
    this.hasError = true;
    this.errorMessage = message;
  }

  /**
   * Effacer l'erreur
   */
  private clearError() {
    this.hasError = false;
    this.errorMessage = '';
  }

  /**
   * Animation de secousse pour les erreurs
   */
  private shakeInputs() {
    const inputs = this.codeInputs.toArray();
    inputs.forEach(input => {
      input.nativeElement.classList.add('shake');
      setTimeout(() => {
        input.nativeElement.classList.remove('shake');
      }, 600);
    });
  }

  /**
   * Retour à la page de login
   */
  goBack() {
    this.navigationService.navigateToLogin();
  }

  /**
   * Toast de succès
   */
  private async presentSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color: 'success',
      position: 'top'
    });
    await toast.present();
  }

  /**
   * Toast d'erreur
   */
  private async presentErrorToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 4000,
      color: 'danger',
      position: 'top'
    });
    await toast.present();
  }
}
