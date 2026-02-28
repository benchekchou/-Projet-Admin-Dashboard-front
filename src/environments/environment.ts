
export const environment = {
  // Application
  production: false,
  appName: 'SOLUXURY_Marketplace',
  version: '1.0.0',

  // API Configuration
  apiUrl: 'http://localhost:5000/api',
  apiTimeout: 30000, // 30 seconds

  // Authentication
  tokenStorageKey: 'token',
  userStorageKey: 'user',
  sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours in milliseconds

  // Features
  features: {
    enableLogging: true,
    enableErrorReporting: true,
    enablePerformanceMonitoring: false,
    enable2FA: true,
    enableWalletConnect: true,
    enableFirebase: true
  },

  // UI Configuration
  ui: {
    defaultTheme: 'light',
    supportedLanguages: ['fr', 'en'],
    defaultLanguage: 'fr',
    itemsPerPage: 20,
    maxFileUploadSize: 10 * 1024 * 1024, // 10MB
    supportedImageFormats: ['jpg', 'jpeg', 'png', 'webp'],
    supportedVideoFormats: ['mp4', 'webm', 'ogg']
  },

  // External Services
  walletConnectProjectId: '7cf0a050ac33556f71126f614524d480',

  firebaseConfig: {
    apiKey: "AIzaSyAy2E9MhdjXjf4j1DP6njhlmWtrMBIEXu8",
    authDomain: "soluxuryapp.firebaseapp.com",
    projectId: "soluxuryapp",
    storageBucket: "soluxuryapp.firebasestorage.app",
    messagingSenderId: "842465057332",
    appId: "1:842465057332:web:043d271e0cfcba3cd78861",
    measurementId: "G-L6QQ5FNP7M"
  },

  // Development
  development: {
    enableDebugLogs: true,
    mockApiDelay: 0,
    skipAuthentication: false,
    showPerformanceMetrics: false
  }
};


