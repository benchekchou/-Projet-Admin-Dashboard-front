import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AdminUsersService } from '../../services/admin-users.service';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonToast,
  IonBackButton,
  IonButtons
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonToast,
    IonBackButton,
    IonButtons
  ]
})
export class UserFormComponent  implements OnInit {
  form!: FormGroup;
  isSubmitting = false;
  toastMessage = '';

  roles = [
    { value: 'admin', label: 'admin' },
    { value: 'superadmin', label: 'superadmin' },
    { value: 'manager', label: 'manager' },
    { value: 'invité', label: 'invité' }
  ];

  constructor(private fb: FormBuilder, private adminUsersService: AdminUsersService) { }

  ngOnInit() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: ['admin', [Validators.required]]
    });
  }

  get f() { return this.form.controls; }

  onSubmit() {
    if (this.form.invalid) {
      this.toastMessage = 'Veuillez corriger les erreurs du formulaire';
      return;
    }

    this.isSubmitting = true;
    const { email, role } = this.form.value as { email: string; role: string };
    const invitationPayload = { email, role };
    this.adminUsersService.createAdmin(invitationPayload).subscribe({
      next: (res) => {
        this.toastMessage = res?.message || 'Administrateur créé avec succès';
        this.isSubmitting = false;
        this.form.reset({ role: 'admin' });
      },
      error: (err) => {
        console.error(err);
        this.toastMessage = 'Erreur lors de la création de l\'administrateur';
        this.isSubmitting = false;
      }
    });
  }
}
