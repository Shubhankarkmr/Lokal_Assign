import { MMKV } from 'react-native-mmkv';

let storageInstance;
try {
    storageInstance = new MMKV();
} catch (error) {
    console.warn("MMKV failed to initialize. Using in-memory fallback.", error);
    storageInstance = {
        set: () => {},
        getString: () => undefined,
        getNumber: () => undefined,
        getBoolean: () => undefined,
        delete: () => {},
        clearAll: () => {},
        contains: () => false,
        getAllKeys: () => [],
        addOnValueChangedListener: () => ({ remove: () => {} }),
    } as unknown as MMKV;
}

export const storage = storageInstance;

export const KEYS = {
  SEARCH_HISTORY: 'search_history',
  LAST_PLAYED_QUEUE: 'last_played_queue',
  LAST_PLAYED_INDEX: 'last_played_index',
  FAVORITES: 'favorites',
};
