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
import { AdminVideosService } from '../../services/admin-videos.service';
import { MediaService } from '../../services/admin-media.service';
import { PermissionService } from '../../../../core/services/permission.service';

@Component({
  selector: 'app-video-upload',
  templateUrl: './video-upload.component.html',
  styleUrls: ['./video-upload.component.scss'],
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
export class VideoUploadComponent implements OnInit {
  videoForm: FormGroup;
  isSaving = false;
  file: File | null = null;
  fileError = '';
  toastMessage = '';
  private static readonly MAX_VIDEO_SIZE_MB = 100; // adjust if backend allows more/less
  isEditMode = false;
  mediaId: number | null = null;
  canUploadMedia = false;

  constructor(
    private fb: FormBuilder,
    private navCtrl: NavController,
    private route: ActivatedRoute,
    private videosService: AdminVideosService,
    private mediaService: MediaService,
    private permissionService: PermissionService
  ) {
    this.videoForm = this.fb.group({
      title: ['', Validators.required],
      description: ['',],
      orderIndex: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.canUploadMedia = this.permissionService.can('media.upload');
    if (!this.canUploadMedia) {
      this.toastMessage = 'Accès restreint : vous ne pouvez pas gérer les vidéos.';
      return;
    }

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.mediaId = Number(idParam);
      this.videosService.getVideoById(this.mediaId).subscribe({
        next: (media: any) => {
          const inferredTitle = this.deriveTitleFromUrl(media?.url);
          this.videoForm.patchValue({
            title: inferredTitle,
            orderIndex: media?.order_index ?? 0
          });
        },
        error: _ => {}
      });
    }
  }

  private deriveTitleFromUrl(url?: string): string {
    if (!url) return 'Sans titre';
    try {
      const path = url.split('?')[0];
      const file = path.split('/').pop() || 'media';
      return decodeURIComponent(file);
    } catch {
      return 'Sans titre';
    }
  }

  getFieldError(field: string) {
    const ctrl = this.videoForm.get(field);
    if (ctrl?.invalid && ctrl?.touched) {
      return 'Champ requis';
    }
    return null;
  }

  onFileSelected(event: any) {
    const selected = event.target.files[0];
    if (!selected) {
      return;
    }
    if (!selected.type.startsWith('video/')) {
      this.fileError = 'Veuillez sélectionner un fichier vidéo valide.';
      this.file = null;
      return;
    }
    const maxBytes = VideoUploadComponent.MAX_VIDEO_SIZE_MB * 1024 * 1024;
    if (selected.size > maxBytes) {
      this.fileError = `Fichier trop volumineux (> ${VideoUploadComponent.MAX_VIDEO_SIZE_MB} Mo).`;
      this.file = null;
      return;
    }
    this.file = selected;
    this.fileError = '';
  }

  onSubmit() {
    if (!this.canUploadMedia) {
      this.toastMessage = 'Accès restreint : vous ne pouvez pas gérer les vidéos.';
      return;
    }

    try {
      if (this.videoForm.invalid) {
        this.toastMessage = 'Veuillez remplir tous les champs obligatoires.';
        return;
      }

      this.isSaving = true;

      const orderIndex = Number(this.videoForm.value.orderIndex) || 0;
      if (this.isEditMode) {
        if (!this.mediaId) {
          this.toastMessage = 'ID vidéo manquant';
          this.isSaving = false;
          return;
        }
        if (!this.file) {
          this.toastMessage = 'Sélectionnez un nouveau fichier vidéo à enregistrer.';
          this.isSaving = false;
          return;
        }
        this.mediaService.updateMedia(String(this.mediaId), 'videos', orderIndex, this.file).subscribe({
          next: (_) => {
            this.toastMessage = 'Vidéo mise à jour avec succès';
            this.isSaving = false;
            this.goBack();
          },
          error: (err) => {
            console.error('Update error', err);
            const serverMsg = (err?.error && (err.error.message || err.error.error)) || err?.message;
            this.toastMessage = serverMsg || 'Erreur lors de la mise à jour';
            this.isSaving = false;
          }
        });
      } else {
        if (!this.file) {
          this.toastMessage = 'Veuillez sélectionner un fichier vidéo.';
          this.isSaving = false;
          return;
        }
        // Utilise l'endpoint unifié: /admin/media/upload/:type/:order_index
        const rawTitle = (this.videoForm.value.title ?? '').toString().trim();
        const mediaName = rawTitle || this.file.name;
        this.mediaService.uploadImage(this.file, 'videos', orderIndex, mediaName).subscribe({
          next: (res) => {
            console.log('Upload response:', res);
            const success = (res as any)?.success === true;
            const mediaId = (res as any)?.media?.id;
            if (success && mediaId) {
              this.toastMessage = 'Vidéo uploadée et enregistrée';
              this.isSaving = false;
              this.goBack();
            } else {
              console.log('Upload response non-success:', res);
              const msg = (res as any)?.error || (res as any)?.message || 'Insertion BD non confirmée';
              this.toastMessage = msg;
              this.isSaving = false;
            }
          },
          error: (err) => {
            console.error('Upload error', err);
            const serverMsg = (err?.error && (err.error.message || err.error.error)) || err?.message;
            this.toastMessage = serverMsg || 'Erreur lors de upload';
            this.isSaving = false;
          }
        });
      }
    } catch (e) {
      console.error('Unexpected error in onSubmit', e);
      this.toastMessage = 'Erreur inattendue';
      this.isSaving = false;
    }
  }

  goBack() {
    this.navCtrl.back();
  }
}
