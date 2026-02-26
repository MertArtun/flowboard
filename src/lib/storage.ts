/**
 * localStorage keys used throughout the application
 */
export const STORAGE_KEYS = {
  PROJECTS: 'flowboard-projects',
  BOARDS: 'flowboard-boards',
  COLUMNS: 'flowboard-columns',
  TASKS: 'flowboard-tasks',
  MEMBERS: 'flowboard-members',
  LABELS: 'flowboard-labels',
  ACTIVITIES: 'flowboard-activities',
  SETTINGS: 'flowboard-settings',
  ONBOARDING: 'flowboard-onboarding',
} as const;

/**
 * Check if we're running in a browser environment
 */
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Get an item from localStorage, parsed as JSON
 */
export function getStorageItem<T>(key: string): T | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    const item = window.localStorage.getItem(key);
    if (item === null) {
      return null;
    }
    return JSON.parse(item) as T;
  } catch {
    console.warn(`Failed to parse localStorage item "${key}"`);
    return null;
  }
}

/**
 * Set an item in localStorage as JSON
 */
export function setStorageItem<T>(key: string, value: T): void {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn(`Failed to set localStorage item "${key}"`);
  }
}

/**
 * Remove an item from localStorage
 */
export function removeStorageItem(key: string): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(key);
}

/**
 * Export all FlowBoard data as a JSON string
 */
export function exportAllData(): string {
  if (!isBrowser()) {
    return '{}';
  }

  const data: Record<string, unknown> = {};

  for (const [, value] of Object.entries(STORAGE_KEYS)) {
    const item = getStorageItem<unknown>(value);
    if (item !== null) {
      data[value] = item;
    }
  }

  return JSON.stringify(data, null, 2);
}

/**
 * Import all FlowBoard data from a JSON string
 */
export function importAllData(json: string): void {
  if (!isBrowser()) {
    return;
  }

  try {
    const data = JSON.parse(json) as Record<string, unknown>;

    for (const [key, value] of Object.entries(data)) {
      setStorageItem(key, value);
    }
  } catch {
    console.error('Failed to import data: invalid JSON');
  }
}

/**
 * Clear all FlowBoard data from localStorage
 */
export function clearAllData(): void {
  if (!isBrowser()) {
    return;
  }

  for (const [, value] of Object.entries(STORAGE_KEYS)) {
    removeStorageItem(value);
  }
}
