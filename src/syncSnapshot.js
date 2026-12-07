// The local copy of the space: every entry seen so far, plus the token to ask
// the Sync API for the next delta. Persisted to localStorage between visits.

const ENTRIES_KEY = 'contentfulEntries';
const SYNC_TOKEN_KEY = 'contentfulSyncToken';

export const EMPTY_SNAPSHOT = { entries: [], syncToken: null };

export function loadSnapshot() {
  try {
    const entries = JSON.parse(window.localStorage.getItem(ENTRIES_KEY) ?? '[]');
    return {
      entries: Array.isArray(entries) ? entries : [],
      syncToken: window.localStorage.getItem(SYNC_TOKEN_KEY),
    };
  } catch {
    // Corrupt or unreadable storage: start over rather than crash the app.
    return EMPTY_SNAPSHOT;
  }
}

export function saveSnapshot({ entries, syncToken }) {
  window.localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  window.localStorage.setItem(SYNC_TOKEN_KEY, syncToken);
}

export function clearSnapshot() {
  window.localStorage.removeItem(ENTRIES_KEY);
  window.localStorage.removeItem(SYNC_TOKEN_KEY);
}

// Apply a delta sync response to the local entries. New or updated entries
// replace any existing entry with the same ID; brand-new ones are appended. Deleted
// entries are removed. Existing entries keep their order.
export function applyDelta(entries, { entries: changed, deletedEntries }) {
  const byId = new Map(entries.map((entry) => [entry.sys.id, entry]));
  for (const entry of changed) byId.set(entry.sys.id, entry);
  for (const deleted of deletedEntries) byId.delete(deleted.sys.id);
  return [...byId.values()];
}
