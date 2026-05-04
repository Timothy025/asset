
const translations: Record<string, Record<string, string>> = {
  en: {
    'installation': 'Installation',
    'projects': 'Projects',
    'charging_stations': 'Charging Stations',
    'partners': 'Partners',
    'suppliers': 'Suppliers',
    'master_data': 'Master Data',
    'settings': 'Settings',
    'search': 'Search...',
    'notifications': 'Notifications',
    'create_project': 'Create New Project',
    'export': 'Export',
    'on_track': 'On Track',
    'delayed': 'Delayed',
    'completed': 'Completed',
    'at_risk': 'At Risk',
    'station_name': 'Station Name',
    'status': 'Status',
    'charger': 'Charger',
    'assignees': 'Assignees',
    'stage': 'Stage',
    'progress': 'Progress',
    'approved': 'Approved',
    'assigned': 'Assigned',
    'requested': 'Requested',
    'unassigned': 'Unassigned',
    'save': 'Save',
    'cancel': 'Cancel',
    'Search for projects, chargers, assignees etc.': 'Search for projects, chargers, assignees etc.'
  },
  it: {
    'installation': 'Installazione',
    'projects': 'Progetti',
    'charging_stations': 'Stazioni di Ricarica',
    'partners': 'Partner',
    'suppliers': 'Fornitori',
    'master_data': 'Dati Master',
    'settings': 'Impostazioni',
    'search': 'Cerca...',
    'notifications': 'Notifiche',
    'create_project': 'Crea Nuovo Progetto',
    'export': 'Esporta',
    'on_track': 'In Orario',
    'delayed': 'In Ritardo',
    'completed': 'Completato',
    'at_risk': 'A Rischio',
    'station_name': 'Nome Stazione',
    'status': 'Stato',
    'charger': 'Caricatore',
    'assignees': 'Assegnatari',
    'stage': 'Fase',
    'progress': 'Progresso',
    'approved': 'Approvato',
    'assigned': 'Assegnato',
    'requested': 'Richiesto',
    'unassigned': 'Non Assegnato',
    'save': 'Salva',
    'cancel': 'Annulla',
    'Search for projects, chargers, assignees etc.': 'Cerca progetti, caricatori, assegnatari ecc.'
  }
};

export const t = (key: string): string => {
  const lang = localStorage.getItem('appLanguage') || 'en';
  return translations[lang]?.[key] || key;
};

export const getLang = () => localStorage.getItem('appLanguage') || 'en';
