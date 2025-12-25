export interface Translations {
  // Common
  loading: string;
  save: string;
  cancel: string;
  edit: string;
  delete: string;
  confirm: string;
  success: string;
  error: string;
  back: string;
  next: string;
  previous: string;
  close: string;
  open: string;
  search: string;
  filter: string;
  clear: string;
  reset: string;
  submit: string;
  login: string;
  logout: string;
  profile: string;
  settings: string;
  dashboard: string;
  notifications: string;
  messages: string;
  users: string;
  livestock: string;
  vaccines: string;
  food: string;
  operations: string;
  reports: string;
  analytics: string;
  
  // Navigation
  home: string;
  myProfile: string;
  userPreferences: string;
  privacySecurity: string;
  systemSettings: string;
  notificationsSettings: string;
  
  // Dashboard
  welcomeMessage: string;
  totalLivestock: string;
  totalVaccines: string;
  recentActivity: string;
  quickActions: string;
  
  // Profile
  myProfileTitle: string;
  manageAccountDetails: string;
  fullName: string;
  emailAddress: string;
  contactNumber: string;
  role: string;
  changePassword: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  updatePassword: string;
  enableNotifications: string;
  lastLogin: string;
  passwordLastChanged: string;
  
  // Settings
  settingsTitle: string;
  userPreferencesTitle: string;
  privacySecurityTitle: string;
  systemSettingsTitle: string;
  notificationsSettingsTitle: string;
  
  // System Settings
  generalSettings: string;
  defaultLanguage: string;
  timeZone: string;
  enableDarkMode: string;
  dataManagement: string;
  clearCache: string;
  backupData: string;
  restoreData: string;
  systemNotifications: string;
  dailyReports: string;
  systemAlerts: string;
  
  // Notifications
  notificationPreferences: string;
  emailNotifications: string;
  smsNotifications: string;
  inAppNotifications: string;
  deliveryFrequency: string;
  immediate: string;
  dailySummary: string;
  weeklySummary: string;
  
  // Notification Settings
  notificationChannels: string;
  notificationCategories: string;
  deliveryPreferences: string;
  savePreferences: string;
  preferencesUpdated: string;
  
  // Notification Categories
  purchases: string;
  mortalityDeaths: string;
  transfers: string;
  eggProduction: string;
  sales: string;
  expenses: string;
  payments: string;
  systemUpdatesAlerts: string;
  
  // Privacy & Security
  passwordManagement: string;
  twoFactorAuthentication: string;
  activeSessions: string;
  sessionTimeout: string;
  logoutAllDevices: string;
  
  // Common Actions
  saveChanges: string;
  cancelChanges: string;
  editSettings: string;
  testNotification: string;
  sendAlert: string;
}

export const translations: Record<string, Translations> = {
  en: {
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    confirm: "Confirm",
    success: "Success",
    error: "Error",
    back: "Back",
    next: "Next",
    previous: "Previous",
    close: "Close",
    open: "Open",
    search: "Search",
    filter: "Filter",
    clear: "Clear",
    reset: "Reset",
    submit: "Submit",
    login: "Login",
    logout: "Logout",
    profile: "Profile",
    settings: "Settings",
    dashboard: "Dashboard",
    notifications: "Notifications",
    messages: "Messages",
    users: "Users",
    livestock: "Livestock",
    vaccines: "Vaccines",
    food: "Food",
    operations: "Operations",
    reports: "Reports",
    analytics: "Analytics",
    home: "Home",
    myProfile: "My Profile",
    userPreferences: "User Preferences",
    privacySecurity: "Privacy & Security",
    systemSettings: "System Settings",
    notificationsSettings: "Notification Settings",
    welcomeMessage: "Welcome to Poultry Management System",
    totalLivestock: "Total Livestock",
    totalVaccines: "Total Vaccines",
    recentActivity: "Recent Activity",
    quickActions: "Quick Actions",
    myProfileTitle: "My Profile",
    manageAccountDetails: "Manage your account details",
    fullName: "Full Name",
    emailAddress: "Email Address",
    contactNumber: "Contact Number",
    role: "Role",
    changePassword: "Change Password",
    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmPassword: "Confirm Password",
    updatePassword: "Update Password",
    enableNotifications: "Enable Email/SMS Notifications",
    lastLogin: "Last login",
    passwordLastChanged: "Password last changed",
    settingsTitle: "Settings",
    userPreferencesTitle: "User Preferences",
    privacySecurityTitle: "Privacy & Security",
    systemSettingsTitle: "System Settings",
    notificationsSettingsTitle: "Notification Settings",
    generalSettings: "General Settings",
    defaultLanguage: "Default Language",
    timeZone: "Time Zone",
    enableDarkMode: "Enable Dark Mode",
    dataManagement: "Data Management",
    clearCache: "Clear Cache",
    backupData: "Backup Data",
    restoreData: "Restore Data",
    systemNotifications: "System Notifications",
    dailyReports: "Send Daily Summary Reports",
    systemAlerts: "Enable System Alerts",
    notificationPreferences: "Notification Preferences",
    emailNotifications: "Email Notifications",
    smsNotifications: "SMS Notifications",
    inAppNotifications: "In-App Notifications",
    deliveryFrequency: "Delivery Frequency",
    immediate: "Immediate",
    dailySummary: "Daily Summary",
    weeklySummary: "Weekly Summary",
    passwordManagement: "Password Management",
    twoFactorAuthentication: "Two-Factor Authentication",
    activeSessions: "Active Sessions",
    sessionTimeout: "Session Timeout",
    logoutAllDevices: "Logout All Devices",
    saveChanges: "Save Changes",
    cancelChanges: "Cancel",
    editSettings: "Edit Settings",
    testNotification: "Send Test Notification",
    sendAlert: "Send Alert",
    notificationChannels: "Notification Channels",
    notificationCategories: "Notification Categories",
    deliveryPreferences: "Delivery Preferences",
    savePreferences: "Save Preferences",
    preferencesUpdated: "Notification preferences updated successfully!",
    purchases: "Purchases",
    mortalityDeaths: "Mortality / Deaths",
    transfers: "Transfers",
    eggProduction: "Egg Production",
    sales: "Sales",
    expenses: "Expenses",
    payments: "Payments",
    systemUpdatesAlerts: "System Updates / Alerts"
  },
  es: {
    loading: "Cargando...",
    save: "Guardar",
    cancel: "Cancelar",
    edit: "Editar",
    delete: "Eliminar",
    confirm: "Confirmar",
    success: "Éxito",
    error: "Error",
    back: "Atrás",
    next: "Siguiente",
    previous: "Anterior",
    close: "Cerrar",
    open: "Abrir",
    search: "Buscar",
    filter: "Filtrar",
    clear: "Limpiar",
    reset: "Restablecer",
    submit: "Enviar",
    login: "Iniciar sesión",
    logout: "Cerrar sesión",
    profile: "Perfil",
    settings: "Configuración",
    dashboard: "Panel",
    notifications: "Notificaciones",
    messages: "Mensajes",
    users: "Usuarios",
    livestock: "Ganado",
    vaccines: "Vacunas",
    food: "Alimento",
    operations: "Operaciones",
    reports: "Informes",
    analytics: "Análisis",
    home: "Inicio",
    myProfile: "Mi Perfil",
    userPreferences: "Preferencias de Usuario",
    privacySecurity: "Privacidad y Seguridad",
    systemSettings: "Configuración del Sistema",
    notificationsSettings: "Configuración de Notificaciones",
    welcomeMessage: "Bienvenido al Sistema de Gestión Avícola",
    totalLivestock: "Total de Ganado",
    totalVaccines: "Total de Vacunas",
    recentActivity: "Actividad Reciente",
    quickActions: "Acciones Rápidas",
    myProfileTitle: "Mi Perfil",
    manageAccountDetails: "Gestiona los detalles de tu cuenta",
    fullName: "Nombre Completo",
    emailAddress: "Dirección de Correo",
    contactNumber: "Número de Contacto",
    role: "Rol",
    changePassword: "Cambiar Contraseña",
    currentPassword: "Contraseña Actual",
    newPassword: "Nueva Contraseña",
    confirmPassword: "Confirmar Contraseña",
    updatePassword: "Actualizar Contraseña",
    enableNotifications: "Habilitar Notificaciones por Email/SMS",
    lastLogin: "Último inicio de sesión",
    passwordLastChanged: "Contraseña cambiada por última vez",
    settingsTitle: "Configuración",
    userPreferencesTitle: "Preferencias de Usuario",
    privacySecurityTitle: "Privacidad y Seguridad",
    systemSettingsTitle: "Configuración del Sistema",
    notificationsSettingsTitle: "Configuración de Notificaciones",
    generalSettings: "Configuración General",
    defaultLanguage: "Idioma Predeterminado",
    timeZone: "Zona Horaria",
    enableDarkMode: "Habilitar Modo Oscuro",
    dataManagement: "Gestión de Datos",
    clearCache: "Limpiar Caché",
    backupData: "Respaldar Datos",
    restoreData: "Restaurar Datos",
    systemNotifications: "Notificaciones del Sistema",
    dailyReports: "Enviar Informes Diarios",
    systemAlerts: "Habilitar Alertas del Sistema",
    notificationPreferences: "Preferencias de Notificación",
    emailNotifications: "Notificaciones por Email",
    smsNotifications: "Notificaciones por SMS",
    inAppNotifications: "Notificaciones en la App",
    deliveryFrequency: "Frecuencia de Entrega",
    immediate: "Inmediato",
    dailySummary: "Resumen Diario",
    weeklySummary: "Resumen Semanal",
    passwordManagement: "Gestión de Contraseñas",
    twoFactorAuthentication: "Autenticación de Dos Factores",
    activeSessions: "Sesiones Activas",
    sessionTimeout: "Tiempo de Espera de Sesión",
    logoutAllDevices: "Cerrar Sesión en Todos los Dispositivos",
    saveChanges: "Guardar Cambios",
    cancelChanges: "Cancelar",
    editSettings: "Editar Configuración",
    testNotification: "Enviar Notificación de Prueba",
    sendAlert: "Enviar Alerta",
    notificationChannels: "Canales de Notificación",
    notificationCategories: "Categorías de Notificación",
    deliveryPreferences: "Preferencias de Entrega",
    savePreferences: "Guardar Preferencias",
    preferencesUpdated: "¡Preferencias de notificación actualizadas exitosamente!",
    purchases: "Compras",
    mortalityDeaths: "Mortalidad / Muertes",
    transfers: "Transferencias",
    eggProduction: "Producción de Huevos",
    sales: "Ventas",
    expenses: "Gastos",
    payments: "Pagos",
    systemUpdatesAlerts: "Actualizaciones del Sistema / Alertas"
  },
  fr: {
    loading: "Chargement...",
    save: "Enregistrer",
    cancel: "Annuler",
    edit: "Modifier",
    delete: "Supprimer",
    confirm: "Confirmer",
    success: "Succès",
    error: "Erreur",
    back: "Retour",
    next: "Suivant",
    previous: "Précédent",
    close: "Fermer",
    open: "Ouvrir",
    search: "Rechercher",
    filter: "Filtrer",
    clear: "Effacer",
    reset: "Réinitialiser",
    submit: "Soumettre",
    login: "Se connecter",
    logout: "Se déconnecter",
    profile: "Profil",
    settings: "Paramètres",
    dashboard: "Tableau de bord",
    notifications: "Notifications",
    messages: "Messages",
    users: "Utilisateurs",
    livestock: "Bétail",
    vaccines: "Vaccins",
    food: "Nourriture",
    operations: "Opérations",
    reports: "Rapports",
    analytics: "Analyses",
    home: "Accueil",
    myProfile: "Mon Profil",
    userPreferences: "Préférences Utilisateur",
    privacySecurity: "Confidentialité et Sécurité",
    systemSettings: "Paramètres Système",
    notificationsSettings: "Paramètres de Notifications",
    welcomeMessage: "Bienvenue dans le Système de Gestion Avicole",
    totalLivestock: "Total du Bétail",
    totalVaccines: "Total des Vaccins",
    recentActivity: "Activité Récente",
    quickActions: "Actions Rapides",
    myProfileTitle: "Mon Profil",
    manageAccountDetails: "Gérez les détails de votre compte",
    fullName: "Nom Complet",
    emailAddress: "Adresse Email",
    contactNumber: "Numéro de Contact",
    role: "Rôle",
    changePassword: "Changer le Mot de Passe",
    currentPassword: "Mot de Passe Actuel",
    newPassword: "Nouveau Mot de Passe",
    confirmPassword: "Confirmer le Mot de Passe",
    updatePassword: "Mettre à Jour le Mot de Passe",
    enableNotifications: "Activer les Notifications Email/SMS",
    lastLogin: "Dernière connexion",
    passwordLastChanged: "Mot de passe changé pour la dernière fois",
    settingsTitle: "Paramètres",
    userPreferencesTitle: "Préférences Utilisateur",
    privacySecurityTitle: "Confidentialité et Sécurité",
    systemSettingsTitle: "Paramètres Système",
    notificationsSettingsTitle: "Paramètres de Notifications",
    generalSettings: "Paramètres Généraux",
    defaultLanguage: "Langue par Défaut",
    timeZone: "Fuseau Horaire",
    enableDarkMode: "Activer le Mode Sombre",
    dataManagement: "Gestion des Données",
    clearCache: "Vider le Cache",
    backupData: "Sauvegarder les Données",
    restoreData: "Restaurer les Données",
    systemNotifications: "Notifications Système",
    dailyReports: "Envoyer des Rapports Quotidiens",
    systemAlerts: "Activer les Alertes Système",
    notificationPreferences: "Préférences de Notification",
    emailNotifications: "Notifications Email",
    smsNotifications: "Notifications SMS",
    inAppNotifications: "Notifications dans l'App",
    deliveryFrequency: "Fréquence de Livraison",
    immediate: "Immédiat",
    dailySummary: "Résumé Quotidien",
    weeklySummary: "Résumé Hebdomadaire",
    passwordManagement: "Gestion des Mots de Passe",
    twoFactorAuthentication: "Authentification à Deux Facteurs",
    activeSessions: "Sessions Actives",
    sessionTimeout: "Délai d'Expiration de Session",
    logoutAllDevices: "Se Déconnecter de Tous les Appareils",
    saveChanges: "Enregistrer les Modifications",
    cancelChanges: "Annuler",
    editSettings: "Modifier les Paramètres",
    testNotification: "Envoyer une Notification de Test",
    sendAlert: "Envoyer une Alerte",
    notificationChannels: "Canaux de Notification",
    notificationCategories: "Catégories de Notification",
    deliveryPreferences: "Préférences de Livraison",
    savePreferences: "Enregistrer les Préférences",
    preferencesUpdated: "Préférences de notification mises à jour avec succès !",
    purchases: "Achats",
    mortalityDeaths: "Mortalité / Décès",
    transfers: "Transferts",
    eggProduction: "Production d'Œufs",
    sales: "Ventes",
    expenses: "Dépenses",
    payments: "Paiements",
    systemUpdatesAlerts: "Mises à Jour Système / Alertes"
  }
};
