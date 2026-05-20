const STORAGE_KEY = 'assetalert.acknowledgedBy';

export function getSavedAcknowledgedBy(): string {
  try {
    return sessionStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveAcknowledgedBy(name: string): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, name.trim());
  } catch {
    // ignore quota / private mode
  }
}
