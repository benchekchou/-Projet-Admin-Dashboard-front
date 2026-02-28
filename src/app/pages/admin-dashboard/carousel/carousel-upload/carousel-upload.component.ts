import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSpinner,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonButton,
  IonIcon,
  IonToast,
  IonButtons,
  IonBackButton
} from '@ionic/angular/standalone';
import { MediaService } from '../../services/admin-media.service';
import { PermissionService } from '../../../../core/services/permission.service';

@Component({
  selector: 'app-carousel-upload',
  templateUrl: './carousel-upload.component.html',
  styleUrls: ['./carousel-upload.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSpinner,
    IonCard,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonButton,
    IonIcon,
    IonToast,
    IonButtons,
    IonBackButton
  ]
})
export class CarouselUploadComponent implements OnInit {
  imageForm: FormGroup;
  isSaving = false;
  file: File | null = null;
  fileError = '';
  toastMessage = '';
  isEditMode = false;
  mediaId: number | null = null;
  canUploadMedia = false;

  private static readonly MAX_IMAGE_SIZE_MB = 10; // taille max d'image

  constructor(
    private fb: FormBuilder,
    private navCtrl: NavController,
    private route: ActivatedRoute,
    private mediaService: MediaService,
    private permissionService: PermissionService
  ) {
    this.imageForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      orderIndex: [0, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.canUploadMedia = this.permissionService.can('media.upload');
    if (!this.canUploadMedia) {
      this.toastMessage = 'Accès restreint : vous ne pouvez pas gérer les médias.';
      return;
    }

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.mediaId = Number(idParam);

      // Charger les infos existantes
      this.mediaService.getMediaById(this.mediaId).subscribe({
        next: (media: any) => {
          this.imageForm.patchValue({
            title: media?.title || this.deriveTitleFromUrl(media?.url),
            description: media?.description || '',
            orderIndex: media?.order_index ?? 0,
          });
        },
        error: (err) => console.error('Erreur de chargement image :', err),
      });
    }
  }

  private deriveTitleFromUrl(url?: string): string {
    if (!url) return 'Sans titre';
    try {
      const path = url.split('?')[0];
      const file = path.split('/').pop() || 'image';
      return decodeURIComponent(file);
    } catch {
      return 'Sans titre';
    }
  }

  getFieldError(field: string): string | null {
    const ctrl = this.imageForm.get(field);
    return ctrl?.invalid && ctrl?.touched ? 'Champ requis' : null;
  }

  onFileSelected(event: any): void {
    const selected = event.target.files[0];
    if (!selected) return;

    // Vérification du type MIME
    if (!selected.type.startsWith('image/')) {
      this.fileError = 'Veuillez sélectionner une image valide (JPG, PNG, etc.).';
      this.file = null;
      return;
    }

    // Vérification de la taille
    const maxBytes = CarouselUploadComponent.MAX_IMAGE_SIZE_MB * 1024 * 1024;
    if (selected.size > maxBytes) {
      this.fileError = `Fichier trop volumineux (> ${CarouselUploadComponent.MAX_IMAGE_SIZE_MB} Mo).`;
      this.file = null;
      return;
    }

    this.file = selected;
    this.fileError = '';
  }

  onSubmit(): void {
    if (!this.canUploadMedia) {
      this.toastMessage = 'Accès restreint : vous ne pouvez pas gérer les médias.';
      return;
    }

    if (this.imageForm.invalid) {
      this.toastMessage = 'Veuillez remplir tous les champs obligatoires.';
      return;
    }

    this.isSaving = true;
    const { orderIndex } = this.imageForm.value;

    if (this.isEditMode) {
      if (!this.mediaId) {
        this.toastMessage = 'ID image manquant';
        this.isSaving = false;
        return;
      }
      if (!this.file) {
        this.toastMessage = 'Sélectionnez une nouvelle image à enregistrer.';
        this.isSaving = false;
        return;
      }

      this.mediaService.updateMedia(String(this.mediaId), 'carousel', orderIndex, this.file).subscribe({
        next: (_) => {
          this.toastMessage = 'Image mise à jour avec succès';
          this.isSaving = false;
          this.goBack();
        },
        error: (err) => {
          console.error('Erreur update:', err);
          const msg = err?.error?.message || 'Erreur lors de la mise à jour';
          this.toastMessage = msg;
          this.isSaving = false;
        },
      });
    } else {
      if (!this.file) {
        this.toastMessage = 'Veuillez sélectionner une image.';
        this.isSaving = false;
        return;
      }

      const rawTitle = (this.imageForm.value.title ?? '').toString().trim();
      const mediaName = rawTitle || this.file.name;
      this.mediaService.uploadImage(this.file, 'carousel', orderIndex, mediaName).subscribe({
        next: (res: any) => {
          if (res?.success && res?.media?.id) {
            this.toastMessage = 'Image uploadée et enregistrée';
            this.isSaving = false;
            this.goBack();
          } else {
            this.toastMessage = res?.message || 'Erreur lors de l’enregistrement';
            this.isSaving = false;
          }
        },
        error: (err) => {
          console.error('Upload error:', err);
          this.toastMessage = err?.error?.message || 'Erreur lors de l’upload';
          this.isSaving = false;
        },
      });
    }
  }

  goBack(): void {
    this.navCtrl.back();
  }
}
