import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Franchise' };

export default function FranchisePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Franchise growth</h1>
        <p className="mt-3 text-muted-foreground">
          Provide a clear multi-branch operating experience with enrollment, branch reporting, and compliance visibility.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Branch operations</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-md border p-3">
              <p className="font-medium">Enrollment oversight</p>
              <p className="text-muted-foreground">Monitor local applications while keeping the head office in sync.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Local performance</p>
              <p className="text-muted-foreground">Track attendance, scheduled exams, and learner attainment by region.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Compliance tracking</p>
              <p className="text-muted-foreground">Ensure each branch meets regulatory and operational standards.</p>
            </li>
          </ul>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Enablement</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-md border p-3">
              <p className="font-medium">Standardized dashboards</p>
              <p className="text-muted-foreground">Support each branch with a consistent overview and operations plan.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Leadership reports</p>
              <p className="text-muted-foreground">Bring branch data into executive-level reporting without extra spreadsheet work.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Growth toolkit</p>
              <p className="text-muted-foreground">Access onboarding guides, training schedules, and best-practice playbooks.</p>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 rounded-lg border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Current branches</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: 'Delhi NCR', detail: 'Headquarters • 120 active learners' },
            { name: 'Bangalore', detail: 'South hub • 85 active learners' },
            { name: 'Pune', detail: 'West hub • 60 active learners' },
          ].map((branch) => (
            <div key={branch.name} className="rounded-md border p-4">
              <p className="font-medium">{branch.name}</p>
              <p className="text-sm text-muted-foreground">{branch.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
