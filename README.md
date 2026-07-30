# Contentful Sync API Demo

An example app for visualizing how Contentful's [Sync API](https://www.contentful.com/developers/docs/concepts/sync/) operates. This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## How It Works

The primary entry point for this app is `./src/App.js`. This app uses the Contentful JavaScript SDK (`contentful.createClient`) to keep a local snapshot of a space's entries in `localStorage`, demonstrating delta-based synchronization.

**State and persistence**

- `allEntries` is hydrated from `localStorage.contentfulEntries` on mount, and a `useEffect` writes it back whenever it changes.
- `updatedEntries` and `deletedEntries` track what changed on the most recent sync so they can be rendered in their own sections.

**Three buttons, three flows**

1. **Get All Entries** → calls `client.sync({ initial: true, resolveLinks: false })`. Per the Sync API docs, `initial: true` should only be used when the client has no local content — it transfers all entries but does not include deletions. The response is passed through `stringifySafe()` to flatten circular references, and the returned `nextSyncToken` is stored in `localStorage` for future delta calls.
2. **Get Updated Entries** → calls `client.sync({ nextSyncToken })` to fetch only the delta since the last sync. The response returns `entries` (new/updated) and `deletedEntries` (metadata-only `DeletedEntry` objects containing just `sys` data). The handler:
   - Merges `response.entries` into `allEntries`, updating in place by `sys.id` or appending when new.
   - Filters `allEntries` to drop anything whose `sys.id` appears in `response.deletedEntries`.
   - Stores the fresh `nextSyncToken` returned with each sync response.
3. **Clear All Entries** → resets React state and removes both `localStorage` keys, returning the demo to a "no local content" state so the initial sync flow can be run again.

The UI then renders three `<EntryList>` sections: the full local set, the most recently added/updated entries, and the most recently deleted entries.

## Using This Demo

**Note: this is best tested using a space with minimal entries, as it will print out a list of all entries for the space in order to illustrate how they are added/removed when syncing. If you use this on a space with tons of entires, it will be harder to see the addition/deletion demonstration.**

1. Copy the `.env.example` file, rename to `.env`, and populate with your Contentful Space ID and Contentful Delivery API key.
2. Run `npm install` to install the dependencies.
3. Run `npm run start`, which should open http://localhost:3000 in a new browser window.
4. Navigate to http://localhost:3000 and click on the `Get All Entries` button, which should populate the `All Entries` box with all current entries on the space. You should also be able to confirm via your browser's dev tools that these entries are now being stored in localStorage (along with a sync token).
5. Navigate back to your Contentful Space and add a couple new entries.
6. Navigate back to http://localhost:3000 and click `Get Updated Entries`, which should append the updated entires to the main list, show which ones are updated under `Entries Added/Updated`, and update the localStorage variable.
7. Update and/or delete some entries within your Contentful Space and then navigate back to http://localhost:3000 and click on `Get Updated Entries` once more. You should see that entries are added/removed as needed, and localStorage should be updated to reflect this as well.
8. Clicking `Clear All Entries` will clear your state and localStorage variables so that you can start the demo from scratch.
