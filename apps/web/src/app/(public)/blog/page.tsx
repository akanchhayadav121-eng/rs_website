import Link from 'next/link';
import { api } from '@/lib/api-client';

export default async function BlogPage() {
  let posts: Awaited<ReturnType<typeof api.publicContent.blog>> = [];
  try {
    posts = await api.publicContent.blog();
  } catch { /* empty */ }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Blog</h1>
      <p className="mt-2 text-muted-foreground">News and updates from our institute</p>
      {posts.length === 0 ? (
        <p className="mt-12 text-center text-muted-foreground">Blog posts will appear here.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="rounded-lg border p-6 transition-shadow hover:shadow-md">
              {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="mb-4 h-40 w-full rounded object-cover" loading="lazy" />}
              <h3 className="font-semibold">{post.title}</h3>
              {post.excerpt && <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{post.excerpt}</p>}
              {post.publishedAt && <time className="mt-3 block text-xs text-muted-foreground">{new Date(post.publishedAt).toLocaleDateString()}</time>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
