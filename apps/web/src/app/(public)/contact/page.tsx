import type { Metadata } from 'next';
import { api } from '@/lib/api-client';

export const metadata: Metadata = { title: 'Contact Us' };

export default async function ContactPage() {
  let settings: Record<string, Record<string, unknown>> = {};
  try {
    settings = await api.public.settings();
  } catch { /* defaults */ }

  const contact = settings.contact || {};
  const email = (contact['contact.email'] as string) || '';
  const phone = (contact['contact.phone'] as string) || '';
  const address = (contact['contact.address'] as string) || '';

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Contact Us</h1>
      <p className="mt-2 text-muted-foreground">Get in touch with our institute</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {email && (
          <div className="rounded-lg border p-6">
            <h2 className="font-semibold">Email</h2>
            <a href={`mailto:${email}`} className="mt-2 block text-primary hover:underline">{email}</a>
          </div>
        )}
        {phone && (
          <div className="rounded-lg border p-6">
            <h2 className="font-semibold">Phone</h2>
            <a href={`tel:${phone}`} className="mt-2 block text-primary hover:underline">{phone}</a>
          </div>
        )}
        {address && (
          <div className="rounded-lg border p-6 sm:col-span-2">
            <h2 className="font-semibold">Address</h2>
            <p className="mt-2 text-muted-foreground">{address}</p>
          </div>
        )}
      </div>
    </div>
  );
}
