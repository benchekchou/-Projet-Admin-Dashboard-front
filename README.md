# Dashboard Admin Frontend

## 🎯 Description

Dashboard d'administration moderne développé avec Angular 20 et Ionic 8, offrant une interface élégante pour la gestion de contenu multimédia, de statistiques et de récompenses.

## ✨ Fonctionnalités

### 🎥 Gestion Vidéo
- **Prévisualisation vidéo** : Lecture intégrée avec navigation par route
- **Interface moderne** : Design glassmorphism avec thème sombre

### 📊 Statistiques & Analytics
- **Vue d'ensemble** : KPIs principaux avec formatage intelligent
- **Statistiques de packs** : Analytics avancées avec indicateurs de performance
- **Métriques temps réel** : Affichage des conversions et performances

### 🎨 Gestion de Carrousel
- **Interface CRUD** : Création, modification, suppression d'images
- **Actions en lot** : Sélection multiple et opérations groupées
- **Recherche et filtres** : Recherche en temps réel par nom et tag

### 📦 Gestion des Packs
- **Liste interactive** : Tri par colonnes avec icônes visuelles
- **Statuts dynamiques** : Indicateurs de statut avec couleurs
- **Actions contextuelles** : Édition et suppression rapides

### 🏆 Système de Récompenses
- **Gestion complète** : Interface de gestion des récompenses utilisateur
- **Filtres avancés** : Recherche par utilisateur, type, statut
- **Export CSV** : Exportation des données pour analyse
- **États vides** : Interface utilisateur optimisée même sans données

## 🛠 Technologies

### Frontend
- **Angular 20.0.0** : Framework principal avec architecture standalone
- **Ionic 8.0.0** : Composants UI et navigation
- **TypeScript** : Typage statique et développement moderne
- **SCSS** : Styles avancés avec variables et mixins

### Outils de Développement
- **Angular CLI** : Outils de développement et build
- **ESBuild** : Compilation rapide et optimisée
- **Capacitor** : Intégration mobile (configuration incluse)

## 🎨 Design System

### Thème Principal
- **Couleur primaire** : `#1a1a1a` (Noir profond)
- **Accent doré** : `#e7bf87` (Or élégant)
- **Effets glassmorphism** : `backdrop-filter: blur(12px)`
- **Transparences** : `rgba(255, 255, 255, 0.05)` pour les cartes

### Composants UI
- **Cartes modernes** : Bordures subtiles et ombres douces
- **Boutons interactifs** : Effets hover et transitions fluides
- **Icônes Ionicons** : Intégration complète des icônes
- **Responsive design** : Adaptatif mobile et desktop

## 📋 Prérequis

- **Node.js** : Version 18+ recommandée
- **npm** : Version 9+ ou yarn
- **Angular CLI** : `npm install -g @angular/cli`
- **Ionic CLI** : `npm install -g @ionic/cli`

## 🚀 Installation

```bash
# Cloner le projet
git clone https://gitlab.com/soluxury_microservice/dashboard_admin_frontend.git
cd dashboard_admin_frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
ng serve
# ou
ionic serve
```

## 💻 Utilisation

### Démarrage rapide
```bash
# Mode développement avec live reload
ng serve --open

# Build de production
ng build --prod

# Tests unitaires
ng test

# Tests e2e
ng e2e
```

### Navigation
- **Dashboard** : `/admin-dashboard` - Vue principale
- **Carrousel** : `/admin-dashboard/carousel-list` - Gestion images
- **Statistiques** : `/admin-dashboard/stats-overview` - KPIs
- **Packs** : `/admin-dashboard/pack-list` - Gestion packs
- **Récompenses** : `/admin-dashboard/rewards` - Système rewards
- **Vidéos** : `/admin-dashboard/video-preview/:id` - Prévisualisation

### API & Services
```typescript
// Services disponibles
AdminStatsService     // Statistiques et métriques
AdminVideosService    // Gestion vidéos
AdminCarouselService  // Gestion carrousel
AdminPacksService     // Gestion packs
AdminRewardsService   // Système récompenses
```

## 📁 Structure du Projet

```
src/
├── app/
│   ├── pages/
│   │   └── admin-dashboard/
│   │       ├── carousel/
│   │       │   └── carousel-list/          # Gestion carrousel
│   │       ├── packs/
│   │       │   └── pack-list/              # Gestion packs
│   │       ├── rewards/                    # Système récompenses
│   │       ├── stats/
│   │       │   ├── stats-overview/         # Vue d'ensemble stats
│   │       │   └── stats-packs/            # Stats détaillées packs
│   │       └── videos/
│   │           └── video-preview/          # Prévisualisation vidéos
│   ├── services/                           # Services API
│   ├── interfaces/                         # Types TypeScript
│   └── theme/                              # Styles globaux
├── assets/                                 # Ressources statiques
└── environments/                           # Configuration environnements
```

## 🔧 Configuration

### Variables d'environnement
```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  // Autres configurations...
};
```

### Personnalisation du thème
```scss
// src/theme/variables.scss
:root {
  --primary-color: #1a1a1a;
  --accent-color: #e7bf87;
  --glass-bg: rgba(255, 255, 255, 0.05);
  --glass-border: rgba(231, 191, 135, 0.2);
}
```

## 🎯 Fonctionnalités Récentes

### ✅ Améliorations UI/UX
- **Thème unifié** : Application cohérente du design system
- **Responsive design** : Optimisation mobile et desktop
- **États vides** : Interfaces utilisateur pour données vides
- **Animations fluides** : Transitions et effets visuels

### ✅ Corrections Techniques
- **Routes optimisées** : Navigation par paramètres d'URL
- **TypeScript strict** : Résolution des erreurs de compilation
- **Icônes Ionicons** : Import et affichage corrigés
- **Services mockés** : Données de test pour développement

### ✅ Performance
- **Compilation ESBuild** : Build ultra-rapide
- **Lazy loading** : Chargement différé des modules
- **Optimisation bundle** : Réduction de la taille des fichiers

## 🐛 Débogage

### Erreurs communes
```bash
# Erreur de compilation TypeScript
ng build --skip-lib-check

# Problème de cache
rm -rf node_modules/.cache
ng serve

# Erreur d'icônes manquantes
# Vérifier les imports dans component.ts
import { addIcons } from 'ionicons';
import { arrowUpOutline } from 'ionicons/icons';
```

## 🤝 Contribution

### Workflow de développement
1. **Fork** le projet
2. **Créer** une branche feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** les changements (`git commit -m 'Add AmazingFeature'`)
4. **Push** sur la branche (`git push origin feature/AmazingFeature`)
5. **Ouvrir** une Pull Request

### Standards de code
- **TypeScript strict** : Types explicites requis
- **SCSS BEM** : Méthodologie de nommage CSS
- **Composants standalone** : Architecture Angular moderne
- **Tests unitaires** : Couverture minimale de 80%

## 📈 Roadmap

### 🎯 Prochaines fonctionnalités
- [ ] **Authentification** : Système de login/logout
- [ ] **Permissions** : Gestion des rôles utilisateur
- [ ] **Dark/Light mode** : Basculement de thème
- [ ] **Notifications** : Système de notifications temps réel
- [ ] **Multi-langue** : Support i18n
- [ ] **Progressive Web App** : Fonctionnalités PWA

### 🔄 Améliorations continues
- [ ] **Tests E2E** : Tests d'intégration complets
- [ ] **Documentation API** : Swagger/OpenAPI
- [ ] **Monitoring** : Intégration d'analytics
- [ ] **CI/CD** : Pipeline de déploiement automatisé

## 📞 Support

- **Issues** : [GitLab Issues](https://gitlab.com/soluxury_microservice/dashboard_admin_frontend/-/issues)
- **Documentation** : [Wiki du projet](https://gitlab.com/soluxury_microservice/dashboard_admin_frontend/-/wikis)
- **Contact** : Équipe Soluxury Microservice

## 📄 Licence

Ce projet est sous licence privée - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👥 Équipe

**Projet Soluxury Microservice**
- Dashboard Admin Frontend
- Architecture Angular/Ionic moderne
- Design system élégant et cohérent

---

*Dernière mise à jour : Septembre 2025*
