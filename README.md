# Contentful Sync API Demo

An example app for visualizing how Contentful's [Sync API](https://www.contentful.com/developers/docs/concepts/sync/) operates. Built with React 19 and [Vite](https://vite.dev/), using the [Contentful JavaScript SDK](https://github.com/contentful/contentful.js) (v11).

## How It Works

The app keeps a local snapshot of a space's entries in `localStorage` and keeps it current with delta-based synchronization.

**Files**

- `src/contentfulClient.js` creates the Delivery API client from environment variables. It uses `client.withoutLinkResolution`, because the Sync API does not resolve links. That keeps responses as plain JSON that can be stored as-is.
- `src/syncSnapshot.js` holds the local snapshot logic: loading and saving `localStorage`, plus `applyDelta()`, a pure function that merges a delta response into the local entries.
- `src/App.jsx` wires the three buttons to the Sync API and renders the results.
- `src/EntryList.jsx` renders one list of entry IDs.

**State and persistence**

- The snapshot (`entries` plus the `nextSyncToken`) is read from `localStorage` once on mount. It is written back in the same handler that receives each sync response, so the entries and token never drift apart.
- The entries added/updated and removed by the most recent sync are kept separately, so they can be rendered in their own sections.

**Three buttons, three flows**

1. **Get All Entries** → calls `client.sync({ initial: true })`. Per the Sync API docs, `initial: true` should only be used when the client has no local content: it transfers all entries but includes no deletions. The returned `nextSyncToken` is stored for future delta calls.
2. **Get Updated Entries** → calls `client.sync({ nextSyncToken })` to fetch only the delta since the last sync. The response returns `entries` (new or updated) and `deletedEntries` (metadata-only `DeletedEntry` objects that carry only `sys` data). `applyDelta()` replaces updated entries in place by `sys.id`, appends new ones, and drops deleted ones. The button is disabled until an initial sync has produced a token.
3. **Clear All Entries** → resets state and removes both `localStorage` keys, returning the demo to a "no local content" state so the initial sync flow can be run again.

## Using This Demo

**Note: this is best tested using a space with minimal entries. The app prints a list of every entry in the space to show how entries are added and removed when syncing. On a space with many entries, the additions and deletions are harder to see.**

Requires Node.js 22.12 or later (see `.nvmrc`).

1. Copy `.env.example` to `.env` and fill in your Contentful Space ID, environment ID (defaults to `master`), and Content Delivery API token:

   ```
   VITE_SPACE_ID=
   VITE_ENVIRONMENT_ID=master
   VITE_CDA_TOKEN=
   ```

   Vite embeds `VITE_*` variables in the browser bundle. Use a Delivery API token only, never a Management API token.

2. Run `npm install` to install the dependencies.
3. Run `npm start`, which opens http://localhost:3000 in a new browser window.
4. Click **Get All Entries**. The **All Entries** box fills with every current entry in the space. Your browser's dev tools should show the entries and a sync token stored in `localStorage`.
5. Go back to your Contentful space and add a couple of new entries.
6. Return to http://localhost:3000 and click **Get Updated Entries**. The new entries are appended to the main list and listed under **Entries Added/Updated**, and `localStorage` is updated.
7. Update or delete some entries in your Contentful space, then click **Get Updated Entries** again. Entries are added or removed as needed, and `localStorage` is updated to match.
8. Click **Clear All Entries** to clear state and `localStorage` and start the demo from scratch.

## Scripts

- `npm start` (or `npm run dev`) starts the dev server.
- `npm run build` creates a production build in `dist/`, and `npm run preview` serves it.
- `npm test` runs the Vitest suite.
- `npm run lint` runs ESLint.
