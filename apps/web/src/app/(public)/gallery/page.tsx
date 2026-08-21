import { api } from '@/lib/api-client';

export default async function GalleryPage() {
  let items: Awaited<ReturnType<typeof api.publicContent.gallery>> = [];
  try {
    items = await api.publicContent.gallery();
  } catch { /* empty */ }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Gallery</h1>
      <p className="mt-2 text-muted-foreground">Photos and highlights from our institute</p>
      {items.length === 0 ? (
        <p className="mt-12 text-center text-muted-foreground">Gallery items will appear here.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure key={item.id} className="overflow-hidden rounded-lg border">
              <img src={item.imageUrl} alt={item.title} className="h-56 w-full object-cover" loading="lazy" />
              <figcaption className="p-4">
                <h3 className="font-semibold">{item.title}</h3>
                {item.description && <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
