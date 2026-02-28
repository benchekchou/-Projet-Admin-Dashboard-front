# Guide de Migration - Services Unifiés

## Vue d'ensemble

Ce guide détaille la migration des services dupliqués vers les nouveaux services unifiés pour améliorer la maintenabilité et réduire la duplication de code.

## Services à Migrer

### 1. Services d'Authentification

#### Ancien → Nouveau
- `src/app/pages/login/services/api/auth.service.ts` → `src/app/core/services/unified-auth.service.ts`
- `src/app/pages/login/services/api/storage.service.ts` → `src/app/core/services/storage.service.ts`

#### Changements d'API
```typescript
// ANCIEN
constructor(private authService: AuthService) {}

// NOUVEAU
constructor(private authService: UnifiedAuthService) {}
```

#### Méthodes mises à jour
- `login()` : Retourne maintenant un `Observable<LoginResponse>` typé
- `verifyCode()` : Retourne `Observable<VerifyCodeResponse>`
- Nouveaux getters : `currentUser`, `isAuthenticated`
- Nouvelle méthode : `hasRole()`, `isAdmin()`

### 2. Services de Packs

#### Ancien → Nouveau
- `src/app/services/pack-service.ts` → `src/app/core/services/unified-pack.service.ts`
- `src/app/pages/admin-dashboard/services/admin-packs.service.ts` → `src/app/core/services/unified-pack.service.ts`
- `src/app/pages/admin-dashboard/services/pack-state.service.ts` → Intégré dans `UnifiedPackService`

#### Changements d'API
```typescript
// ANCIEN
constructor(
  private packService: PackService,
  private adminPacksService: AdminPacksService,
  private packStateService: PackStateService
) {}

// NOUVEAU
constructor(private packService: UnifiedPackService) {}
```

#### Nouvelles fonctionnalités
- État centralisé avec `selectedPack$` et `packsList$`
- Méthodes utilitaires : `getStatusText()`, `getStatusColor()`
- Gestion automatique de l'état local après les actions

## Étapes de Migration

### Phase 1 : Mise à jour des Imports

1. **Composants d'authentification**
   ```bash
   # Fichiers à mettre à jour :
   - src/app/pages/login/pages/auth/auth.page.ts
   - src/app/pages/login/pages/verify-code/verify-code.component.ts
   - src/app/pages/login/pages/signup-admin/signup-admin.component.ts
   ```

2. **Composants de packs**
   ```bash
   # Fichiers à mettre à jour :
   - src/app/pages/admin-dashboard/pack/pack-list/pack-list.component.ts
   - src/app/pages/admin-dashboard/pack-contents/pack-contents.component.ts
   - src/app/pages/admin-dashboard/pack/pack-form/pack-form.component.ts
   ```

### Phase 2 : Mise à jour des Méthodes

#### AuthService → UnifiedAuthService
```typescript
// ANCIEN
await this.authService.login(credentials).toPromise();
this.storage.setToken(token);

// NOUVEAU
const response = await this.authService.login(credentials).toPromise();
if (response.success) {
  this.authService.setToken(response.token);
}
```

#### PackService → UnifiedPackService
```typescript
// ANCIEN
this.packService.getPacksList().subscribe(packs => {
  this.packs = packs;
});
this.packStateService.updatePack(pack);

// NOUVEAU
this.packService.packsList$.subscribe(packs => {
  this.packs = packs;
});
this.packService.selectPack(pack);
```

### Phase 3 : Suppression des Anciens Services

Une fois tous les composants migrés :

1. Supprimer les anciens fichiers de services
2. Nettoyer les imports inutilisés
3. Mettre à jour les tests unitaires

## Composants Partagés

### Nouveaux Composants Disponibles

1. **LoadingSpinnerComponent**
   ```html
   <app-loading-spinner 
     message="Chargement..." 
     size="medium" 
     [overlay]="true">
   </app-loading-spinner>
   ```

2. **StatusBadgeComponent**
   ```html
   <app-status-badge 
     [status]="pack.is_active"
     activeText="Actif"
     inactiveText="Inactif">
   </app-status-badge>
   ```

3. **EmptyStateComponent**
   ```html
   <app-empty-state
     icon="document-outline"
     title="Aucun pack"
     message="Aucun pack n'a été créé pour le moment."
     actionText="Créer un pack"
     [showAction]="true"
     (actionClick)="createPack()">
   </app-empty-state>
   ```

4. **ConfirmDialogComponent**
   ```typescript
   const modal = await this.modalController.create({
     component: ConfirmDialogComponent,
     componentProps: {
       title: 'Supprimer le pack',
       message: 'Êtes-vous sûr de vouloir supprimer ce pack ?',
       confirmText: 'Supprimer',
       confirmColor: 'danger'
     }
   });
   ```

### Import du SharedModule

```typescript
// Dans vos modules
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    SharedModule,
    // autres imports...
  ]
})
```

## Pipes Disponibles

```html
<!-- Truncate -->
{{ longText | truncate:50:'...' }}

<!-- Safe HTML -->
<div [innerHTML]="htmlContent | safeHtml"></div>

<!-- Relative Date -->
{{ pack.created_at | relativeDate }}
```

## Directives Disponibles

```html
<!-- Auto Focus -->
<ion-input appAutoFocus [delay]="100"></ion-input>

<!-- Click Outside -->
<div appClickOutside (appClickOutside)="closeMenu()">
  <!-- contenu -->
</div>
```

## Intercepteurs

Les intercepteurs sont automatiquement configurés dans `main.ts` :

1. **ErrorInterceptor** : Gestion globale des erreurs HTTP
2. **LoadingInterceptor** : Affichage automatique du loading

## Services Utilitaires

### NotificationService
```typescript
// Remplace les toasts manuels
await this.notificationService.showSuccess('Pack créé avec succès');
await this.notificationService.showError('Erreur lors de la création');
const confirmed = await this.notificationService.showConfirmDialog(
  'Supprimer ce pack ?'
);
```

### LoadingService
```typescript
// Gestion centralisée du loading
await this.loadingService.show('Chargement des packs...');
await this.loadingService.hide();

// Observable pour l'état
this.loadingService.loading$.subscribe(isLoading => {
  // réagir au changement d'état
});
```

## Tests

Après migration, vérifier :

1. Tous les composants se compilent sans erreur
2. Les fonctionnalités d'authentification fonctionnent
3. La gestion des packs fonctionne correctement
4. Les nouveaux composants s'affichent correctement

## Rollback

En cas de problème, les anciens services sont sauvegardés avec un suffixe `.backup` et peuvent être restaurés rapidement.

## Support

Pour toute question sur la migration, consulter :
- `REFACTORING_PLAN.md` pour la vue d'ensemble
- Les commentaires dans les nouveaux services
- Les interfaces TypeScript pour les contrats d'API
