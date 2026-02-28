import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../services/api/auth.service';

type TokenStatus = 'loading' | 'valid' | 'invalid';

@Component({
  selector: 'app-signup-admin',
  templateUrl: './signup-admin.component.html',
  styleUrls: ['./signup-admin.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class SignupAdminComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private toastCtrl = inject(ToastController);

  status: TokenStatus = 'loading';
  errorMessage = '';
  token = '';
  isSubmitting = false;

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  });

  private sub?: Subscription;

  ngOnInit(): void {
    // 1) Extraire le token depuis l'URL
    this.sub = this.route.paramMap.subscribe(async params => {
      this.token = params.get('token') ?? '';
      console.log(this.token);
      if (!this.token) {
        this.status = 'invalid';
        this.errorMessage = 'Lien invalide.';
        return;
      }

      // 2) Vérifier le token auprès du backend
      this.status = 'loading';
      this.errorMessage = '';
      // Nouveau: utiliser l'endpoint swagger /api/auth/verify-token
      this.authService.verifyJwtToken(this.token).subscribe({
        next: (res) => {
          const valid = !!res?.valid || !!res?.success;
          if (valid) {
            this.status = 'valid';
            const email = (res as any)?.email ?? (res as any)?.decoded?.email;
            if (email) {
              this.form.patchValue({ email });
            }
          } else {
            this.status = 'invalid';
            this.errorMessage = res?.message || 'Lien invalide ou expiré.';
          }
        },
        error: (err) => {
          this.status = 'invalid';
          this.errorMessage = err?.error?.message || 'Erreur lors de la vérification du lien.';
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  // 3) Validation custom: confirmer mot de passe
  private passwordsMatch(): boolean {
    const p = this.form.get('password')?.value;
    const c = this.form.get('confirmPassword')?.value;
    return p && c && p === c;
  }

  async onSubmit(): Promise<void> {
    if (this.status !== 'valid') {
      await this.presentToast('Lien invalide ou expiré. Veuillez réessayer.');
      return;
    }
    if (this.form.invalid) {
      await this.presentToast('Veuillez corriger les champs du formulaire.');
      return;
    }
    if (!this.passwordsMatch()) {
      await this.presentToast('Les mots de passe ne correspondent pas.');
      return;
    }

    const payload = {
      password: String(this.form.value.password || '')
    };

    this.isSubmitting = true;
    this.authService
      .signupAdmin(payload, this.token)
      .pipe(finalize(() => { this.isSubmitting = false; }))
      .subscribe({
      next: async (res) => {
        console.log(res.success + "  sspkpp" + res.message);
        if (res?.success) {
          await this.presentToast('Compte admin créé avec succès. Veuillez vous connecter.');
          this.router.navigate(['/login']);
        } else {
          await this.presentToast(res?.message || 'Échec de la création du compte.');
        }
      },
      error: async (err) => {
        await this.presentToast(err?.error?.message || 'Erreur lors de la création du compte.');
      }
    });
  }

  async presentToast(message: string) {
    const t = await this.toastCtrl.create({ message, duration: 2500 });
    await t.present();
  }
}


