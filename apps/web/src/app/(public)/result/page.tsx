import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Results' };

export default function ResultPage() {
  const stats = [
    { value: '84%', label: 'Overall pass rate' },
    { value: '92%', label: 'Attendance' },
    { value: 'A+', label: 'Top grade' },
  ];

  const insights = [
    { title: 'Pass rate', text: '84% across the latest assessment cycle.' },
    { title: 'Top performers', text: 'Student performance trends are summarised for admin and faculty review.' },
    { title: 'Subject breakdown', text: 'Programming, Design, and Marketing lead with above-average scores.' },
    { title: 'Pending evaluation', text: '12 papers are awaiting final marks for the current term.' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Results & performance</h1>
        <p className="mt-3 text-muted-foreground">
          Review exam progress, track student attainment, and share performance summaries across teams.
        </p>
        <span className="mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-medium text-green-700">Performance overview</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border bg-card p-5 shadow-sm">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-lg border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold">Current snapshot</h3>
          <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">Live view</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {insights.map((item) => (
            <div key={item.title} className="rounded-md border p-4">
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
