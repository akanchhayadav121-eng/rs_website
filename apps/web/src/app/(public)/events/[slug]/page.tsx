import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api-client';

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let event: Awaited<ReturnType<typeof api.publicContent.event>> | null = null;
  try {
    event = await api.publicContent.event(slug);
  } catch { /* not found */ }

  if (!event) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/events" className="text-sm text-muted-foreground hover:underline">← Back to Events</Link>
      <h1 className="mt-4 text-3xl font-bold">{event.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {new Date(event.startDate).toLocaleString()}
        {event.endDate && ` – ${new Date(event.endDate).toLocaleString()}`}
      </p>
      {event.location && <p className="mt-1 text-sm">{event.location}</p>}
      {event.imageUrl && <img src={event.imageUrl} alt={event.title} className="mt-6 w-full rounded-lg" />}
      {event.description && <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert whitespace-pre-wrap">{event.description}</div>}
    </article>
  );
}
