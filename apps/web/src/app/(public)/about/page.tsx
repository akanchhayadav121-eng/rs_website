import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'About Us' };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <h1 className="text-3xl font-bold sm:text-4xl">About RS Digital ERP</h1>
        <p className="mt-3 text-muted-foreground">
          We build a unified operational platform for institutes that need better enrollment flow,
          student oversight, library operations, and digital communications.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Mission</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Simplify educational administration with a single, responsive system that serves students,
            faculty, franchise teams, and leadership.
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-md border p-3">
              <p className="font-medium">Unified data</p>
              <p className="text-muted-foreground">One experience across admissions, learning, reports, and communications.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Fast operations</p>
              <p className="text-muted-foreground">Consolidated workflows reduce manual effort and administrative overhead.</p>
            </li>
          </ul>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold">What you get</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-md border p-3">
              <p className="font-medium">Secure access</p>
              <p className="text-muted-foreground">Role-based privileges for every user persona.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Franchise-ready</p>
              <p className="text-muted-foreground">Support for branch growth, local oversight, and centralized reporting.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Student-facing</p>
              <p className="text-muted-foreground">Self-service portals for verification, admissions, and learning resources.</p>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 rounded-lg border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Values</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {['Transparency', 'Accountability', 'Innovation', 'Scalability', 'Security'].map((value) => (
            <span key={value} className="rounded-full border px-3 py-1 text-xs font-medium">
              {value}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
