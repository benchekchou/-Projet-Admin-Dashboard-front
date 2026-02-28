import { Component, Input } from '@angular/core';
import { ModalController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class ConfirmDialogComponent {
  @Input() title: string = 'Confirmation';
  @Input() message: string = 'Êtes-vous sûr de vouloir continuer ?';
  @Input() confirmText: string = 'Confirmer';
  @Input() cancelText: string = 'Annuler';
  @Input() confirmColor: string = 'primary';
  @Input() cancelColor: string = 'medium';
  @Input() icon: string = 'help-circle-outline';

  constructor(private modalController: ModalController) {}

  async onConfirm(): Promise<void> {
    await this.modalController.dismiss(true);
  }

  async onCancel(): Promise<void> {
    await this.modalController.dismiss(false);
  }
}
