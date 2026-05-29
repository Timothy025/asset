import dayjs from 'dayjs';

export interface SNEditHistoryItem {
  originalSN: string;
  currentSN: string;
  editedBy: string;
  timestamp: string;
  previousValues: string[];
  reason?: string;
}

export interface LifecycleEvent {
  type: 'Installed' | 'Uninstalled' | 'Serviced' | 'Moved to Inventory' | 'Serial Edited';
  timestamp: string;
  cpid?: string;
  title?: string;
  description?: string;
}

const STORAGE_KEYS = {
  SERIAL_MAPPINGS: 'r_one_sn_mappings', // Record<originalSN, currentSN>
  REVERSE_MAPPINGS: 'r_one_sn_reverse_mappings', // Record<currentSN, originalSN>
  EDIT_HISTORY: 'r_one_sn_edit_history', // Record<originalSN, SNEditHistoryItem>
  LIFECYCLE_LOGS: 'r_one_sn_lifecycle_logs', // Record<originalSN, LifecycleEvent[]>
  CURRENT_ROLE: 'r_one_current_role'
};

export const inventoryStore = {
  // Role helper
  getCurrentRole(): string {
    const role = localStorage.getItem(STORAGE_KEYS.CURRENT_ROLE);
    return role || 'Business Admin'; // Default high privilege role
  },

  setCurrentRole(role: string): void {
    localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, role);
  },

  // Role permissions
  canEditSN(role: string): boolean {
    const allowedRoles = ['Super Admin', 'Admin', 'Business Admin', 'Station Manager', 'Manager'];
    return allowedRoles.includes(role);
  },

  // Resolve current serial number from original
  getCurrentSN(originalSN: string): string {
    try {
      const mappingsStr = localStorage.getItem(STORAGE_KEYS.SERIAL_MAPPINGS);
      if (mappingsStr) {
        const mappings = JSON.parse(mappingsStr);
        return mappings[originalSN] || originalSN;
      }
    } catch (e) {
      console.error('Error reading serial mappings', e);
    }
    return originalSN;
  },

  // Resolve original serial number from edited
  getOriginalSN(currentSN: string): string {
    try {
      const mappingsStr = localStorage.getItem(STORAGE_KEYS.REVERSE_MAPPINGS);
      if (mappingsStr) {
        const mappings = JSON.parse(mappingsStr);
        return mappings[currentSN] || currentSN;
      }
    } catch (e) {
      console.error('Error reading reverse mappings', e);
    }
    return currentSN;
  },

  // Add a new serial number edit
  addSNEdit(originalSN: string, newSN: string, userRole: string, reason?: string): boolean {
    if (!newSN || newSN.trim() === '') return false;
    const cleanNewSN = newSN.trim();
    const cleanOriginalSN = originalSN.trim();

    try {
      // 1. Mappings
      const mappingsStr = localStorage.getItem(STORAGE_KEYS.SERIAL_MAPPINGS) || '{}';
      const mappings = JSON.parse(mappingsStr);
      const oldCurrentSN = mappings[cleanOriginalSN] || cleanOriginalSN;

      // If no actual change, skip
      if (oldCurrentSN === cleanNewSN) return true;

      mappings[cleanOriginalSN] = cleanNewSN;
      localStorage.setItem(STORAGE_KEYS.SERIAL_MAPPINGS, JSON.stringify(mappings));

      // 2. Reverse mappings
      const revMappingsStr = localStorage.getItem(STORAGE_KEYS.REVERSE_MAPPINGS) || '{}';
      const revMappings = JSON.parse(revMappingsStr);
      // Clean old reverse mapping if exists
      if (revMappings[oldCurrentSN]) {
        delete revMappings[oldCurrentSN];
      }
      revMappings[cleanNewSN] = cleanOriginalSN;
      localStorage.setItem(STORAGE_KEYS.REVERSE_MAPPINGS, JSON.stringify(revMappings));

      // 3. Edit History log
      const historyStr = localStorage.getItem(STORAGE_KEYS.EDIT_HISTORY) || '{}';
      const history = JSON.parse(historyStr);

      const previousValues: string[] = history[cleanOriginalSN]?.previousValues || [];
      if (!previousValues.includes(oldCurrentSN)) {
        previousValues.push(oldCurrentSN);
      }

      const historyItem: SNEditHistoryItem = {
        originalSN: cleanOriginalSN,
        currentSN: cleanNewSN,
        editedBy: userRole,
        timestamp: new Date().toISOString(),
        previousValues,
        reason: reason?.trim() || 'No reason provided'
      };

      history[cleanOriginalSN] = historyItem;
      localStorage.setItem(STORAGE_KEYS.EDIT_HISTORY, JSON.stringify(history));

      // 4. Lifecycle Event logger
      const lifecycleEvent: LifecycleEvent = {
        type: 'Serial Edited',
        timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        title: 'Serial Number Edited',
        description: `Serial number edited from "${oldCurrentSN}" to "${cleanNewSN}" by ${userRole}. Reason: ${reason || 'No reason provided'}`
      };
      this.addLifecycleEvent(cleanOriginalSN, lifecycleEvent);

      return true;
    } catch (e) {
      console.error('Error writing SN edit', e);
      return false;
    }
  },

  // Get edit record for a single serial
  getSNEditRecord(originalSN: string): SNEditHistoryItem | null {
    try {
      const historyStr = localStorage.getItem(STORAGE_KEYS.EDIT_HISTORY);
      if (historyStr) {
        const history = JSON.parse(historyStr);
        return history[originalSN] || null;
      }
    } catch (e) {
      console.error('Error fetching edit record', e);
    }
    return null;
  },

  // Get global list of edited serials (for the page legend details list!)
  getSNEditHistory(): SNEditHistoryItem[] {
    try {
      const historyStr = localStorage.getItem(STORAGE_KEYS.EDIT_HISTORY);
      if (historyStr) {
        const history = JSON.parse(historyStr);
        return Object.values(history);
      }
    } catch (e) {
      console.error('Error fetching edit history list', e);
    }
    return [];
  },

  // Lifecycle logs helpers
  getLifecycleEvents(originalSN: string): LifecycleEvent[] {
    try {
      const logsStr = localStorage.getItem(STORAGE_KEYS.LIFECYCLE_LOGS);
      if (logsStr) {
        const logs = JSON.parse(logsStr);
        return logs[originalSN] || [];
      }
    } catch (e) {
      console.error('Error fetching lifecycle events', e);
    }
    return [];
  },

  addLifecycleEvent(originalSN: string, event: LifecycleEvent): void {
    try {
      const logsStr = localStorage.getItem(STORAGE_KEYS.LIFECYCLE_LOGS) || '{}';
      const logs = JSON.parse(logsStr);

      const chargerEvents: LifecycleEvent[] = logs[originalSN] || [];
      chargerEvents.unshift(event); // Put newest event first

      logs[originalSN] = chargerEvents;
      localStorage.setItem(STORAGE_KEYS.LIFECYCLE_LOGS, JSON.stringify(logs));
    } catch (e) {
      console.error('Error adding lifecycle event', e);
    }
  }
};
