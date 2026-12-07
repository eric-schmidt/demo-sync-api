import { describe, expect, it } from 'vitest';
import { applyDelta, clearSnapshot, loadSnapshot, saveSnapshot } from './syncSnapshot';

const entry = (id, title = id) => ({ sys: { id }, fields: { title } });

describe('applyDelta', () => {
  it('updates existing entries in place and appends new ones', () => {
    const local = [entry('a'), entry('b')];
    const result = applyDelta(local, { entries: [entry('b', 'B2'), entry('c')], deletedEntries: [] });

    expect(result.map((e) => e.sys.id)).toEqual(['a', 'b', 'c']);
    expect(result[1].fields.title).toBe('B2');
  });

  it('removes deleted entries', () => {
    const result = applyDelta([entry('a'), entry('b')], { entries: [], deletedEntries: [{ sys: { id: 'a' } }] });

    expect(result.map((e) => e.sys.id)).toEqual(['b']);
  });

  it('keeps additions when the same delta also has deletions', () => {
    const result = applyDelta([entry('a'), entry('b')], {
      entries: [entry('c')],
      deletedEntries: [{ sys: { id: 'a' } }],
    });

    expect(result.map((e) => e.sys.id)).toEqual(['b', 'c']);
  });

  it('does not mutate the input array', () => {
    const local = [entry('a')];
    applyDelta(local, { entries: [entry('a', 'changed')], deletedEntries: [] });

    expect(local[0].fields.title).toBe('a');
  });
});

describe('snapshot storage', () => {
  it('round-trips through localStorage', () => {
    saveSnapshot({ entries: [entry('a')], syncToken: 'token-1' });

    expect(loadSnapshot()).toEqual({ entries: [entry('a')], syncToken: 'token-1' });
  });

  it('starts empty when storage is cleared or corrupt', () => {
    clearSnapshot();
    expect(loadSnapshot()).toEqual({ entries: [], syncToken: null });

    window.localStorage.setItem('contentfulEntries', '{not json');
    expect(loadSnapshot()).toEqual({ entries: [], syncToken: null });
  });
});
