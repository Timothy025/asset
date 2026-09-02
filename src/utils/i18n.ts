
const translations: Record<string, Record<string, string>> = {
  en: {
    'dashboard': 'Dashboard',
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
    'address': 'Address',
    'address_line_1': 'Address Line 1',
    'area': 'Area',
    'address_line_2': 'Address Line 2',
    'filter': 'Filter',
    'mark_all_as_read': 'Mark all as read',
    'other_alerts': 'Other Alerts',
    'alerts': 'Alerts',
    'charging_sessions': 'Charging Sessions',
    'reactive_maintenance': 'Reactive Maintenance',
    'preventive_maintenance': 'Preventive Maintenance',
    'charge_points': 'Charge Points',
    'clients': 'Clients',
    'inventory': 'Inventory',
    'spare_management': 'Spare Management',
    'role_management': 'Role Management',
    'Search for projects, chargers, assignees etc.': 'Search for projects, chargers, assignees etc.'
  },
  it: {
    'dashboard': 'Dashboard',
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
    'address': 'Indirizzo',
    'address_line_1': 'Indirizzo Linea 1',
    'area': 'Area',
    'address_line_2': 'Indirizzo Linea 2',
    'filter': 'Filtro',
    'mark_all_as_read': 'Segna tutti come letti',
    'other_alerts': 'Altri Avvisi',
    'alerts': 'Avvisi',
    'charging_sessions': 'Sessioni di Ricarica',
    'reactive_maintenance': 'Gestione del Lavoro',
    'preventive_maintenance': 'Manutenzione Preventiva',
    'charge_points': 'Punti di Ricarica',
    'clients': 'Clienti',
    'inventory': 'Inventario',
    'spare_management': 'Gestione Ricambi',
    'role_management': 'Gestione dei Ruoli',
    'Search for projects, chargers, assignees etc.': 'Cerca progetti, caricatori, assegnatari ecc.'
  }
};

export const t = (key: string): string => {
  const lang = localStorage.getItem('appLanguage') || 'en';
  if (translations[lang]?.[key]) {
    return translations[lang][key];
  }
  if (key && key.includes('_')) {
    return key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
  return key;
};

export const getLang = () => localStorage.getItem('appLanguage') || 'en';
