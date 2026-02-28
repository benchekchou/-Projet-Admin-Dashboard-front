import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonToast,
  IonBackButton,
  IonButtons,
  IonToggle,
  IonNote,
} from '@ionic/angular/standalone';
import {
  arrowBack,
  save,
  checkmark,
  linkOutline,
  cloudUploadOutline,
  imageOutline,
  trashOutline,
  closeOutline,
} from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminPacksService } from '../../services/admin-packs.service';
import { CreatePackRequest, Pack } from '../../models/pack.model';
import { MediaService } from '../../services/admin-media.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-pack-form',
  templateUrl: './pack-form.component.html',
  styleUrls: ['./pack-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonButton,
    IonIcon,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonToast,
    IonBackButton,
    IonButtons,
    IonToggle,
    IonNote,
  ],
})
export class PackFormComponent implements OnInit {
  packForm: FormGroup;
  isEditMode = false;
  isLoading = false;
  isSaving = false;
  packId: number | null = null;
  toastMessage = '';
  selectedFile: File | null = null;
  private readonly imageUrlValidator: ValidatorFn = (
    control: AbstractControl,
  ) => {
    const value = (control.value ?? '').toString().trim();
    if (this.selectedFile && !value) {
      return null;
    }
    if (!value) {
      return { required: true };
    }
    const pattern = /^https?:\/\/.+/i;
    return pattern.test(value) ? null : { pattern: true };
  };

  constructor(
    // eslint-disable-next-line @angular-eslint/prefer-inject
    private fb: FormBuilder,
    // eslint-disable-next-line @angular-eslint/prefer-inject
    private adminPacksService: AdminPacksService,
    // eslint-disable-next-line @angular-eslint/prefer-inject
    private route: ActivatedRoute,
    // eslint-disable-next-line @angular-eslint/prefer-inject
    private router: Router,
    // eslint-disable-next-line @angular-eslint/prefer-inject
    private mediaService: MediaService
  ) {
    addIcons({
      linkOutline,
      cloudUploadOutline,
      imageOutline,
      trashOutline,
      closeOutline,
      save,
      arrowBack,
      checkmark,
    });

    this.packForm = this.fb.group({
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ],
      ],
      description: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(1000),
        ],
      ],
      price_usd: [0, [Validators.required, Validators.min(0.01)]],
      image_url: ['', [this.imageUrlValidator]],
      type: ['bronze', [Validators.required]],
      is_active: [true, [Validators.required]],
      limited_quantity: [null, [Validators.min(0)]],
      bonus_threshold: [false, []],
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.packId = parseInt(params['id']);
        this.loadPack();
      }
    });
  }

  async loadPack() {
    if (!this.packId) return;

    this.isLoading = true;
    try {
      const pack: Pack = await firstValueFrom(
        this.adminPacksService.getPackDetails(this.packId),
      );
      if (pack) {
        this.packForm.patchValue({
          name: pack.name,
          description: pack.description ?? '',
          price_usd: pack.price_usd ?? 0,
          image_url: pack.image_url ?? '',
          type: pack.type ?? 'bronze',
          limited_quantity: pack.limited_quantity ?? null,
          bonus_threshold: pack.bonus_threshold ?? false,
          is_active: pack.is_active ?? true,
        });
      }
    } catch (error) {
      console.error('Error loading pack:', error);
      this.showToast('Erreur lors du chargement du pack');
    } finally {
      this.isLoading = false;
    }
  }
  // onFileSelected($event:any){
  //   const file:File=$event.target.files[0];
  //   if(file){
  //     this.packForm.patchValue({image_url:file.name});
  //   }
  //             }

  // ðŸ“¸ Gestion de la selection dâ€™un fichier image
  /*onUploadImage() {
    if (!this.selectedFile) {
      this.showToast('Veuillez choisir une image');
      return;
    }
    this.isUploading = true;

    this.mediaService.uploadImage(
      this.selectedFile,
      `pack ${this.packId}`,
      1,
      this.packForm.get('name')?.value ?? this.selectedFile?.name ?? 'pack-image',
    ).subscribe({
      next: (res) => {
        console.log('âœ… Upload reussi', res.url);
        // injecter lâ€™URL dans le form
        this.packForm.patchValue({ image_url: res.url });
        this.showToast('Image uploadee avec succes');
      },
      error: (err) => {
        console.error('âŒ Erreur upload', err);
        this.showToast('Erreur lors de lâ€™upload de lâ€™image');
      },
      complete: () => {
        this.isUploading = false;
      }
    });
  }*/

  // Ã‰tat d'upload pour desactiver les actions liees au fichier
  isUploading = false;

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement | null;

    if (input?.files?.length) {
      this.selectedFile = input.files[0] ?? null;
    } else {
      this.selectedFile = null;
    }

    this.packForm.get('image_url')?.updateValueAndValidity();
  }

  async onSubmit() {
    this.packForm.get('image_url')?.updateValueAndValidity();
    if (this.packForm.invalid) {
      this.markFormGroupTouched();
      this.showToast('Veuillez corriger les erreurs du formulaire');
      return;
    }

    this.isSaving = true;
    try {
      const form = this.packForm.getRawValue();
      const nameValue = (form.name ?? '').toString().trim();
      let imageUrl = (form.image_url ?? '').toString().trim();

      if (this.selectedFile) {
        const mediaName = nameValue || this.selectedFile.name;
        const uploadRes = await firstValueFrom(
          this.mediaService.uploadImage(
            this.selectedFile,
            `pack-${this.packId ?? 'new'}`,
            1,
            mediaName,
          ),
        );
        const uploadedUrl = uploadRes?.media?.url;
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
          this.packForm.patchValue({ image_url: imageUrl });
        } else {
          this.showToast('Impossible de recuperer l\'URL de l\'image televersee');
        }
        this.packForm.get('image_url')?.updateValueAndValidity();
      }

      if (!imageUrl) {
        this.showToast('Veuillez fournir une URL d\'image valide');
        this.isSaving = false;
        return;
      }

      if (!nameValue) {
        this.showToast('Le nom du pack est requis');
        this.isSaving = false;
        this.packForm.get('name')?.setErrors({ required: true });
        return;
      }

      const descriptionValue =
        form.description && form.description.trim().length > 0
          ? form.description.trim()
          : null;

      const priceUsd = Number(form.price_usd);
      if (Number.isNaN(priceUsd)) {
        this.showToast('Prix USD invalide');
        this.isSaving = false;
        return;
      }

      const limitedQuantityValue =
        form.limited_quantity === '' ||
        form.limited_quantity === null ||
        Number.isNaN(Number(form.limited_quantity))
          ? null
          : Number(form.limited_quantity);

      const payload: CreatePackRequest = {
        name: nameValue,
        description: descriptionValue,
        price_usd: priceUsd,
        image_url: imageUrl,
        type: form.type ?? 'bronze',
        is_active: !!form.is_active,
        limited_quantity: limitedQuantityValue,
        bonus_threshold: !!form.bonus_threshold,
      };

      if (this.isEditMode && this.packId) {
        await firstValueFrom(
          this.adminPacksService.updatePack(this.packId, payload),
        );
        this.showToast('Pack modifie avec succes');
      } else {
        await firstValueFrom(this.adminPacksService.createPack(payload));
        this.showToast('Pack cree avec succes');
      }

      this.router.navigate([':/admin/pack-list']);
    } catch (error) {
      console.error('[PackForm] Error saving pack:', error);
      this.showToast('Erreur lors de la sauvegarde');
    } finally {
      this.isSaving = false;
      this.selectedFile = null;
    }
  }

  markFormGroupTouched() {
    Object.keys(this.packForm.controls).forEach((key) => {
      const control = this.packForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.packForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} est requis`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} doit contenir au moins ${
          field.errors['minlength'].requiredLength
        } caracteres`;
      }
      if (field.errors['maxlength']) {
        return `${this.getFieldLabel(fieldName)} ne peut pas depasser ${
          field.errors['maxlength'].requiredLength
        } caracteres`;
      }
      if (field.errors['min']) {
        return `${this.getFieldLabel(fieldName)} doit etre superieur a ${
          field.errors['min'].min
        }`;
      }
      if (field.errors['pattern']) {
        // Specific message for decimal pattern (e.g., ETH amount)
        return `${this.getFieldLabel(fieldName)} a un format invalide`;
      }
    }
    return '';
  }



  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: 'Nom',
      description: 'Description',
      price_usd: 'Prix (USD)',
      image_url: 'Image (URL)',
      type: 'Type',
      limited_quantity: 'Quantite limitee',
      bonus_threshold: 'Inclut un bonus',
      is_active: 'Statut actif',
    };
    return labels[fieldName] || fieldName;
  }

  showToast(message: string) {
    this.toastMessage = message;
  }

  goBack() {
    this.router.navigate(['/admin/pack-list']);
  }

  getFormErrors() {
    const errors: any = {};
    Object.keys(this.packForm.controls).forEach((key) => {
      const control = this.packForm.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }
}
