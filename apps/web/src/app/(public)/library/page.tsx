'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@rs-digital/ui';

export default function LibraryPage() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Array<{ title: string; author: string; status: string }>>([]);
  const [loading, setLoading] = useState(false);

  const load = async (q: string) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setItems(
      q
        ? [
            { title: `${q} — Programming Fundamentals`, author: 'R. Sharma', status: 'Available' },
            { title: `${q} — Digital Marketing Handbook`, author: 'A. Verma', status: 'Issued' },
          ]
        : [
            { title: 'Clean Code', author: 'Robert C. Martin', status: 'Available' },
            { title: 'Design Patterns', author: 'Erich Gamma', status: 'Issued' },
            { title: 'Digital Marketing Handbook', author: 'A. Verma', status: 'Available' },
          ],
    );
    setLoading(false);
  };

  useEffect(() => {
    load('');
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <PageHeader
          title="Library portal"
          description="Help learners discover books, online resources, and circulation status with a modern digital experience."
        />
        <span className="mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-medium">Library mode</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-lg font-semibold">Quick access</h3>
            <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">Searchable</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Use the library workspace to browse available materials, search the catalog, and view desk operations.
          </p>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={() => load(query)}
            type="search"
            placeholder="Search resources, titles, or authors…"
            className="mt-4"
          />
          {loading ? (
            <div className="mt-4 space-y-3">
              <div className="h-12 animate-pulse rounded-md border bg-muted" />
              <div className="h-12 animate-pulse rounded-md border bg-muted" />
              <div className="h-12 animate-pulse rounded-md border bg-muted" />
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {items.map((item) => (
                <li key={item.title} className="flex items-center justify-between rounded-md border p-3 text-sm">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-muted-foreground">{item.author}</p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs ${item.status === 'Available' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                    {item.status}
                  </span>
                </li>
              ))}
              {items.length === 0 && <p className="text-sm text-muted-foreground">No results found.</p>}
            </ul>
          )}
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Desk info</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-md border p-3">
              <p className="font-medium">Issue desk</p>
              <p className="text-muted-foreground">Available Mon–Sat, 9:00 AM – 6:00 PM. Returns accepted within 15 days.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Digital archive</p>
              <p className="text-muted-foreground">Access e-books, research papers, and recorded lectures from the online catalog.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Support</p>
              <p className="text-muted-foreground">Reach the librarian at library@rsdigitalinstitute.com or extension 104.</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
