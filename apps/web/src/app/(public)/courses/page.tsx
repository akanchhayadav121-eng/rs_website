import type { Metadata } from 'next';
import Link from 'next/link';
import { api } from '@/lib/api-client';

export const metadata: Metadata = { title: 'Courses' };

export default async function CoursesPage() {
  let courses: Awaited<ReturnType<typeof api.public.courses>> = [];
  try {
    courses = await api.public.courses();
  } catch { /* empty */ }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Our Courses</h1>
      <p className="mt-2 text-muted-foreground">Explore programs offered at our institute</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Link key={course.id} href={`/courses/${course.slug}`} className="rounded-lg border bg-card p-6 shadow-sm hover:shadow-md">
            <h2 className="font-semibold">{course.name}</h2>
            {course.description && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{course.description}</p>}
            <div className="mt-4 flex items-center justify-between text-sm">
              {course.duration && <span>{course.duration}</span>}
              {course.fee != null && <span className="font-medium">₹{Number(course.fee).toLocaleString()}</span>}
            </div>
          </Link>
        ))}
        {courses.length === 0 && <p className="col-span-full text-muted-foreground">No courses available yet.</p>}
      </div>
    </div>
  );
}
