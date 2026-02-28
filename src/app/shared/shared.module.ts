import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

// Components partagés
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { FormCardComponent } from './components/form-card/form-card.component';

// Directives partagées
import { AutoFocusDirective } from './directives/auto-focus.directive';
import { ClickOutsideDirective } from './directives/click-outside.directive';

// Pipes partagés
import { TruncatePipe } from './pipes/truncate.pipe';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';
import { RelativeDatePipe } from './pipes/relative-date.pipe';

const COMPONENTS = [
  LoadingSpinnerComponent,
  ConfirmDialogComponent,
  StatusBadgeComponent,
  EmptyStateComponent,
  DataTableComponent,
  FormCardComponent
];

const DIRECTIVES = [
  AutoFocusDirective,
  ClickOutsideDirective
];

const PIPES = [
  TruncatePipe,
  SafeHtmlPipe,
  RelativeDatePipe
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Import des composants, directives et pipes standalone
    ...COMPONENTS,
    ...DIRECTIVES,
    ...PIPES
  ],
  exports: [
    // Modules Angular/Ionic couramment utilisés
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,

    // Nos composants, directives et pipes
    ...COMPONENTS,
    ...DIRECTIVES,
    ...PIPES
  ]
})
export class SharedModule { }
