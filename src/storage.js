// One key for the whole list keeps reads and writes atomic in localStorage.
const STORAGE_KEY = 'copilot-sandbox.todos';

export function loadItems(storage = globalThis.localStorage) {
  try {
    return JSON.parse(storage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    // Corrupted data should not lock the user out of the app, so start empty.
    return [];
  }
}

export function saveItems(items, storage = globalThis.localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(items));
}
