import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api-client';

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let post: Awaited<ReturnType<typeof api.publicContent.blogPost>> | null = null;
  try {
    post = await api.publicContent.blogPost(slug);
  } catch { /* not found */ }

  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/blog" className="text-sm text-muted-foreground hover:underline">← Back to Blog</Link>
      <h1 className="mt-4 text-3xl font-bold">{post.title}</h1>
      {post.publishedAt && (
        <p className="mt-2 text-sm text-muted-foreground">
          {post.author && `${post.author} · `}{new Date(post.publishedAt).toLocaleDateString()}
        </p>
      )}
      {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="mt-6 w-full rounded-lg" />}
      <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert whitespace-pre-wrap">{post.content}</div>
    </article>
  );
}
