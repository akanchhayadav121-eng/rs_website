import Link from 'next/link';
import { api } from '@/lib/api-client';

async function getSiteData() {
  try {
    const [settings, menu] = await Promise.all([
      api.public.settings(),
      api.public.menu('header'),
    ]);
    return { settings, menu: menu.items };
  } catch {
    return { settings: {}, menu: [] };
  }
}

export async function PublicHeader() {
  const { settings, menu } = await getSiteData();
  const siteName = (settings.branding?.['branding.siteName'] as string) || 'RS Digital Institute';

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="text-lg font-bold text-primary">
          {siteName}
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {menu.map((item) => (
            <Link key={item.id} href={item.url} className="text-sm font-medium text-muted-foreground hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/login"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Login
        </Link>
      </div>
    </header>
  );
}

export async function PublicFooter() {
  const { settings, menu } = await getSiteData();
  const contact = settings.contact || {};
  const siteName = (settings.branding?.['branding.siteName'] as string) || 'RS Digital Institute';

  let footerMenu: typeof menu = [];
  try {
    const footer = await api.public.menu('footer');
    footerMenu = footer.items;
  } catch { /* empty */ }

  return (
    <footer className="border-t bg-muted/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <h3 className="font-semibold">{siteName}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {(contact['contact.address'] as string) || ''}
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Quick Links</h3>
            <ul className="mt-2 space-y-1">
              {footerMenu.map((item) => (
                <li key={item.id}>
                  <Link href={item.url} className="text-sm text-muted-foreground hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">Contact</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {(contact['contact.email'] as string) || ''}<br />
              {(contact['contact.phone'] as string) || ''}
            </p>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
