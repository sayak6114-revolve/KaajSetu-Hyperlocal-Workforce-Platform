import type { LanguageCode } from "./types";
import { isSupportedLanguage, LANGUAGE_STORAGE_KEY } from "./i18n";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function readStoredLanguage(storage?: StorageLike | null): LanguageCode | null {
  if (!storage) return null;
  try {
    const val = storage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupportedLanguage(val) ? val : null;
  } catch {
    return null;
  }
}

export function resolveInitialLanguage(params: {
  storage?: StorageLike | null;
  profileLanguage?: unknown;
  cookieLanguage?: unknown;
  fallback?: LanguageCode;
}): LanguageCode {
  const fromStorage = readStoredLanguage(params.storage);
  if (fromStorage) return fromStorage;
  if (isSupportedLanguage(params.profileLanguage)) return params.profileLanguage;
  if (isSupportedLanguage(params.cookieLanguage)) return params.cookieLanguage;
  return params.fallback ?? "en";
}

export function writeStoredLanguage(lang: LanguageCode, storage?: StorageLike | null): void {
  if (!storage) return;
  try {
    storage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
