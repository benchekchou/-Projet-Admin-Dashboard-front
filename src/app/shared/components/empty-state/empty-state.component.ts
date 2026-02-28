import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class EmptyStateComponent {
  @Input() icon: string = 'document-outline';
  @Input() title: string = 'Aucune donnée';
  @Input() message: string = 'Il n\'y a rien à afficher pour le moment.';
  @Input() actionText: string = '';
  @Input() actionIcon: string = '';
  @Input() showAction: boolean = false;

  @Output() actionClick = new EventEmitter<void>();

  onActionClick(): void {
    this.actionClick.emit();
  }
}
