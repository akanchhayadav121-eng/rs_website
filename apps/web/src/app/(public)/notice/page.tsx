import { api } from '@/lib/api-client';
import { PageHeader } from '@rs-digital/ui';

export const metadata = { title: 'Notices' };

export default async function NoticePage() {
  type Notice = { id: string; text: string };
  let notices: Notice[] = [];
  try {
    const page = await api.public.page('notice');
    const blocks = (page.content?.blocks as Array<{ type: string; text?: string }>) || [];
    notices = blocks
      .filter((b) => b.type === 'paragraph' && b.text)
      .map((b, i) => ({ id: String(i), text: b.text! }));
  } catch {
    notices = [];
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <PageHeader
          title="Notices"
          description="Publish institute updates, exam reminders, and operational notes in a single channel."
        />
        <span className="mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-medium">Announcements</span>
      </div>

      <div className="rounded-lg border bg-card p-6 shadow-sm">
        {notices.length === 0 ? (
          <p className="text-sm text-muted-foreground">No public notice is currently available.</p>
        ) : (
          <ul className="space-y-4">
            {notices.map((notice) => (
              <li key={notice.id} className="rounded-md border p-4 text-sm">
                {notice.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
