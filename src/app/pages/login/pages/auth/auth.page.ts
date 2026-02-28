import { Component, inject, OnInit } from '@angular/core';
import { IonicModule, ModalController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/api/auth.service';
import { StorageService } from '../../services/api/storage.service';
import { NavigationService } from '../../services/navigation.service';
import { LoggerService } from '../../../../core/services/logger.service';
 import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { firstValueFrom, Observable } from 'rxjs';
import { showThrottleMessage } from 'ethers';
import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';

addIcons({ 'eye-outline': eyeOutline, 'eye-off-outline': eyeOffOutline });

@Component({
  selector: 'app-auth',
  templateUrl: './auth.page.html',
  styleUrls: ['./auth.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, NgxIntlTelInputModule],
})
export class AuthPage implements OnInit {

  private auth = inject(AuthService);
  private storage = inject(StorageService);

  selectedTab: 'login' | 'signup' = 'login';
  stepSignup = 1;
  genres: any[] = [];
  phone_number!: any;
  loginData = {
    email: '',
    password: ''
  };
  loginPasswordVisible = false;

  // 2FA state
  awaitingOtp: boolean = false;
  otpCode: string = '';
  tempUser: any = null;

  // Loading states
  isLoggingIn: boolean = false;
  isFormValid: boolean = false;

  phoneIsValide: boolean = false;

  signupData = {
    fname: '',
    lname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone_number: this.phone_number,
    date_naissance: '',
    gender: '',
    acceptTerms: false
  };

  passwordPattern: string =
    '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\-=[\\]{};:"\\\\|,.<>/?]).{8,}$';

  constructor(
    private modalCtrl: ModalController,
    private router: Router,
    private authService: AuthService,
    private toastController: ToastController,
    private route: ActivatedRoute,
    private navigationService: NavigationService,
    private logger: LoggerService
  ) { }


  // async loginWithGoogle(type: string) {
  //   try {
  //     const profile = await this.authService.signInWithGoogle();
  //     if (type === 'login') {
  //       if (!profile.profileExists) {
  //         await this.presentErrorToast('Profile does not exist, please complete your profile.');
  //         this.selectTab("signup")
  //         this.remplireFormGoogle(profile);
  //       }else{ //profileExiste
  //           console.log('Profile exists, proceeding with login...');
  //           await this.onLoginWithGoogle(profile.idToken);
  //       }
  //     }
  //     else if (type === 'signup') {
  //       this.remplireFormGoogle(profile);
  //       this.selectTab("signup")
  //     }
  //     console.log('Google profile:', profile);
  //   } catch (err) {
  //     console.error('Login error:', err);
  //   }
  // }

  remplireFormGoogle(profile: any) {
    this.signupData.fname = profile.firstName;
    this.signupData.lname = profile.lastName;
    this.signupData.email = profile.email;
    this.signupData.phone_number = {
      number: profile.phoneNumber || '',
      countryCode: 'MA'
    };
    this.signupData.date_naissance = profile.birthday || '';
    this.signupData.username = profile.email.split('@')[0]; // Extract username from email

  }

  logout() { this.auth.signOut().catch(err => console.error(err)); }


  ngOnInit(): void {
  /*  this.authService.getAllGenres().subscribe({
      next: (data) => {
        if (data.status == 200) {
          this.genres = data.data;
        }
      },
      error: (error) => {
        console.log(error)
      }
    })*/

    this.route.paramMap.subscribe(async (params) => {
      const token = params.get('token');
      console.log(token)
      let response: any
      if (token) {
        try {
          response = await firstValueFrom(this.authService.activeCompte(token));
          if (response.status === 200)
            this.presentSuccessToast(response.message)
          else
            this.presentErrorToast(response.message)
        } catch (err: any) {
          console.error('Erreur activation:', err);

          // Vérifier si c'est un HttpErrorResponse
          if (err.error && err.error.message) {
            this.presentErrorToast(err.error.message); // ✅ message backend
          } else {
            this.presentErrorToast('Une erreur est survenue lors de l’activation.');
          }
        }
      }
    });
  }

  // selectTab(tab: 'login' | 'signup') {
  //   this.selectedTab = tab;
  //   this.stepSignup = 1;
  // }

  async onLogin() {
    // Validation préalable
    const { email, password } = this.normalizeLoginCredentials();
    this.loginData.email = email;
    this.loginData.password = password;

    if (!this.isLoginFormValid()) {
      await this.presentErrorToast('Veuillez remplir tous les champs correctement.');
      return;
    }

    // Démarrer l'état de chargement
    this.isLoggingIn = true;

    try {
      this.logger.info('Tentative de connexion', { email: this.loginData.email });

      const response: any = await this.authService.login({ email, password }).toPromise();
      this.logger.info('Réponse du serveur reçue', { success: response?.success });

      // Vérification de la validité de la réponse
      if (response.success) {
        // const user = response.user || response.data?.user;
        // const token = response.token || response.data?.token;

        // console.log('✅ Login réussi, utilisateur:', user);
        // console.log('🔑 Token reçu:', token);

        // Stocker les données temporaires
        // this.tempUser = user;
        // this.storage.setToken(token);

        // Afficher un message de succès
        await this.presentSuccessToast('Connexion réussie ! Code envoyé par email.');

        // Redirection vers la page de vérification
        await this.navigateToVerifyCode(this.loginData.email);
        return;
      }

      // Gestion des erreurs de réponse
      await this.presentErrorToast(response?.message || "Réponse inattendue du serveur.");

    } catch (error: any) {
      this.logger.error('Erreur de connexion', error);

      // Gestion centralisée des erreurs
      await this.handleError(error);
    } finally {
      // Arrêter l'état de chargement
      this.isLoggingIn = false;
    }
  }

  // Vérification de la validité de la réponse
  isResponseValid(response: any): boolean {
    return response?.user && response?.token;
  }

  // Gestion centralisée des erreurs
  async handleError(error: any) {
    let errorMessage = 'Échec de la connexion. Réessayez.';

    if (error.status === 401) {
      errorMessage = 'Email ou mot de passe incorrect.';
    } else if (error.status === 403) {
      errorMessage = 'Compte désactivé. Contactez l\'administrateur.';
    } else if (error.status === 429) {
      errorMessage = 'Trop de tentatives. Réessayez plus tard.';
    } else if (error.status === 0) {
      errorMessage = 'Erreur de connexion. Vérifiez votre internet.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    await this.presentErrorToast(errorMessage);
  }

  // Navigation vers verify-code
  async navigateToVerifyCode(email: string) {
    try {
      await this.navigationService.navigateToVerifyCode(email);
    } catch (navError) {
      this.logger.error('Erreur navigation', navError);
      // Fallback: navigation directe
      this.router.navigate(['/login/verify-code'], {
        state: {
          email: email,
          fromLogin: true,
          timestamp: Date.now()
        }
      });
    }
  }


  async onVerifyOtp() {
    if (!this.awaitingOtp || !this.otpCode?.trim()) {
      await this.presentErrorToast('Veuillez saisir le code OTP.');
      return;
    }
    try {
      const res: any = await this.authService.verifyCode(this.otpCode.trim()).toPromise();
      if (!res?.success) {
        await this.presentErrorToast(res?.message || 'Code OTP invalide');
        return;
      }

      // Check connectivity using current JWT
      const connect = await this.authService.isConnect().toPromise();
      if (!connect?.isConnect) {
        await this.presentErrorToast("Session invalide. Veuillez réessayer.");
        return;
      }

      // Load full profile
      const profile = await this.authService.getProfileById(this.tempUser?.id).toPromise();
      sessionStorage.setItem('user', JSON.stringify(profile || this.tempUser));

      // Navigate to profile or admin
      await this.router.navigate(['/profile']);
      this.awaitingOtp = false;
      this.otpCode = '';
      this.tempUser = null;
    } catch (error) {
      console.error(error);
      await this.presentErrorToast("Échec de la vérification du code.");
    }
  }

  // async onLoginWithGoogle(tokenId:string) {
  //   try {
  //     const response : any = await this.authService.loginWithGoogle(tokenId).toPromise();
  //     if (response && response.data.token && response.data.user) {
  //       sessionStorage.setItem('user', JSON.stringify(response.data.user));
  //       sessionStorage.setItem('token', response.data.token);
  //       await this.router.navigate(['/profile']);
  //       this.modalCtrl.dismiss();
  //       console.log('Login successful:', response);
  //     }
  //   } catch (err) {
  //     console.error('Login error:', err);
  //     this.presentErrorToast("Échec de la connexion.");
  //   }
  // }

  // async onSignup() {
  //   try {
  //     // Préparer les données d'inscription
  //     const signupPayload = {
  //       ...this.signupData,
  //       phone_number: this.signupData.phone_number?.number || ''
  //     };

  //     const response: any = await this.authService.register(signupPayload).toPromise();

  //     if (response && response.status === 201) {
  //       await this.presentSuccessToast('Inscription réussie ! Vérifiez votre email.');
  //       this.selectTab('login');
  //     }
  //   } catch (error: any) {
  //     await this.handleSignupError(error);
  //   }
  // }

  private async handleSignupError(error: any) {
    if (error instanceof HttpErrorResponse) {
      const err = error.error;

      // Conflit 409 (Conflit - email ou username déjà utilisé)
      if (error.status === 409 || err?.status === 409) {
        const messageErr = Array.isArray(err.message)
          ? err.message.join(' et ')
          : err.message;
        await this.presentErrorToast(messageErr);

      // Erreur de validation (400)
      } else if (error.status === 400 || err?.status === 400) {
        const messageErr = Array.isArray(err.messagesErreurs)
          ? err.messagesErreurs.join('\n')
          : err.messagesErreurs;
        await this.presentErrorToast(messageErr);

      // Gestion des erreurs sous forme de string
      } else if (typeof err === 'string') {
        if (err.toLowerCase().includes('email')) {
          await this.presentErrorToast("L'email est déjà utilisé.");
        } else if (err.toLowerCase().includes('username')) {
          await this.presentErrorToast("Le nom d'utilisateur est déjà utilisé.");
        } else {
          await this.presentErrorToast(err);
        }

      // Gestion des erreurs sous forme d'objet
      } else if (typeof err === 'object') {
        if (err.email) {
          await this.presentErrorToast(err.email);
        } else if (err.username) {
          await this.presentErrorToast(err.username);
        } else if (err.message) {
          await this.presentErrorToast(err.message);
        } else {
          await this.presentErrorToast("Erreur lors de l'inscription.");
        }
      } else {
        await this.presentErrorToast("Erreur lors de l'inscription.");
      }
    } else {
      await this.presentErrorToast("Erreur lors de l'inscription. Essayer plus tard.");
    }
  }

  async onGoogleLogin() {
    console.log('Google login clicked');
    try {
      // const googleUser = await GoogleAuth.signIn();
      // // const { email, name, imageUrl } = googleUser;
      //  console.log('Google user:', googleUser);

      // // Pré-remplir le formulaire
      // this.registerForm.patchValue({
      //   name: name,
      //   email: email,
      //   photo: imageUrl
      // });

    } catch (err) {
      console.error('Erreur Google login:', err);
    }
  }

  onXLogin() {
    console.log('X login clicked');
  }

  async onConnectWallet() {
    console.log('Connect wallet clicked');
    try {
      await this.presentSuccessToast('Redirecting to wallet page...');
      this.router.navigate(['/list-wallet']);
    } catch (error) {
      console.error('Navigation error:', error);
      await this.presentErrorToast('Failed to navigate to wallet page');
    }
  }

  onForgotPassword() {
    // console.log("test")
    this.router.navigate(['/demande-modifer-mot-pass'])
  }

  onCreateAccount() {
    // If a dedicated register route exists in the future, navigate there
    // For now, redirect to verify-code entry or a placeholder page
    try {
      this.router.navigate(['/login/verify-code']);
    } catch (e) {
      this.logger.error('Navigation create account', e);
    }
  }

  goToStepTwo() {
    if (this.isStepOneValid()) {
      this.stepSignup = 2;
    }
  }

  customSelectOptions = {
    cssClass: 'no-cancel-btn'
  };

  onGenderChange(value: string) {
    console.log('Genre sélectionné :', value);
    this.signupData.gender = value;
  }

  /**
   * Valider le formulaire de connexion
   */
  isLoginFormValid(): boolean {
    const normalizedEmail = this.normalizeEmail(this.loginData.email);
    const normalizedPassword = this.sanitizeInput(this.loginData.password);
    const emailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(normalizedEmail);
    const passwordValid = normalizedPassword.length >= 6;

    this.isFormValid = emailValid && passwordValid;
    return this.isFormValid;
  }

  /**
   * Validation en temps réel du formulaire
   */
  onLoginFormChange() {
    this.isLoginFormValid();
  }

  isStepOneValid(): boolean {
    const data = this.signupData;

    const usernameValid = /^[A-Za-z]{3,}$/.test(data.username);
    const emailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(data.email);
    const passwordValid = new RegExp(this.passwordPattern).test(data.password);
    const passwordsMatch = data.password === data.confirmPassword;

    return usernameValid && emailValid && passwordValid && passwordsMatch;
  }

  isPhoneValid(): boolean {
    const pn = this.signupData?.phone_number;
    if (!pn || !pn.number || !pn.countryCode) {
      this.phoneIsValide = false;
      return false;
    }
    try {
      this.phoneIsValide = isValidPhoneNumber(pn.number, pn.countryCode);
      return this.phoneIsValide;
    } catch {
      this.phoneIsValide = false;
      return false;
    }
  }


  isStepTwoValid(): boolean {
    const data = this.signupData;

    const fnameValid = /^[a-zA-Z]{2,}$/.test(data.fname);
    const lnameValid = /^[a-zA-Z]{2,}$/.test(data.lname);
    // const phoneValid = /^[0-9]{7,15}$/.test(data.phone_number);
    const birthDateValid = !!data.date_naissance && data.date_naissance.trim() !== '';
    const genderValid = !!data.gender && data.gender.trim() !== '';
    const termsAccepted = data.acceptTerms === true;


    return (
      fnameValid &&
      lnameValid &&
      this.phoneIsValide &&
      birthDateValid &&
      genderValid &&
      termsAccepted
    );
  }

  async presentSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color: 'success',
      position: 'top'
    });
    toast.present();
  }

  async presentErrorToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color: 'danger',
      position: 'top'
    });
    toast.present();
  }

  togglePasswordVisibility(): void {
    if (this.isLoggingIn) {
      return;
    }
    this.loginPasswordVisible = !this.loginPasswordVisible;
  }

  private sanitizeInput(value: string | null | undefined): string {
    return (value ?? '').trim();
  }

  private normalizeEmail(value: string | null | undefined): string {
    return this.sanitizeInput(value).toLowerCase();
  }

  private normalizeLoginCredentials(): { email: string; password: string } {
    return {
      email: this.normalizeEmail(this.loginData.email),
      password: this.sanitizeInput(this.loginData.password),
    };
  }
}
