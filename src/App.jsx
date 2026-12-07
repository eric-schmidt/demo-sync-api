import { useState } from 'react';
import { client, missingEnvVars } from './contentfulClient';
import EntryList from './EntryList';
import { EMPTY_SNAPSHOT, applyDelta, clearSnapshot, loadSnapshot, saveSnapshot } from './syncSnapshot';

const NO_CHANGES = { entries: [], deletedEntries: [] };

export default function App() {
  const [snapshot, setSnapshot] = useState(loadSnapshot);
  // What the most recent sync changed, shown in its own sections.
  const [lastChanges, setLastChanges] = useState(NO_CHANGES);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState(null);

  if (!client) {
    return <MissingConfig names={missingEnvVars} />;
  }

  async function sync(query) {
    setIsSyncing(true);
    setError(null);
    try {
      return await client.sync(query);
    } catch (err) {
      setError(`Sync failed: ${err.message}`);
      return null;
    } finally {
      setIsSyncing(false);
    }
  }

  function commit(nextSnapshot, changes) {
    saveSnapshot(nextSnapshot);
    setSnapshot(nextSnapshot);
    setLastChanges(changes);
  }

  // Initial sync: transfers every entry, but no deletions, so it is meant for a
  // client with no local content.
  async function handleGetAll() {
    const response = await sync({ initial: true });
    if (!response) return;
    commit({ entries: response.entries, syncToken: response.nextSyncToken }, NO_CHANGES);
  }

  // Delta sync: only what changed since the stored token, including deletions.
  async function handleGetUpdates() {
    const response = await sync({ nextSyncToken: snapshot.syncToken });
    if (!response) return;
    commit(
      { entries: applyDelta(snapshot.entries, response), syncToken: response.nextSyncToken },
      { entries: response.entries, deletedEntries: response.deletedEntries }
    );
  }

  function handleClear() {
    clearSnapshot();
    setSnapshot(EMPTY_SNAPSHOT);
    setLastChanges(NO_CHANGES);
    setError(null);
  }

  return (
    <main className="app">
      <h1>Sync API Demo</h1>
      <div className="actions">
        <button type="button" onClick={handleGetAll} disabled={isSyncing}>
          Get All Entries
        </button>
        <button type="button" onClick={handleGetUpdates} disabled={isSyncing || !snapshot.syncToken}>
          Get Updated Entries
        </button>
        <button type="button" onClick={handleClear} disabled={isSyncing}>
          Clear All Entries
        </button>
      </div>
      <p aria-live="polite">{isSyncing ? 'Syncing…' : null}</p>
      {error ? (
        <p className="notice" role="alert">
          {error}
        </p>
      ) : null}
      <EntryList title="All Entries" entries={snapshot.entries} />
      <EntryList title="Entries Added/Updated" entries={lastChanges.entries} />
      <EntryList title="Entries Removed" entries={lastChanges.deletedEntries} />
    </main>
  );
}

function MissingConfig({ names }) {
  return (
    <main className="app">
      <h1>Sync API Demo</h1>
      <p className="notice" role="alert">
        Missing environment variables: {names.join(', ')}. Copy <code>.env.example</code> to <code>.env</code>, fill it
        in, and restart the dev server.
      </p>
    </main>
  );
}
