import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Subject, firstValueFrom } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import type { RefresherCustomEvent } from '@ionic/angular';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonChip,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  arrowBack,
  arrowDownOutline,
  arrowUpOutline,
  cubeOutline,
  createOutline,
  refreshOutline,
  reloadOutline,
  removeOutline,
  search,
  trashOutline,
} from 'ionicons/icons';
import { PermissionService } from '../../../core/services/permission.service';
import { AdminPacksService } from '../services/admin-packs.service';
import { PackStateService } from '../services/pack-state.service';
import { Pack, PackContent, PackContentRequest } from '../models/pack.model';
import { SlotsService } from '../services/admin-slot.service';
import { Slot } from '../models/slot.model';

type PackContentSortField =
  | 'item_type'
  | 'item_ref'
  | 'quantity'
  | 'created_at'
  | 'updated_at';

@Component({
  selector: 'app-pack-contents',
  standalone: true,
  templateUrl: './pack-contents.component.html',
  styleUrls: ['./pack-contents.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonIcon,
    IonBadge,
    IonChip,
    IonSpinner,
    IonToast,
    IonButtons,
    IonBackButton,
    IonCheckbox,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
  ],
})
export class PackContentsComponent implements OnInit, OnDestroy {
  pack: Pack | null = null;
  packContents: PackContent[] = [];
  filteredContents: PackContent[] = [];
  pagedContents: PackContent[] = [];

  isLoading = false;
  error: string | null = null;
  isSaving = false;

  filterType: 'all' | 'slot' | 'nft' | 'boost' = 'all';

  currentPage = 1;
  pageSize = 6;
  totalPages = 1;

  sortField: PackContentSortField | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';

  formMode: 'create' | 'edit' = 'create';
  editingContent: PackContent | null = null;
  contentForm: FormGroup;
  readonly itemTypeOptions: Array<{ value: PackContent['item_type']; label: string }> =
    [
      { value: 'slot', label: 'Slot' },
      { value: 'nft', label: 'NFT' },
      { value: 'boost', label: 'Bonus / Boost' },
    ];

  toastMessage = '';
  showConfirmAlert = false;
  confirmMessage = '';
  confirmHandler: (() => void) | null = null;

  readonly searchControl = new FormControl('', { nonNullable: true });

  private readonly destroy$ = new Subject<void>();

  slots: Slot[] = [];
  canManagePackContents = false;

  constructor(
    private readonly router: Router,
    private readonly fb: FormBuilder,
    private readonly adminPacksService: AdminPacksService,
    private readonly packStateService: PackStateService,
    private readonly slotsService: SlotsService,
    private readonly permissionService: PermissionService
  ) {
    addIcons({
      alertCircleOutline,
      arrowBack,
      arrowDownOutline,
      arrowUpOutline,
      cubeOutline,
      createOutline,
      refreshOutline,
      reloadOutline,
      removeOutline,
      search,
      trashOutline,
    });

    this.contentForm = this.fb.group({
      item_type: ['slot', Validators.required],
      item_ref: [null, [Validators.required, Validators.min(1)]],
      quantity: [1, [Validators.required, Validators.min(1), Validators.max(2)]],
    });
    this.setupItemTypeWatcher();
  }

  ngOnInit(): void {
    this.updatePermissions();
    this.observeSearchTerm();
    this.observePackChanges();
    void this.loadSlots();
    this.initializePackFromNavigation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async refreshPackData(): Promise<void> {
    if (!this.pack?.id) {
      return;
    }

    this.isLoading = true;
    this.error = null;

    try {
      const updatedPack = await firstValueFrom(
        this.adminPacksService.getPackDetails(this.pack.id)
      );

      if (updatedPack) {
        this.applyPack(updatedPack);
        this.packStateService.updatePack(updatedPack);
      }
    } catch (err) {
      console.error('Unable to refresh pack', err);
      this.error = 'Impossible de rafraichir les contenus du pack';
      this.showToast('Erreur pendant le rafraichissement');
    } finally {
      this.isLoading = false;
    }
  }

  refresh(event: RefresherCustomEvent): void {
    void this.refreshPackData()
      .catch(() => undefined)
      .finally(() => {
        event.target.complete();
      });
  }

  async retryLoad(): Promise<void> {
    this.error = null;
    await this.refreshPackData();
  }

  toggleAddForm(): void {
    if (!this.canManagePackContents) {
      return;
    }
    this.formMode = 'create';
    this.editingContent = null;
    this.resetForm();
  }

  editContent(content: PackContent): void {
    if (!this.canManagePackContents) {
      return;
    }
    this.editingContent = content;
    this.formMode = 'edit';
    this.contentForm.patchValue(
      {
        item_type: content.item_type,
        item_ref: content.item_ref,
        quantity: content.quantity,
      },
      { emitEvent: false },
    );
  }

  async saveContent(): Promise<void> {
    if (!this.pack || this.contentForm.invalid || !this.canManagePackContents) {
      return;
    }

    this.isSaving = true;
    const formValue = this.contentForm.value;

    try {
      if (this.formMode === 'create') {
        const payload = this.buildPackContentPayload(formValue);

        if (!payload || (Array.isArray(payload) && payload.length === 0)) {
          this.showToast('Aucun contenu valide a ajouter');
          return;
        }

        const createdContent = await firstValueFrom(
          this.adminPacksService.createPackContents(payload)
        );

        const createdList = Array.isArray(createdContent)
          ? createdContent
          : [createdContent];

        this.packContents = [...this.packContents, ...createdList];
        this.filterContents();
        this.showToast('Contenu ajoute avec succes');
        this.resetForm();
      } else if (this.editingContent) {
        this.packContents = this.packContents.map((existing) =>
          existing.id === this.editingContent?.id
            ? {
                ...existing,
                item_type: formValue.item_type,
                item_ref: formValue.item_ref,
                quantity: formValue.quantity,
                updated_at: new Date().toISOString(),
              }
            : existing
        );

        this.filterContents();
        this.showToast('Contenu modifie avec succes');
        this.toggleAddForm();
      }
    } catch (err) {
      console.error('Unable to save pack content', err);
      this.showToast('Erreur lors de la sauvegarde');
    } finally {
      this.isSaving = false;
    }
  }

  confirmDelete(content: PackContent): void {
    if (!this.canManagePackContents) {
      return;
    }
    this.openConfirm(
      `Voulez-vous vraiment supprimer ce contenu (${content.item_type} #${content.item_ref}) ?`,
      () => {
        void this.deleteContent(content);
      }
    );
  }

  async deleteContent(content: PackContent): Promise<void> {
    if (!this.canManagePackContents) {
      return;
    }
    const previousContents = [...this.packContents];
    this.packContents = this.packContents.filter((c) => c.id !== content.id);
    this.filterContents();

    try {
      await firstValueFrom(this.adminPacksService.deletePackContents(content.id));
      this.showToast('Contenu supprime avec succes');
    } catch (err) {
      console.error('Unable to delete pack content', err);
      this.packContents = previousContents;
      this.filterContents();
      this.showToast('Erreur: suppression impossible');
    }
  }

  openConfirm(message: string, handler: () => void): void {
    this.confirmMessage = message;
    this.confirmHandler = handler;
    this.showConfirmAlert = true;
  }

  onConfirmAlertCancel(): void {
    this.showConfirmAlert = false;
    this.confirmHandler = null;
  }

  onConfirmAlertConfirm(): void {
    if (this.confirmHandler) {
      this.confirmHandler();
    }
    this.showConfirmAlert = false;
    this.confirmHandler = null;
  }

  showToast(message: string): void {
    this.toastMessage = message;
  }

  onToastDismiss(): void {
    this.toastMessage = '';
  }

  goBack(): void {
    this.router.navigate(['/admin/packs']);
  }

  trackByContentId(_: number, content: PackContent): number {
    return content.id;
  }

  private observeSearchTerm(): void {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.currentPage = 1;
        this.filterContents();
      });
  }

  private observePackChanges(): void {
    this.packStateService.pack$
      .pipe(takeUntil(this.destroy$))
      .subscribe((pack) => {
        if (pack) {
          this.applyPack(pack);
        }
      });
  }

  private initializePackFromNavigation(): void {
    const navigation = this.router.getCurrentNavigation();
    const packFromNavigation = navigation?.extras.state?.['pack'] as Pack | undefined;

    if (packFromNavigation) {
      this.applyPack(packFromNavigation);
      this.packStateService.updatePack(packFromNavigation);
      return;
    }

    const existingPack = this.packStateService.getCurrentPack();

    if (existingPack) {
      this.applyPack(existingPack);
    } else {
      this.error = 'Aucun pack selectionne';
    }
  }

  private applyPack(pack: Pack): void {
    this.pack = { ...pack, is_active: Boolean(pack.is_active) };
    this.packContents = [...(pack.pack_contents ?? [])];
    this.filterContents();
  }

  private async loadSlots(): Promise<void> {
    try {
      const response = await firstValueFrom(this.slotsService.getList());
      this.slots = response?.data ?? [];
    } catch (err) {
      console.error('Unable to load slots', err);
      this.slots = [];
    }
  }

  setFilterType(type: 'all' | 'slot' | 'nft' | 'boost'): void {
    this.filterType = type;
    this.currentPage = 1;
    this.filterContents();
  }

  onSort(field: PackContentSortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.applySort();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'remove-outline';
    }
    return this.sortDirection === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
  }

  getItemTypeColor(itemType: string): string {
    switch (itemType) {
      case 'slot':
        return 'tertiary';
      case 'nft':
        return 'primary';
      case 'boost':
        return 'warning';
      default:
        return 'medium';
    }
  }

  getQuantityColor(quantity: number): string {
    if (quantity <= 0) {
      return 'danger';
    }
    if (quantity <= 5) {
      return 'warning';
    }
    return 'success';
  }

  formatPrice(priceUsd: string): string {
    const price = Number(priceUsd ?? 0);
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  }

  getPages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);

    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }

    if (!pages.includes(1)) {
      pages.unshift(1);
    }

    if (!pages.includes(this.totalPages)) {
      pages.push(this.totalPages);
    }

    return Array.from(new Set(pages));
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.updatePagination();
  }

  private filterContents(): void {
    const rawSearch = this.searchControl.value ?? '';
    const search =
      typeof rawSearch === 'string'
        ? rawSearch.trim().toLowerCase()
        : String(rawSearch).trim().toLowerCase();

    this.filteredContents = this.packContents.filter((content) => {
      const itemType = (content?.item_type ?? '').toString().toLowerCase();
      const itemRef = (content?.item_ref ?? '').toString();

      const matchesSearch =
        !search ||
        itemType.includes(search) ||
        itemRef.includes(search);

      const matchesType =
        this.filterType === 'all' || (content?.item_type ?? '') === this.filterType;

      return matchesSearch && matchesType;
    });

    this.applySort();
    this.updatePagination();
  }

  private applySort(): void {
    if (!this.sortField) {
      return;
    }

    const direction = this.sortDirection === 'asc' ? 1 : -1;

    this.filteredContents = [...this.filteredContents].sort((a, b) => {
      switch (this.sortField) {
        case 'item_type':
          return (
            (a.item_type ?? '').localeCompare(b.item_type ?? '') * direction
          );
        case 'item_ref':
          return ((a.item_ref ?? 0) - (b.item_ref ?? 0)) * direction;
        case 'quantity':
          return ((a.quantity ?? 0) - (b.quantity ?? 0)) * direction;
        case 'created_at':
          return (
            (new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime()) * direction
          );
        case 'updated_at':
          return (
            (new Date(a.updated_at).getTime() -
              new Date(b.updated_at).getTime()) * direction
          );
        default:
          return 0;
      }
    });
  }

  private updatePagination(): void {
    this.totalPages = Math.max(
      1,
      Math.ceil(this.filteredContents.length / this.pageSize)
    );
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedContents = this.filteredContents.slice(start, end);
  }

  private resetForm(): void {
    this.contentForm.reset({
      item_type: 'slot',
      item_ref: null,
      quantity: 1,
    });
  }

  private setupItemTypeWatcher(): void {
    this.contentForm
      .get('item_type')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.contentForm.get('item_ref')?.reset(null);
      });
  }

  getItemRefLabel(): string {
    const type = this.contentForm.get('item_type')?.value as PackContent['item_type'] | null;
    switch (type) {
      case 'nft':
        return 'NFT *';
      case 'boost':
        return 'Bonus / Boost *';
      default:
        return 'Reference *';
    }
  }

  getItemRefPlaceholder(): string | null {
    const type = this.contentForm.get('item_type')?.value as PackContent['item_type'] | null;
    switch (type) {
      case 'nft':
        return 'ID du NFT';
      case 'boost':
        return 'ID du bonus / boost';
      default:
        return null;
    }
  }

  private updatePermissions(): void {
    this.canManagePackContents = this.permissionService.can('packContents.manage');
  }

  private buildPackContentPayload(
    formValue: Record<string, unknown>,
  ): PackContentRequest | PackContentRequest[] | null {
    const packId = this.pack?.id;
    if (!packId) {
      return null;
    }

    const rawItemType = formValue['item_type'];
    const itemType =
      typeof rawItemType === 'string' && rawItemType.trim().length > 0
        ? (rawItemType as PackContent['item_type'])
        : 'slot';
    const quantity = this.normalizeQuantity(formValue['quantity']);
    const entries: PackContentRequest[] = [];

    const baseRefs = this.normalizeItemRefs(formValue['item_ref']);
    baseRefs.forEach((ref) => {
      entries.push({
        pack_id: packId,
        item_type: itemType,
        item_ref: ref,
        quantity,
      });
    });

    const preformattedItems = this.normalizeContentList(formValue['items'], packId);
    if (preformattedItems.length) {
      entries.push(...preformattedItems);
    }

    if (!entries.length) {
      return null;
    }

    return entries.length === 1 ? entries[0] : entries;
  }

  private normalizeQuantity(rawQuantity: unknown): number {
    const parsed = Number(rawQuantity ?? 1);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return 1;
    }
    return Math.max(1, Math.floor(parsed));
  }

  private normalizeItemRefs(raw: unknown): number[] {
    if (Array.isArray(raw)) {
      return Array.from(
        new Set(
          raw
            .flatMap((value) => this.normalizeItemRefs(value))
            .filter((ref) => Number.isFinite(ref) && ref > 0),
        ),
      );
    }

    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) {
        return [];
      }
      const segments = trimmed.split(/[,;|\s]+/);
      const refs = segments
        .map((segment) => this.parseItemRef(segment))
        .filter((ref): ref is number => ref !== null && ref > 0);
      if (refs.length) {
        return Array.from(new Set(refs));
      }
      const singleRef = this.parseItemRef(trimmed);
      return singleRef && singleRef > 0 ? [singleRef] : [];
    }

    const ref = this.parseItemRef(raw);
    return ref && ref > 0 ? [ref] : [];
  }

  private normalizeContentList(
    rawItems: unknown,
    packId: number,
  ): PackContentRequest[] {
    if (!Array.isArray(rawItems)) {
      return [];
    }

    return rawItems
      .map((item) => this.normalizeContentItem(item, packId))
      .filter((item): item is PackContentRequest => item !== null);
  }

  private normalizeContentItem(
    item: unknown,
    packId: number,
  ): PackContentRequest | null {
    if (!item || typeof item !== 'object') {
      return null;
    }

    const record = item as Record<string, unknown>;
    const itemType =
      (record['item_type'] as PackContent['item_type']) ??
      (record['itemType'] as PackContent['item_type']) ??
      (record['type'] as PackContent['item_type']);
    const itemRef = this.parseItemRef(
      record['item_ref'] ??
        record['itemRef'] ??
        record['ref'] ??
        record['id'],
    );
    const quantity = this.normalizeQuantity(record['quantity']);

    if (!itemType || !itemRef || itemRef <= 0) {
      return null;
    }

    return {
      pack_id: packId,
      item_type: itemType,
      item_ref: itemRef,
      quantity,
    };
  }

  private parseItemRef(value: unknown): number | null {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : null;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) {
        return null;
      }
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) ? parsed : null;
    }
    if (value && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      if ('item_ref' in record) {
        return this.parseItemRef(record['item_ref']);
      }
      if ('itemRef' in record) {
        return this.parseItemRef(record['itemRef']);
      }
      if ('ref' in record) {
        return this.parseItemRef(record['ref']);
      }
      if ('id' in record) {
        return this.parseItemRef(record['id']);
      }
      if ('value' in record) {
        return this.parseItemRef(record['value']);
      }
    }
    return null;
  }
}
