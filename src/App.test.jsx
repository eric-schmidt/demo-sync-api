import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import App from './App';
import { client } from './contentfulClient';

vi.mock('./contentfulClient', () => ({
  client: { sync: vi.fn() },
  missingEnvVars: [],
}));

const entry = (id) => ({ sys: { id } });

const listItems = (title) =>
  within(screen.getByRole('heading', { name: new RegExp(`^${title}`) }).closest('section'))
    .queryAllByRole('listitem')
    .map((li) => li.textContent);

beforeEach(() => {
  client.sync.mockReset();
});

test('runs an initial sync, then applies a delta with additions and deletions', async () => {
  const user = userEvent.setup();
  client.sync
    .mockResolvedValueOnce({ entries: [entry('a'), entry('b')], deletedEntries: [], nextSyncToken: 't1' })
    .mockResolvedValueOnce({ entries: [entry('c')], deletedEntries: [entry('a')], nextSyncToken: 't2' });

  render(<App />);
  expect(screen.getByRole('button', { name: 'Get Updated Entries' })).toBeDisabled();

  await user.click(screen.getByRole('button', { name: 'Get All Entries' }));
  expect(client.sync).toHaveBeenLastCalledWith({ initial: true });
  expect(listItems('All Entries')).toEqual(['a', 'b']);

  await user.click(screen.getByRole('button', { name: 'Get Updated Entries' }));
  expect(client.sync).toHaveBeenLastCalledWith({ nextSyncToken: 't1' });
  expect(listItems('All Entries')).toEqual(['b', 'c']);
  expect(listItems('Entries Added/Updated')).toEqual(['c']);
  expect(listItems('Entries Removed')).toEqual(['a']);
  expect(window.localStorage.getItem('contentfulSyncToken')).toBe('t2');
});

test('shows an error when a sync fails', async () => {
  const user = userEvent.setup();
  client.sync.mockRejectedValueOnce(new Error('Unauthorized'));

  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Get All Entries' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Sync failed: Unauthorized');
});

test('clear resets the local snapshot', async () => {
  const user = userEvent.setup();
  client.sync.mockResolvedValueOnce({ entries: [entry('a')], deletedEntries: [], nextSyncToken: 't1' });

  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Get All Entries' }));
  await user.click(screen.getByRole('button', { name: 'Clear All Entries' }));

  expect(listItems('All Entries')).toEqual([]);
  expect(window.localStorage.getItem('contentfulEntries')).toBeNull();
});
