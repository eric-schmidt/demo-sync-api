import './EntryList.css';

export default function EntryList({ title, entries }) {
  return (
    <section className="entry-list">
      <h2>
        {title} ({entries.length})
      </h2>
      {entries.length === 0 ? (
        <p>No entries found.</p>
      ) : (
        <ul>
          {entries.map((entry) => (
            <li key={entry.sys.id}>{entry.sys.id}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
