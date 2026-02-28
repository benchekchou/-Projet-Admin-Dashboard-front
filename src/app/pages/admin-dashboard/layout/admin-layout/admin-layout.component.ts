import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import {
  IonApp,
  IonSplitPane,
  IonMenu,
  IonContent,
  IonChip,
  IonList,
  IonListHeader,
  IonMenuToggle,
  IonItem,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonMenuButton
} from '@ionic/angular/standalone';
import {
  cubeOutline,
  peopleOutline,
  giftOutline,
  barChartOutline,
  videocamOutline,
  settingsOutline,
  logOutOutline,
  menuOutline,
  imageOutline,
  gridOutline,
  personCircleOutline
} from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { StorageService } from '../../../login/services/api/storage.service';
import { PermissionService, PermissionKey, RoleName } from '../../../../core/services/permission.service';

type PropsAdminLayoutComponent = { title: string; url: string; icon: string; componentTitle: string; permission?: PermissionKey };

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonContent,
    IonChip,
    IonList,
    IonListHeader,
    IonMenuToggle,
    IonItem,
    IonIcon,
    IonLabel,
    IonRouterOutlet,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonMenuButton,
    IonContent
  ]
})

export class AdminLayoutComponent implements OnInit {
  // Propriété pour stocker le componentTitle sélectionné
  public selectedComponentTitle: string = 'Statistiques';

  // Propriété pour suivre l'élément de navigation actif
  public activeMenuItem: string = 'Statistiques';

  public currentRoleLabel = '';

  public appPages: Array<PropsAdminLayoutComponent> = [
    {title: 'Packs', url: '/admin/packs', icon: 'cube-outline', componentTitle: 'Gestion des Packs', permission: 'packs.manage'},
    {title: 'Utilisateurs', url: '/admin/users', icon: 'people-outline', componentTitle: 'Gestion des Utilisateurs', permission: 'users.view'},
    {title: 'Recompenses', url: '/admin/rewards', icon: 'gift-outline', componentTitle: 'Gestion des Recompenses', permission: 'rewards.manage'},
    {title: 'Statistiques', url: '/admin/stats', icon: 'bar-chart-outline', componentTitle: 'Statistiques', permission: 'stats.access'},
    {title: 'Videos', url: '/admin/videos', icon: 'videocam-outline', componentTitle: 'Gestion des Videos', permission: 'media.upload'},
    {title: 'Carousel', url: '/admin/carousel', icon: 'image-outline', componentTitle: 'Gestion du Carousel', permission: 'media.upload'},
    {title: 'Slots', url: '/admin/slots', icon: 'grid-outline', componentTitle: 'Gestion des Slots', permission: 'packs.manage'},
  ];

  public labels = ['Administration', 'Dashboard'];

  constructor(private router: Router, private storage: StorageService, private permissionService: PermissionService) {
    addIcons({
      cubeOutline,
      peopleOutline,
      giftOutline,
      barChartOutline,
      videocamOutline,
      settingsOutline,
      logOutOutline,
      menuOutline,
      imageOutline,
      gridOutline,
      personCircleOutline
    });
  }


  private formatRole(role: RoleName | null): string {
    if (!role) {
      return 'Inconnu';
    }
    const map: Record<RoleName, string> = {
      SUPERADMIN: 'Super Admin',
      ADMIN: 'Admin',
      MANAGER: 'Manager',
      VIEWER: 'Viewer',
    };
    return map[role] ?? role;
  }

  get visiblePages(): Array<PropsAdminLayoutComponent> {
    return this.appPages.filter(page => {
      if (!page.permission) {
        return true;
      }
      return this.permissionService.can(page.permission);
    });
  }

  ngOnInit() {
    // Initialiser l'état actif par défaut
    this.activeMenuItem = 'Statistiques';
    const defaultPage = this.visiblePages.find(page => page.url === '/admin/stats') ?? this.visiblePages[0];
    if (defaultPage) {
      this.selectedComponentTitle = defaultPage.componentTitle;
      this.activeMenuItem = defaultPage.componentTitle;
    } else {
      this.selectedComponentTitle = 'Administration';
      this.activeMenuItem = 'Administration';
    }
    this.currentRoleLabel = this.formatRole(this.permissionService.currentRole);
    // Synchroniser le titre avec l'URL active (clic routeur, navigation programmée, rechargement)
    this.updateTitleFromUrl(this.router.url);
    this.router.events.subscribe((evt) => {
      if (evt instanceof NavigationEnd) {
        this.updateTitleFromUrl(evt.urlAfterRedirects || evt.url);
      }
    });
  }

  navigateToHome() {
    this.router.navigate(['/marketplace-connect']);
  }

  goToHome() {
    const target = this.visiblePages.find(page => page.url === '/admin/stats') ?? this.visiblePages[0];
    if (target) {
      this.router.navigate([target.url]);
    }
  }


  onMenuItemClick(componentTitle: string, url: string) {
    // Si l'utilisateur clique sur "Utilisateurs", rediriger vers les packs
    if (componentTitle === 'Gestion des Utilisateurs') {
      this.router.navigate(['/admin/users']);
      this.selectedComponentTitle = 'Gestion des Utilisateurs';
      this.activeMenuItem = 'Gestion des Utilisateurs'; // Marquer Packs comme actif
    } else {
      // Assigner le componentTitle à la propriété du composant
      this.selectedComponentTitle = componentTitle;
      this.activeMenuItem = componentTitle;
    }

    // Vous pouvez maintenant utiliser this.selectedComponentTitle partout dans le composant
    console.log('Composant sélectionné:', this.selectedComponentTitle);
    console.log('Menu actif:', this.activeMenuItem);
  }

  private updateTitleFromUrl(currentUrl: string) {
    // Trouver la page dont l'URL correspond au début de l'URL actuelle
    const match = this.visiblePages.find(p => currentUrl.startsWith(p.url));
    if (match) {
      this.selectedComponentTitle = match.componentTitle;
      this.activeMenuItem = match.componentTitle;
      return;
    }
    // Fallback pour sous-routes spécifiques
    if (currentUrl.startsWith('/admin/users')) {
      this.selectedComponentTitle = 'Gestion des Utilisateurs';
      this.activeMenuItem = 'Gestion des Utilisateurs';
      return;
    }
    if (currentUrl.startsWith('/admin/stats')) {
      this.selectedComponentTitle = 'Statistiques';
      this.activeMenuItem = 'Statistiques';
    }
  }

  // Méthode pour vérifier si un élément de menu est actif
  isMenuItemActive(componentTitle: string): boolean {
    return this.activeMenuItem === componentTitle;
  }

  logout() {
    try {
      // 🔹 Supprimer tous les tokens du navigateur
      localStorage.clear();
      sessionStorage.clear();

      // 🔹 Invalider la session Angular
      this.storage?.removeToken?.(); // si tu utilises un service de stockage custom
    } catch (error) {
      console.error('Erreur lors de la suppression des données de session :', error);
    }

    // 🔹 Optionnel : notifier le backend pour invalider le token s’il y a un refresh token
    // this.http.post(`${this.API_URL}/logout`, {}).subscribe();

    // 🔹 Rediriger proprement sans historique
    this.router.navigateByUrl('/login/auth', {replaceUrl: true}).then(() => {
      // 🔹 Forcer un reload complet pour vider toute mémoire en RAM
      window.location.reload();
    });
  }
}
