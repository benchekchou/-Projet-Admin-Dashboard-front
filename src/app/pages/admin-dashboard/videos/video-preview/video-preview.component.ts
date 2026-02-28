import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavController, AlertController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AdminVideosService } from '../../services/admin-videos.service';
import { IonToolbar, IonButton, IonCard, IonCardContent, IonHeader, IonTitle, IonContent, IonSpinner, IonToast } from "@ionic/angular/standalone";
import { Media } from '../../models/media.model';

@Component({
  selector: 'app-video-preview',
  templateUrl: './video-preview.component.html',
  styleUrls: ['./video-preview.component.scss'],
  imports: [IonButton, IonToolbar, IonCard, IonCardContent, IonHeader, IonTitle, IonContent, IonSpinner, IonToast,
    CommonModule,
  ]
})
export class VideoPreviewComponent implements OnInit {
  video: Media | null = null;
  safeUrl: SafeResourceUrl | null = null;
  mimeType: string = 'video/mp4';
  isLoading = true;
  isDeleting = false;
  toastMessage = '';

  constructor(
    private navCtrl: NavController,
    private videosService: AdminVideosService,
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer,
    private router: Router,
    private http: HttpClient,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.loadVideo();
  }

  private async loadVideo() {
    const videoId = this.route.snapshot.paramMap.get('id');
    if (!videoId) {
      this.toastMessage = 'ID de vidéo manquant';
      this.isLoading = false;
      return;
    }
    try {
      const resp: any = await firstValueFrom(this.videosService.getVideoById(+videoId));
      const media: Media | null = resp?.url ? resp : (resp?.data || resp?.media || null);
      if (!media || !media.url) {
        this.toastMessage = 'URL de la vidéo introuvable';
        this.video = null;
        return;
      }
      this.video = media;
      this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(media.url);
      this.mimeType = this.guessMimeFromUrl(media.url, media.type);
      this.fetchBlobIfProtected(media.url);
    } catch (error) {
      console.error('Erreur lors du chargement de la vidéo:', error);
      this.toastMessage = 'Erreur lors du chargement de la vidéo';
    } finally {
      this.isLoading = false;
    }
  }

  private fetchBlobIfProtected(url: string | undefined) {
    try {
      if (!url) return;
      const token = localStorage.getItem('token') || '';
      // Only attempt if looks like same-origin API path
      const isApi = url.includes('/api/') || url.startsWith('http');
      if (!isApi) return;
      this.http.get(url, { responseType: 'blob', headers: { Authorization: `Bearer ${token}` } }).subscribe({
        next: (blob) => {
          const objectUrl = URL.createObjectURL(blob);
          this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
        },
        error: () => {
          // Ignore; fallback to direct URL remains
        }
      });
    } catch {
      // noop
    }
  }

  private guessMimeFromUrl(url?: string, mediaType?: string): string {
    if (mediaType && mediaType.includes('video')) {
      return 'video/mp4';
    }
    if (!url) return 'video/mp4';
    const lower = url.toLowerCase();
    if (lower.endsWith('.webm')) return 'video/webm';
    if (lower.endsWith('.ogg') || lower.endsWith('.ogv')) return 'video/ogg';
    if (lower.endsWith('.m3u8')) return 'application/x-mpegURL';
    if (lower.endsWith('.mpd')) return 'application/dash+xml';
    return 'video/mp4';
  }

  goBack() {
    this.navCtrl.back();
  }

  async deleteVideo(id: number | undefined) {
    if (!id) return;

    const alert = await this.alertController.create({
      header: 'Confirmer la suppression',
      message: 'Voulez-vous vraiment supprimer cette vidéo ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            this.isDeleting = true;
            this.videosService.deleteVideo(id).subscribe({
              next: () => {
                this.toastMessage = 'Vidéo supprimée avec succès';
                setTimeout(() => {
                  this.isDeleting = false;
                  this.navCtrl.back();
                  this.router.navigate(['/admin/videos']);
                }, 1200);
              },
              error: () => {
                this.toastMessage = 'Erreur lors de la suppression';
                this.isDeleting = false;
              }
            });
          }
        }
      ]
    });

    await alert.present();
  }
}
