export const LANG_CODES = {
  English: 'en',
  Hindi: 'hi',
  Spanish: 'es',
  French: 'fr',
};

export const THEME_KEYS = {
  Light: 'light',
  'Warm Cream': 'warm',
  Dark: 'dark',
};

const TRANSLATIONS = {
  English: {
    today: 'Today',
    vault: 'Vault',
    askAi: 'Ask AI',
    timeline: 'Timeline',
    insurance: 'Insurance',
    profile: 'Profile',
    account: 'Account',
    preferences: 'Preferences',
    session: 'Session',
    manageProfile: 'Manage Profile',
    passkeySecurity: 'Passkey & Security',
    emergencyIce: 'Emergency ICE Card',
    language: 'Language',
    insurancePlans: 'Insurance Plans',
    theme: 'Theme',
    contactTeam: 'Contact Team',
    logout: 'Log out',
    saveChanges: 'Save Changes',
  },
  Hindi: {
    today: 'आज',
    vault: 'वॉल्ट',
    askAi: 'AI से पूछें',
    timeline: 'टाइमलाइन',
    insurance: 'बीमा',
    profile: 'प्रोफ़ाइल',
    account: 'खाता',
    preferences: 'प्राथमिकताएँ',
    session: 'सत्र',
    manageProfile: 'प्रोफ़ाइल प्रबंधित करें',
    passkeySecurity: 'पासकी और सुरक्षा',
    emergencyIce: 'आपातकालीन ICE कार्ड',
    language: 'भाषा',
    insurancePlans: 'बीमा योजनाएँ',
    theme: 'थीम',
    contactTeam: 'टीम से संपर्क करें',
    logout: 'लॉग आउट',
    saveChanges: 'बदलाव सहेजें',
  },
  Spanish: {
    today: 'Hoy',
    vault: 'Bóveda',
    askAi: 'IA',
    timeline: 'Historial',
    insurance: 'Seguro',
    profile: 'Perfil',
    account: 'Cuenta',
    preferences: 'Preferencias',
    session: 'Sesión',
    manageProfile: 'Gestionar perfil',
    passkeySecurity: 'Passkey y seguridad',
    emergencyIce: 'Tarjeta ICE',
    language: 'Idioma',
    insurancePlans: 'Planes de seguro',
    theme: 'Tema',
    contactTeam: 'Contactar equipo',
    logout: 'Cerrar sesión',
    saveChanges: 'Guardar cambios',
  },
  French: {
    today: 'Accueil',
    vault: 'Coffre',
    askAi: 'IA',
    timeline: 'Chrono',
    insurance: 'Assurance',
    profile: 'Profil',
    account: 'Compte',
    preferences: 'Préférences',
    session: 'Session',
    manageProfile: 'Gérer le profil',
    passkeySecurity: 'Passkey et sécurité',
    emergencyIce: 'Carte ICE',
    language: 'Langue',
    insurancePlans: "Plans d'assurance",
    theme: 'Thème',
    contactTeam: "Contacter l'équipe",
    logout: 'Déconnexion',
    saveChanges: 'Enregistrer',
  },
};

export const getStoredLanguage = () => {
  try {
    const val = localStorage.getItem('medisage_lang');
    return TRANSLATIONS[val] ? val : 'English';
  } catch {
    return 'English';
  }
};

export const t = (lang, key) => {
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.English[key] || key;
};

export const applyTheme = (themeName) => {
  const key = THEME_KEYS[themeName] || 'light';
  document.documentElement.setAttribute('data-theme', key);
  try {
    localStorage.setItem('medisage_theme', themeName);
  } catch {
    // ignore storage errors
  }
};

export const applyLanguage = (langName) => {
  const code = LANG_CODES[langName] || 'en';
  document.documentElement.setAttribute('lang', code);
  try {
    localStorage.setItem('medisage_lang', langName);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('medisage:lang-change', { detail: langName }));
};
