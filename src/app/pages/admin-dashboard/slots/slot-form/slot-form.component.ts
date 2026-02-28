import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonToggle,
  IonButton,
  IonToast,
  IonBackButton,
  IonButtons,
  IonSpinner
} from '@ionic/angular/standalone';
import { SlotsService } from '../../services/admin-slot.service';
import { Slot } from '../../models/slot.model';
import { MediaService } from '../../services/admin-media.service';

type SlotFormData = Partial<Slot> & { type?: string };
type SlotFormValue = {
  level: number | null;
  name: string;
  image_url: string;
  is_active: boolean;
  is_sellable: boolean;
  base_price_usd: number | null;
  type: string;
};

@Component({
  selector: 'app-slot-form',
  templateUrl: './slot-form.component.html',
  styleUrls: ['./slot-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonToggle,
    IonButton,
    IonToast,
    IonBackButton,
    IonButtons,
    IonSpinner
  ]
})
export class SlotFormComponent implements OnInit {
  slotForm!: FormGroup;
  isSaving = false;
  toastMessage = '';
  isEditMode = false;
  isLoading = false;
  isUploadingImage = false;
  fileError = '';
  private selectedFile: File | null = null;
  private slotId?: number;
  private initialFormValues!: SlotFormValue;
  private static readonly MAX_IMAGE_SIZE_MB = 5;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private slotsService: SlotsService,
    private mediaService: MediaService
  ) {}

  ngOnInit() {
    this.buildForm();

    const slotIdParam = this.route.snapshot.paramMap.get('id');
    if (slotIdParam) {
      this.isEditMode = true;
      this.slotId = Number(slotIdParam);
      const slotState = this.extractSlotFromState();
      if (slotState) {
        this.patchSlotForm(slotState);
      } else {
        this.loadSlotFromApi(this.slotId);
      }
    } else {
      this.setInitialFormValues(this.slotForm.getRawValue() as SlotFormValue);
    }
  }

  get f() {
    return this.slotForm.controls;
  }

  get formTitle(): string {
    return this.isEditMode ? 'Modifier un Slot' : 'Creer un Slot';
  }

  get submitLabel(): string {
    return this.isEditMode ? 'Mettre a jour' : 'Enregistrer';
  }

  get imagePreview(): string | null {
    const value = this.slotForm.get('image_url')?.value;
    return value ? String(value) : null;
  }

  get selectedFileName(): string | null {
    return this.selectedFile?.name ?? null;
  }

  onSubmit() {
    if (this.slotForm.invalid) {
      this.toastMessage = 'Veuillez verifier le formulaire';
      return;
    }
    this.isSaving = true;
    const payload = this.slotForm.value;
    const message = this.isEditMode
      ? 'Formulaire pret. Implementer la mise a jour API.'
      : 'Formulaire pret. Implementer la creation API.';
    console.log('Payload slot:', { ...payload, id: this.slotId });
    this.toastMessage = message;
    this.isSaving = false;
  }

  onReset() {
    this.slotForm.reset({ ...this.initialFormValues });
    this.selectedFile = null;
    this.fileError = '';
  }

  private buildForm() {
    this.slotForm = this.fb.group({
      level: [null, [Validators.required, Validators.min(0)]],
      name: ['', [Validators.required, Validators.minLength(3)]],
      image_url: ['', [Validators.required]],
      is_active: [true],
      is_sellable: [false],
      base_price_usd: [null, [Validators.required, Validators.min(0)]],
      type: ['', [Validators.required]]
    });
    this.setInitialFormValues(this.slotForm.getRawValue() as SlotFormValue);
  }

  private extractSlotFromState(): SlotFormData | undefined {
    const navigationState = this.router.getCurrentNavigation()?.extras.state as { slot?: SlotFormData } | undefined;
    const historyState = (history.state ?? {}) as { slot?: SlotFormData };
    return navigationState?.slot ?? historyState?.slot;
  }

  private loadSlotFromApi(id: number) {
    this.isLoading = true;
    this.slotForm.disable();
    this.slotsService.getList().subscribe({
      next: (response) => {
        if (response.success) {
          const slot = response.data.find((item) => item.id === id);
          if (slot) {
            this.patchSlotForm(slot);
          } else {
            this.toastMessage = 'Slot introuvable';
            this.isEditMode = false;
            this.slotId = undefined;
          }
        } else {
          this.toastMessage = response.message ?? 'Erreur lors du chargement du slot';
          this.isEditMode = false;
          this.slotId = undefined;
        }
      },
      error: () => {
        this.toastMessage = 'Erreur lors du chargement du slot';
        this.isEditMode = false;
        this.slotId = undefined;
        this.isLoading = false;
        this.slotForm.enable();
      },
      complete: () => {
        this.isLoading = false;
        this.slotForm.enable();
      }
    });
  }

  private patchSlotForm(slot: SlotFormData) {
    const formattedPrice = slot.base_price_usd ? parseFloat(slot.base_price_usd) : null;
    this.slotForm.patchValue({
      level: slot.level ?? null,
      name: slot.name ?? '',
      image_url: slot.image_url ?? '',
      is_active: slot.is_active ?? true,
      is_sellable: slot.is_sellable ?? false,
      base_price_usd: Number.isNaN(formattedPrice ?? NaN) ? null : formattedPrice,
      type: slot.type ?? ''
    });
    this.setInitialFormValues(this.slotForm.getRawValue() as SlotFormValue);
  }

  private setInitialFormValues(values: SlotFormValue) {
    this.initialFormValues = { ...values };
  }

  onPickImage(fileInput: HTMLInputElement) {
    if (this.isUploadingImage || this.isSaving || this.isLoading) {
      return;
    }
    fileInput.click();
  }

  onFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files && target.files.length > 0 ? target.files[0] : null;
    this.fileError = '';
    if (!file) {
      this.selectedFile = null;
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.fileError = 'Veuillez selectionner une image valide.';
      this.selectedFile = null;
      return;
    }

    const maxBytes = SlotFormComponent.MAX_IMAGE_SIZE_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      this.fileError = `Image trop volumineuse (>${SlotFormComponent.MAX_IMAGE_SIZE_MB} Mo).`;
      this.selectedFile = null;
      return;
    }

    this.selectedFile = file;
    target.value = '';
    this.uploadSelectedImage();
  }

  uploadSelectedImage() {
    if (!this.selectedFile) {
      return;
    }

    this.isUploadingImage = true;
    const level = this.slotForm.get('level')?.value ?? 0;

    const rawName = (this.slotForm.get('name')?.value ?? '').toString().trim();
    const mediaName = rawName || this.selectedFile.name;
    this.mediaService.uploadImage(this.selectedFile, 'slots', Number(level) || 0, mediaName).subscribe({
      next: (response) => {
        if (response?.success && response?.media?.url) {
          this.slotForm.patchValue({ image_url: response.media.url });
          this.toastMessage = 'Image uploadee avec succes';
          this.selectedFile = null;
        } else {
          const message = response?.error || 'Erreur lors du televersement de l\'image';
          this.toastMessage = message;
        }
        this.isUploadingImage = false;
      },
      error: (error) => {
        console.error('Erreur upload image slot:', error);
        const message = error?.error?.message || 'Erreur lors du televersement de l\'image';
        this.toastMessage = message;
        this.isUploadingImage = false;
      }
    });
  }

  clearImage() {
    if (this.isUploadingImage) {
      return;
    }
    this.slotForm.patchValue({ image_url: '' });
    this.selectedFile = null;
    this.fileError = '';
  }
}
