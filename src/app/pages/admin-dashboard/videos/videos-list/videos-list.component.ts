import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { Router } from '@angular/router';
import { HttpEvent, HttpEventType } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar,
  IonButton, IonIcon, IonBadge,
  IonSpinner, IonToast,
  IonRefresher, IonRefresherContent,
  IonChip,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, playOutline, trashOutline, videocamOutline, search, create } from 'ionicons/icons';
import { AdminVideosService } from '../../services/admin-videos.service';
import { MediaResponse, Media } from '../../models/media.model';
import { PermissionService } from '../../../../core/services/permission.service';

// Interface pour les vidéos
interface Video {
  id: number;
  title: string;
  uploadDate: string;
  thumbnailUrl?: string;
  status: 'published' | 'draft' | 'processing';
  videoUrl?: string;
}

@Component({
  selector: 'app-videos-list',
  templateUrl: './videos-list.component.html',
  styleUrls: ['./videos-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    NgIf,
    NgFor,
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonSpinner,
    IonToast,
    IonRefresher,
    IonRefresherContent,
    IonChip,
  ]
})
export class VideosListComponent implements OnInit {
  // Données statiques pour les vidéos
  videos: Video[] = [
    ];

  // Données filtrées
  filteredVideos: Video[] = [];

  // État du composant
  selectedVideo: Video | null = null;
  isLoading = false;
  toastMessage = '';

  // Modals (Bootstrap-like)

  isUploadOpen = false;


  // Upload form state
  uploadTitle = '';
  uploadDescription = '';
  uploadFile: File | null = null;
  uploadProgress = 0;
  uploadInProgress = false;

  // Pagination
  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 1;

  canManageMedia = false;

  constructor(
    private router: Router,
    private videosApi: AdminVideosService,
    private permissionService: PermissionService
  ) {
    addIcons({search,playOutline,create,trashOutline,videocamOutline,add});
  }

  ngOnInit() {
    this.canManageMedia = this.permissionService.can('media.upload');
    // Initial load
    this.loadVideos();
  }

  // Load videos from API (fallback to static if API fails)
  loadVideos() {
    this.isLoading = true;
    this.videosApi.getVideosList().subscribe({
      next: (res: MediaResponse) => {
        // Backend renvoie { success, medias: Media[] }
        const medias: Media[] = res?.medias ?? [];
        // Adapter au modèle d'affichage local
        this.videos = medias.map((m: Media, idx: number) => ({
          id: m.id ?? idx,
          title: (m.name && m.name.trim()) || this.deriveTitleFromUrl(m.url),
          uploadDate: m.createdAt ?? new Date().toISOString(),
          status: 'published',
          videoUrl: m.url
        }));
        this.filteredVideos = [...this.videos];
        this.calculatePagination();
        this.isLoading = false;
      },
      error: _ => {
        // Fallback to existing static list
        this.filteredVideos = [...this.videos];
        this.calculatePagination();
        this.isLoading = false;
      }
    });
  }

  private deriveTitleFromUrl(url: string | undefined): string {
    if (!url) return 'Sans titre';
    try {
      const path = url.split('?')[0];
      const file = path.split('/').pop() || 'media';
      return decodeURIComponent(file);
    } catch {
      return 'Sans titre';
    }
  }

  // Upload modal controls
  openUploadModal() {
    this.isUploadOpen = true;
  }

  closeUpload() {
    if (this.uploadInProgress) return;

    this.isUploadOpen = false;
    this.uploadTitle = '';
    this.uploadDescription = '';
    this.uploadFile = null;
    this.uploadProgress = 0;
  }
  onUploadFileChange(event: any) {
    const file = event?.target?.files?.[0];
    this.uploadFile = file || null;
  }
  submitUpload() {
    if (!this.uploadFile || !this.uploadTitle || this.uploadInProgress) return;
    this.uploadInProgress = true;
    this.uploadProgress = 0;
    this.videosApi.uploadVideo(this.uploadFile, {
      title: this.uploadTitle,
      description: this.uploadDescription,
      category: 'marketing',
      tags: []
    }).subscribe({
      next: (event: HttpEvent<any>) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress = Math.round(100 * (event.loaded / event.total));
        } else if (event.type === HttpEventType.Response) {
          this.toastMessage = 'Vidéo uploadée avec succès';
          this.uploadInProgress = false;
          this.closeUpload();
          this.loadVideos();
        }
      },
      error: _ => {
        this.uploadInProgress = false;
        this.toastMessage = "Échec de l'upload de la vidéo";
      }
    });
  }

  // Calculer la pagination
  calculatePagination() {
    this.totalPages = Math.ceil(this.filteredVideos.length / this.itemsPerPage);
  }

        previewVideo(video: Video) {
          this.selectedVideo = video;
          try{
            this.router.navigate(['/admin/videos/preview', video.id]);
          } catch (error) {
            console.error('Erreur lors de la navigation vers la vidéo:', error);
          }


        }

        closePreview() {

          this.selectedVideo = null;
        }

        confirmDeleteVideo(video: Video | null) {
          if (!video) return;
          if (confirm(`Êtes-vous sûr de vouloir supprimer la vidéo "${video.title}" ?`)) {
            this.deleteVideo(video);
            this.closePreview();
          }
        }
  // Obtenir les vidéos pour la page actuelle
  get pagedVideos(): Video[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredVideos.slice(startIndex, startIndex + this.itemsPerPage);
  }

  // Créer une nouvelle vidéo (ouvre la modal d'upload)
  createNewVideo() {
   if (!this.canManageMedia) {
     return;
   }
   this.router.navigate(['admin/videos/upload']);
  }


  // Supprimer une vidéo
  deleteVideo(video: Video) {
    if (!this.canManageMedia) {
      return;
    }
    if (!video) return;
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la vidéo "${video.title}" ?`)) return;

    this.videosApi.deleteVideo(video.id).subscribe({
      next: () => {
        this.videos = this.videos.filter(v => v.id !== video.id);
        this.filteredVideos = [...this.videos];
        this.calculatePagination();
        this.toastMessage = 'Vidéo supprimée avec succès';
      },
      error: _ => {
        this.toastMessage = "Échec de la suppression de la vidéo";
      }
    });
  }

  // Navigation pagination
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // Obtenir les pages pour la pagination
  getPages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Modifier une vidéo
  editVideo(video: Video) {
    if (!this.canManageMedia) {
      return;
    }
    this.router.navigate(['/admin/videos/edit', video.id]);
  }

  // Recherche
  search(searchTerm: string) {
    if (!searchTerm.trim()) {
      this.filteredVideos = [...this.videos];
    } else {
      this.filteredVideos = this.videos.filter(video =>
        video.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    this.currentPage = 1;
    this.calculatePagination();
  }

  // Event handler pour la recherche
  onSearchChange(event: any) {
    const searchTerm = event.target.value;
    this.search(searchTerm);
  }

  // Tri
  onSort(field: string) {
    // Implémentation du tri si nécessaire
    console.log('Sort by:', field);
  }

  // Refresh
  refresh(event: any) {
    // Simule un rechargement
    setTimeout(() => {
      event.target.complete();
      this.toastMessage = 'Liste des vidéos actualisée';
    }, 10);
  }

  // Obtenir la couleur du statut
  getStatusColor(status: string): string {
    switch (status) {
      case 'published': return 'success';
      case 'draft': return 'warning';
      case 'processing': return 'primary';
      default: return 'medium';
    }
  }

  // Obtenir le label du statut
  getStatusLabel(status: string): string {
    switch (status) {
      case 'published': return 'Publié';
      case 'draft': return 'Brouillon';
      case 'processing': return 'En cours';
      default: return 'Inconnu';
    }
  }

  // Formater la date
  formatDate(dateString?: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('fr-FR');
  }

  // TrackBy function pour optimiser le rendu
  trackByVideoId(index: number, video: Video): number {
    return video.id;
  }
}
