import Link from 'next/link';
import { api } from '@/lib/api-client';

export default async function EventsPage() {
  let events: Awaited<ReturnType<typeof api.publicContent.events>> = [];
  try {
    events = await api.publicContent.events();
  } catch { /* empty */ }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Events</h1>
      <p className="mt-2 text-muted-foreground">Upcoming and past institute events</p>
      {events.length === 0 ? (
        <p className="mt-12 text-center text-muted-foreground">Events will appear here.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {events.map((event) => (
            <Link key={event.id} href={`/events/${event.slug}`} className="block rounded-lg border p-6 transition-shadow hover:shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold">{event.title}</h3>
                  {event.description && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{event.description}</p>}
                  {event.location && <p className="mt-2 text-sm">{event.location}</p>}
                </div>
                <time className="text-sm text-muted-foreground">{new Date(event.startDate).toLocaleDateString()}</time>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
