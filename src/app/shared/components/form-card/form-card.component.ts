import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonButton,
  IonSpinner,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonDatetime,
  IonIcon
} from '@ionic/angular/standalone';

export interface FormField {
  key: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'date';
  placeholder?: string;
  required?: boolean;
  options?: { value: any; label: string }[];
  validation?: any[];
}

export interface FormAction {
  key: string;
  label: string;
  type: 'submit' | 'button';
  color?: string;
  fill?: 'solid' | 'outline' | 'clear';
  icon?: string;
}

@Component({
  selector: 'app-form-card',
  templateUrl: './form-card.component.html',
  styleUrls: ['./form-card.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonButton,
    IonSpinner,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonDatetime,
    IonIcon
  ]
})
export class FormCardComponent implements OnInit {
  @Input() title = 'Formulaire';
  @Input() subtitle?: string;
  @Input() form!: FormGroup;
  @Input() fields: FormField[] = [];
  @Input() actions: FormAction[] = [
    { key: 'submit', label: 'Enregistrer', type: 'submit', color: 'primary' },
    { key: 'reset', label: 'Réinitialiser', type: 'button', color: 'medium', fill: 'outline' }
  ];
  @Input() loading = false;
  @Input() showValidationErrors = true;
  @Input() compact = false;

  @Output() submit = new EventEmitter<void>();
  @Output() action = new EventEmitter<{ action: string; form: FormGroup }>();

  ngOnInit() {
    if (!this.form) {
      throw new Error('FormGroup is required for FormCardComponent');
    }
  }

  onSubmit() {
    if (this.form.valid) {
      this.submit.emit();
    }
  }

  onAction(actionKey: string) {
    this.action.emit({ action: actionKey, form: this.form });
  }

  getFieldError(fieldKey: string): string | null {
    const field = this.form.get(fieldKey);
    if (!field || !field.errors || !field.touched) return null;

    const errors = field.errors;
    if (errors['required']) return `${this.getFieldLabel(fieldKey)} est obligatoire`;
    if (errors['email']) return 'Format d\'email invalide';
    if (errors['minlength']) return `Minimum ${errors['minlength'].requiredLength} caractères`;
    if (errors['maxlength']) return `Maximum ${errors['maxlength'].requiredLength} caractères`;

    return 'Champ invalide';
  }

  private getFieldLabel(fieldKey: string): string {
    const field = this.fields.find(f => f.key === fieldKey);
    return field?.label || fieldKey;
  }
}
