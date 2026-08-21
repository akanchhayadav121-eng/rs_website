import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { api } from '@/lib/api-client';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { slug } = await params;
    const course = await api.public.courses().then((courses) => courses.find((c) => c.slug === slug));
    return { title: course?.name || 'Course' };
  } catch {
    return { title: 'Course' };
  }
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;

  let course: Awaited<ReturnType<typeof api.public.courses>>[number] | undefined;
  try {
    const courses = await api.public.courses();
    course = courses.find((c) => c.slug === slug);
  } catch { /* empty */ }

  if (!course) notFound();

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {course.imageUrl && (
        <img src={course.imageUrl} alt={course.name} className="mb-8 h-64 w-full rounded-lg object-cover" loading="lazy" />
      )}
      <h1 className="text-3xl font-bold sm:text-4xl">{course.name}</h1>
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
        {course.duration && <span>Duration: {course.duration}</span>}
        {course.fee != null && <span className="font-medium text-foreground">Fee: ₹{Number(course.fee).toLocaleString()}</span>}
      </div>
      {course.description && (
        <p className="mt-8 leading-relaxed text-muted-foreground">{course.description}</p>
      )}
    </article>
  );
}
