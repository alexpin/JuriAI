import { UserSettings, TrustedResource } from '../types';

const DEFAULT_SETTINGS: UserSettings = {
  jurisdiction: 'Internacional (Neutro)',
  customSystemPrompt: 'Actúa como un abogado senior pragmático. Prioriza la jurisprudencia reciente y cita siempre las fuentes legales.',
  trustedResources: [],
  profile: {
    name: 'Usuario Invitado',
    firmName: 'Estudio Jurídico Digital',
    title: 'Dr.',
    licenseNumber: '',
    legalMailbox: '',
    avatarUrl: '' // Empty string will use default placeholder
  }
};

const STORAGE_KEY = 'juri_ai_settings_v1';

export const COUNTRIES = [
  "Internacional (Neutro)",
  "Argentina",
  "Bolivia",
  "Brasil",
  "Canadá",
  "Chile",
  "Colombia",
  "Costa Rica",
  "Cuba",
  "Ecuador",
  "El Salvador",
  "España",
  "Estados Unidos",
  "Guatemala",
  "Honduras",
  "México",
  "Nicaragua",
  "Panamá",
  "Paraguay",
  "Perú",
  "República Dominicana",
  "Uruguay",
  "Venezuela"
];

export const getSettings = (): UserSettings => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(stored);
    // Ensure profile exists for migration from older versions
    if (!parsed.profile) {
      return { ...parsed, profile: DEFAULT_SETTINGS.profile };
    }
    return parsed;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: UserSettings): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  // Dispatch a custom event to notify components (like Header) of changes
  window.dispatchEvent(new Event('settings-updated'));
};

export const addTrustedResource = (resource: TrustedResource): UserSettings => {
  const current = getSettings();
  const updated = {
    ...current,
    trustedResources: [...current.trustedResources, resource]
  };
  saveSettings(updated);
  return updated;
};

export const removeTrustedResource = (id: string): UserSettings => {
  const current = getSettings();
  const updated = {
    ...current,
    trustedResources: current.trustedResources.filter(r => r.id !== id)
  };
  saveSettings(updated);
  return updated;
};