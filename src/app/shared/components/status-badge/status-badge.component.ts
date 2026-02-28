import { Component, Input, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

export type BadgeColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'light' | 'medium' | 'dark';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.component.html',
  styleUrls: ['./status-badge.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class StatusBadgeComponent {
  @Input() status: boolean | string | number = false;
  @Input() activeText: string = 'Actif';
  @Input() inactiveText: string = 'Inactif';
  @Input() activeColor: BadgeColor = 'success';
  @Input() inactiveColor: BadgeColor = 'danger';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';

  get displayText(): string {
    if (typeof this.status === 'boolean') {
      return this.status ? this.activeText : this.inactiveText;
    }

    if (typeof this.status === 'number') {
      return this.status === 1 ? this.activeText : this.inactiveText;
    }

    return String(this.status);
  }

  get badgeColor(): BadgeColor {
    if (typeof this.status === 'boolean') {
      return this.status ? this.activeColor : this.inactiveColor;
    }

    if (typeof this.status === 'number') {
      return this.status === 1 ? this.activeColor : this.inactiveColor;
    }

    // Pour les strings, on peut définir des règles
    const lowerStatus = String(this.status).toLowerCase();
    if (['active', 'actif', 'enabled', 'success', 'valid'].includes(lowerStatus)) {
      return this.activeColor;
    }

    return this.inactiveColor;
  }
}
