import { Routes } from '@angular/router';
import { AdminCanActivateChildGuard } from '../../core/guards/auth.guard';

const loadSlotFormComponent = () =>
  import('./slots/slot-form/slot-form.component').then((m) => m.SlotFormComponent);

export const adminRoutes: Routes = [
  {
    path: '',
    canActivateChild: [AdminCanActivateChildGuard],
    loadComponent: () => import('./layout/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'stats',
        pathMatch: 'full'
      },
      {
        path: 'packs',
        children: [
          {
            path: '',
            loadComponent: () => import('./pack/pack-list/pack-list.component').then(m => m.PackListComponent)
          },
          {
            path: 'form',
            loadComponent: () => import('./pack/pack-form/pack-form.component').then(m => m.PackFormComponent)
          }
        ]
      },
      {
        path: 'pack-contents',
        loadComponent: () => import('./pack-contents/pack-contents.component').then(m => m.PackContentsComponent)
      },

      {
        path: 'users',
        children: [
          {
            path: '',
            loadComponent: () => import('./users/users-list/users-list.component').then(m => m.UsersListComponent)
          },
          {
            path: 'form',
            loadComponent: () => import('./users/user-form-refactored/user-form-refactored.component').then(m => m.UserFormRefactoredComponent)
          },
          {
            path: 'details/:id',
            loadComponent: () => import('./users/user-details/user-details.component').then(m => m.UserDetailsComponent)
          },
          {
            path: 'userAdmin',
            loadComponent: () => import('./users/user-list-admin/user-list-admin.component').then(m => m.UserListAdminComponent)
          },
          {
            path: 'logs/:id',
            loadComponent: () => import('./users/user-admin-logs/user-admin-logs.component').then(m => m.UserAdminLogsComponent)
          },
        ]
      },

      {
        path: 'stats',
        children: [
          {
            path: '',
            loadComponent: () => import('./stats/stats-overview/stats-overview.component').then(m => m.StatsOverviewComponent)
          },
          {
            path: 'packs',
            loadComponent: () => import('./stats/stats-packs/stats-packs.component').then(m => m.StatsPacksComponent)
          },
          {
            path: 'packs-graph',
            loadComponent: () => import('./stats/stats-packs-graph/stats-packs-graph.component').then(m => m.StatsPacksGraphComponent)
          },
          {
            path: 'slots',
            loadComponent: () => import('./stats/stats-slots/stats-slots.component').then(m => m.StatsSlotsComponent)
          },
          {
            path: 'users',
            loadComponent: () => import('./stats/stats-users/stats-users.component').then(m => m.StatsUsersComponent)
          }
        ]
      },
       {
        path: 'rewards',
        children: [
          {
            path: '',
            loadComponent: () => import('./rewards/rewards.component').then(m => m.UserRewardsListComponent)
          },

        ]
      },
       {
        path: 'carousel',
        children: [
          {
            path: '',
            loadComponent: () => import('./carousel/carousel-list/carousel-list.component').then(m => m.CarouselListComponent)
          },
         {
            path: 'upload',
            loadComponent: () => import('./carousel/carousel-upload/carousel-upload.component').then(m => m.CarouselUploadComponent)
          },
        ]
      },
       {
        path: 'slots',
        children: [
          {
            path: '',
            loadComponent: () => import('./slots/slot-list/slot-list.component').then(m => m.SlotListComponent)
          },
          {
            path: 'add',
            loadComponent: loadSlotFormComponent
          },
          {
            path: ':id/update',
            loadComponent: loadSlotFormComponent
          },
        ]
      },
      {
        path: 'videos',
        children: [
          {
            path: '',
            loadComponent: () => import('./videos/videos-list/videos-list.component').then(m => m.VideosListComponent)
          },
          {
            path: 'upload',
            loadComponent: () => import('./videos/video-upload/video-upload.component').then(m => m.VideoUploadComponent)
          },
          {
            path: 'edit/:id',
            loadComponent: () => import('./videos/video-upload/video-upload.component').then(m => m.VideoUploadComponent)
          },
          {
            path: 'preview/:id',
            loadComponent: () => import('./videos/video-preview/video-preview.component').then(m => m.VideoPreviewComponent)
          }
        ]
      }
    ]
  }
];
