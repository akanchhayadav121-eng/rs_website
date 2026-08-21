import Link from 'next/link';
import { api } from '@/lib/api-client';

const defaultHighlights = [
  { label: 'Courses', value: '25+' },
  { label: 'Students mentored', value: '12k+' },
  { label: 'Success rate', value: '98%' },
  { label: 'Industry partners', value: '40+' },
];

const defaultFacilities = [
  'Digital Library with e-learning resources',
  'Modern computer lab with latest workstations',
  'Career guidance and placement support',
  'Smart classrooms and project labs',
  'Training in digital skills and software tools',
  'Student support and mentoring services',
];

const defaultValues = [
  'Practical learning first',
  'Affordable quality education',
  'Student discipline and growth',
  'Innovation with responsibility',
  'Career-focused outcomes',
];

const defaultTestimonials = [
  {
    name: 'Aditi Sharma',
    course: 'Digital Marketing',
    quote: 'The institute gave me the right mix of practical training, mentoring, and confidence to start my career.',
  },
  {
    name: 'Rahul Verma',
    course: 'Web Development',
    quote: 'The project-based learning and teacher guidance made the transition from learner to job-ready candidate easy.',
  },
  {
    name: 'Neha Singh',
    course: 'Computer Applications',
    quote: 'The classes are structured, supportive, and accessible. I felt confident in both theory and hands-on practice.',
  },
];

const defaultLeadership = [
  {
    name: 'Dr. R. S. Sharma',
    role: 'Founder & Chairman',
    summary: 'A visionary educator committed to empowering students with digital skills and practical confidence.',
  },
  {
    name: 'Mr. Arvind Singh',
    role: 'Director',
    summary: 'Leads academic operations, student success, and professional training initiatives across the institute.',
  },
  {
    name: 'Ms. Pooja Gupta',
    role: 'Academic Mentor',
    summary: 'Guides students toward outcomes that combine skills, discipline, and career readiness.',
  },
];

const defaultServices = [
  'Career counselling and admission guidance',
  'Course guidance and fee consultation',
  'Student support and attendance tracking',
  'Library membership and study resources',
  'Examination and result support',
  'Visitor and lead management assistance',
];

export default async function HomePage() {
  let settings: Record<string, Record<string, unknown>> = {};
  let banners: Awaited<ReturnType<typeof api.public.banners>> = [];
  let courses: Awaited<ReturnType<typeof api.public.courses>> = [];
  let gallery: Awaited<ReturnType<typeof api.publicContent.gallery>> = [];
  let events: Awaited<ReturnType<typeof api.publicContent.events>> = [];

  try {
    [settings, banners, courses, gallery, events] = await Promise.all([
      api.public.settings(),
      api.public.banners(),
      api.public.courses(),
      api.publicContent.gallery(),
      api.publicContent.events(),
    ]);
  } catch {
    // Fallback to branded content when CMS is unavailable.
  }

  const branding = settings.branding || {};
  const contact = settings.contact || {};
  const siteName = (branding['branding.siteName'] as string) || 'RS Digital Institute';
  const tagline = (branding['branding.tagline'] as string) || 'Empowering students with practical digital and professional learning.';
  const address = (contact['contact.address'] as string) || 'Campus Road, Near City Center, Uttar Pradesh';
  const phone = (contact['contact.phone'] as string) || '+91 98765 43210';
  const email = (contact['contact.email'] as string) || 'info@rsdigitalinstitute.com';
  const featured = courses.filter((c) => c.isFeatured).slice(0, 3);

  return (
    <>
      <section className="bg-primary px-4 py-16 text-primary-foreground sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
              Admission Open 2026
            </p>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">{siteName}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/85 sm:text-xl">{tagline}</p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link href="/admission" className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-primary hover:bg-white/90">
                Apply for Admission
              </Link>
              <Link href="/courses" className="rounded-md border border-white/25 bg-transparent px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
                Explore Courses
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-sm">
            <div className="rounded-xl bg-card p-6 text-foreground">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Fast track to better careers</p>
                  <h2 className="mt-1 text-2xl font-bold">Career-focused learning</h2>
                </div>
                <div className="rounded-full bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">New batch</div>
              </div>
              <ul className="mt-6 space-y-4 text-sm text-muted-foreground">
                <li className="flex items-center gap-3"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Practical training for students and professionals</li>
                <li className="flex items-center gap-3"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Affordable fees with internship support</li>
                <li className="flex items-center gap-3"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Digital library, labs, and mentoring</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-muted/50 px-4 py-8 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {defaultHighlights.map((stat) => (
            <div key={stat.label} className="rounded-xl border bg-card p-5 text-center shadow-sm">
              <div className="text-2xl font-bold text-primary">{stat.value}</div>
              <div className="mt-2 text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {banners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {banners.map((banner) => (
              <div key={banner.id} className="overflow-hidden rounded-lg border bg-card shadow-sm">
                <img src={banner.imageUrl} alt={banner.title} className="h-48 w-full object-cover" loading="lazy" />
                <div className="p-4">
                  <h3 className="font-semibold">{banner.title}</h3>
                  {banner.subtitle && <p className="mt-1 text-sm text-muted-foreground">{banner.subtitle}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Courses</p>
            <h2 className="mt-2 text-3xl font-bold">Professional programs for futuristic careers</h2>
          </div>
          <Link href="/courses" className="hidden text-sm font-medium text-primary hover:underline sm:inline-flex">View all courses</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featured.length > 0 ? featured.map((course) => (
            <Link key={course.id} href={`/courses/${course.slug}`} className="group rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{course.duration || 'Flexible'}</span>
                {course.fee != null && <span className="font-bold text-primary">₹{Number(course.fee).toLocaleString()}</span>}
              </div>
              <h3 className="mt-5 text-xl font-semibold">{course.name}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{course.description || 'Learn the essential tools and practical workflows needed for this career path.'}</p>
              <div className="mt-5 flex items-center justify-between text-sm font-medium">
                <span className="text-muted-foreground">View details</span>
                <span className="text-primary group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          )) : (
            <div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground md:col-span-2 xl:col-span-3">
              Courses will appear here once the institute catalog is published.
            </div>
          )}
        </div>
      </section>

      <section className="bg-muted/50 px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">About us</p>
            <h2 className="mt-2 text-3xl font-bold">Learning that makes students job-ready and future-ready</h2>
            <p className="mt-4 text-muted-foreground">
              RS Digital Institute blends classroom excellence, practical skill-building, digital resources, and career mentoring to help students learn with confidence and perform with purpose.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {defaultFacilities.slice(0, 4).map((item) => (
                <div key={item} className="rounded-xl border bg-card p-4 text-sm text-muted-foreground shadow-sm">{item}</div>
              ))}
            </div>
          </div>

          <div className="grid gap-5">
            {defaultLeadership.map((person) => (
              <div key={person.name} className="rounded-2xl border bg-card p-5 shadow-sm">
                <h3 className="text-lg font-semibold">{person.name}</h3>
                <p className="mt-1 text-sm font-medium text-primary">{person.role}</p>
                <p className="mt-3 text-sm text-muted-foreground">{person.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Our promise</p>
            <h2 className="mt-2 text-3xl font-bold">Vision, mission and values</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <h3 className="text-lg font-semibold">Vision</h3>
                <p className="mt-3 text-sm text-muted-foreground">To create confident, capable and future-ready learners through quality education and practical digital skills.</p>
              </div>
              <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <h3 className="text-lg font-semibold">Mission</h3>
                <p className="mt-3 text-sm text-muted-foreground">To provide accessible, career-focused learning supported by strong faculty guidance, modern infrastructure and outcomes.</p>
              </div>
              <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <h3 className="text-lg font-semibold">Values</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {defaultValues.map((value) => (
                    <span key={value} className="rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground">{value}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Facilities</p>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {defaultFacilities.map((facility) => (
                <li key={facility} className="flex gap-3"><span className="mt-1 h-2 w-2 rounded-full bg-primary" />{facility}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-muted/50 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Digital library</p>
              <h2 className="mt-2 text-3xl font-bold">Resources that support self-learning</h2>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border bg-card p-6 shadow-sm"><h3 className="font-semibold">E-library</h3><p className="mt-2 text-sm text-muted-foreground">Digital books, references and learning materials for students to support their academic progress.</p></div>
            <div className="rounded-2xl border bg-card p-6 shadow-sm"><h3 className="font-semibold">Computer lab</h3><p className="mt-2 text-sm text-muted-foreground">Hands-on software labs and practical learning environments designed for modern digital courses.</p></div>
            <div className="rounded-2xl border bg-card p-6 shadow-sm"><h3 className="font-semibold">Student services</h3><p className="mt-2 text-sm text-muted-foreground">Support for verification, results, library membership, and daily academic assistance.</p></div>
          </div>
        </div>
      </section>

      {events.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Events & notices</p>
              <h2 className="mt-2 text-3xl font-bold">Institute updates and campus activity</h2>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.slice(0, 3).map((event) => (
              <div key={event.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                {event.imageUrl && <img src={event.imageUrl} alt={event.title} className="h-48 w-full object-cover" loading="lazy" />}
                <div className="p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{event.startDate ? new Date(event.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Event'}</p>
                  <h3 className="mt-3 text-lg font-semibold">{event.title}</h3>
                  {event.location && <p className="mt-2 text-sm text-muted-foreground">{event.location}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Gallery</p><h2 className="mt-2 text-3xl font-bold">Highlights from campus life</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.slice(0, 8).map((item) => (
              <div key={item.id} className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <img src={item.imageUrl} alt={item.title} className="h-48 w-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-primary px-4 py-16 text-primary-foreground sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Awards & achievements</p>
            <h2 className="mt-2 text-3xl font-bold">Students achieve more with focused support and guidance</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {['90%+ placement guidance', 'Top performers & certifications', 'Regular skill-building workshops'].map((item) => (
                <div key={item} className="rounded-xl border border-white/15 bg-white/5 p-4 text-sm text-white/90">{item}</div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
            <h3 className="text-2xl font-bold">Visitor registration</h3>
            <p className="mt-2 text-sm text-white/80">Plan a campus visit, discuss course options, or register your interest.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="rounded-md bg-white px-5 py-3 text-sm font-semibold text-primary hover:bg-white/90">Register now</Link>
              <Link href="/contact" className="rounded-md border border-white/25 px-5 py-3 text-sm font-semibold hover:bg-white/10">Contact us</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Testimonials</p>
          <h2 className="mt-2 text-3xl font-bold">What students say</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {defaultTestimonials.map((person) => (
            <div key={person.name} className="rounded-2xl border bg-card p-6 shadow-sm">
              <p className="text-sm text-muted-foreground">“{person.quote}”</p>
              <div className="mt-5 border-t pt-4">
                <div className="font-semibold">{person.name}</div>
                <div className="text-sm text-primary">{person.course}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-muted/50 px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Student services</p>
            <h2 className="mt-2 text-3xl font-bold">Support beyond classroom learning</h2>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {defaultServices.map((service) => (
                <li key={service} className="flex gap-3"><span className="mt-1 h-2 w-2 rounded-full bg-primary" />{service}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Contact</p>
            <h2 className="mt-2 text-3xl font-bold">Visit our institute</h2>
            <div className="mt-5 space-y-3 text-sm text-muted-foreground">
              <p>{address}</p>
              <p>{phone}</p>
              <p>{email}</p>
            </div>
            <div className="mt-6 flex gap-3">
              <Link href="/contact" className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Get in touch</Link>
              <Link href="/admission" className="rounded-md border px-5 py-3 text-sm font-semibold hover:bg-muted">Admission form</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
