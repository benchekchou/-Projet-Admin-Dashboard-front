import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FormCardComponent, FormField, FormAction } from '../../../../shared/components/form-card/form-card.component';
import { AdminUsersService } from '../../services/admin-users.service';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonContent,
  IonToast
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-user-form-refactored',
  templateUrl: './user-form-refactored.component.html',
  styleUrls: ['./user-form-refactored.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormCardComponent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonToast
  ]
})
export class UserFormRefactoredComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  toastMessage = '';

  // Configuration des champs du formulaire
  fields: FormField[] = [
    {
      key: 'email',
      label: 'Email',
      type: 'email',
      placeholder: 'ex: admin@soluxury.com',
      required: true
    },
    {
      key: 'role',
      label: 'Rôle',
      type: 'select',
      required: true,
      options: [
        { value: 'admin', label: 'Administrateur' },
        { value: 'superadmin', label: 'Super Administrateur' },
        { value: 'manager', label: 'Manager' },
        { value: 'invité', label: 'Invité' }
      ]
    }
  ];

  // Configuration des actions du formulaire
  actions: FormAction[] = [
    {
      key: 'submit',
      label: 'Créer l\'administrateur',
      type: 'submit',
      color: 'primary',
      icon: 'person-add'
    },
    {
      key: 'reset',
      label: 'Réinitialiser',
      type: 'button',
      color: 'medium',
      fill: 'outline',
      icon: 'refresh'
    },
    {
      key: 'cancel',
      label: 'Annuler',
      type: 'button',
      color: 'danger',
      fill: 'outline',
      icon: 'close'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private adminUsersService: AdminUsersService,
    private router: Router
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: ['admin', [Validators.required]]
    });
  }

  onSubmit() {
    if (this.form.valid) {
      this.loading = true;
      const { email, role } = this.form.value;

      this.adminUsersService.createAdmin({ email, role }).subscribe({
        next: (res) => {
          this.toastMessage = res?.message || 'Administrateur créé avec succès';
          this.loading = false;
          this.form.reset({ role: 'admin' });
          // Redirection après succès
          setTimeout(() => this.router.navigate(['/admin/users/userAdmin']), 2000);
        },
        error: (err) => {
          console.error(err);
          this.toastMessage = 'Erreur lors de la création de l\'administrateur';
          this.loading = false;
        }
      });
    }
  }

  onAction(actionData: { action: string; form: FormGroup }) {
    const { action } = actionData;

    switch (action) {
      case 'reset':
        this.form.reset({ role: 'admin' });
        break;
      case 'cancel':
        this.router.navigate(['/admin/users/userAdmin']);
        break;
    }
  }
}
