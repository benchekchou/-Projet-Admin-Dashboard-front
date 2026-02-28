import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner,
  IonButtons,
  IonBackButton,
} from '@ionic/angular/standalone';
import { AdminUsersService } from '../../services/admin-users.service';
import { UserDetail, UserDetailResponse } from '../../models/userDetails.model';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner,
    IonButtons,
    IonBackButton,
  ],
})
export class UserDetailsComponent implements OnInit {
  id!: string;
  loading = true;
  error: string | null = null;

  user: UserDetail | null = null;

  // eslint-disable-next-line @angular-eslint/prefer-inject
  constructor(private route: ActivatedRoute, private adminUsersService: AdminUsersService) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.error = 'Identifiant utilisateur invalide';
      this.loading = false;
      return;
    }

    this.id = idParam;
    this.loadUser();
  }

  private loadUser(): void {
    this.loading = true;
    this.error = null;

    this.adminUsersService.getUserDetails(this.id).subscribe({
      next: (res: UserDetailResponse) => {
        this.user = res.allDetailUser;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des details utilisateur :', err);
        this.error = 'Impossible de charger les details utilisateur';
        this.loading = false;
      },
    });
  }

  formatBoolean(value: boolean | null | undefined, truthy = 'Oui', falsy = 'Non'): string {
    if (value === null || value === undefined) {
      return '-';
    }
    return value ? truthy : falsy;
  }

  formatDate(value: string | null | undefined): string {
    return value ? new Date(value).toLocaleString() : '-';
  }

  trackByIndex(index: number): number {
    return index;
  }
}
