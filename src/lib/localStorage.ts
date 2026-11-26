import { INITIAL_STOCKS, INITIAL_ORDERS, INITIAL_REALIZED_PNL } from '../data/seedData';

export const STORAGE_KEYS = {
  STOCKS: 'mobile_stocks_v1',
  ORDERS: 'mobile_orders_v1',
  PNL: 'mobile_realized_pnl_v1',
} as const;

export function getStorageData<T>(key: string, defaultSeed: T[]): T[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaultSeed;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      window.localStorage.setItem(key, JSON.stringify(defaultSeed));
      return defaultSeed;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.setItem(key, JSON.stringify(defaultSeed));
      return defaultSeed;
    }

    return parsed as T[];
  } catch (error) {
    console.warn(`[localStorage] Error reading key "${key}", resetting to default seed:`, error);
    try {
      window.localStorage.setItem(key, JSON.stringify(defaultSeed));
    } catch (writeError) {
      console.warn(`[localStorage] Failed to write fallback seed for key "${key}":`, writeError);
    }
    return defaultSeed;
  }
}

export function setStorageData<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn(`[localStorage] Error writing key "${key}":`, error);
  }
}

export function resetAllStorage(): void {
  setStorageData(STORAGE_KEYS.STOCKS, INITIAL_STOCKS);
  setStorageData(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  setStorageData(STORAGE_KEYS.PNL, INITIAL_REALIZED_PNL);
}
