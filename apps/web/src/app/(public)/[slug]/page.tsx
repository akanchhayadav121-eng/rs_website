import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { api } from '@/lib/api-client';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { slug } = await params;
    const page = await api.public.page(slug);
    return {
      title: page.metaTitle || page.title,
      description: page.metaDescription || undefined,
    };
  } catch {
    return { title: 'Page Not Found' };
  }
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params;

  try {
    const page = await api.public.page(slug);
    const blocks = (page.content?.blocks as Array<{ type: string; text?: string }>) || [];

    return (
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold sm:text-4xl">{page.title}</h1>
        <div className="prose mt-8 max-w-none">
          {blocks.map((block, i) =>
            block.type === 'paragraph' ? <p key={i} className="mb-4 text-muted-foreground">{block.text}</p> : null,
          )}
        </div>
      </article>
    );
  } catch {
    notFound();
  }
}
