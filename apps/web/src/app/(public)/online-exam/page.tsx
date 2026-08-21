import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Online Exams' };

export default function OnlineExamPage() {
  const exams = [
    { title: 'Programming Assessment', date: '12 Aug', time: '10:00 AM', location: 'Lab 3' },
    { title: 'Marketing Quiz', date: '14 Aug', time: '02:00 PM', location: 'Online' },
    { title: 'Design Fundamentals', date: '18 Aug', time: '11:00 AM', location: 'Lab 1' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Online exams</h1>
        <p className="mt-3 text-muted-foreground">
          Plan assessments, monitor exam readiness, and share schedules with students and faculty.
        </p>
        <span className="mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-medium">Assessment ready</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-lg font-semibold">Upcoming exams</h3>
            <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">Scheduled</span>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {exams.map((exam) => (
              <li key={exam.title} className="rounded-md border p-3">
                <p className="font-medium">{exam.title}</p>
                <p className="text-muted-foreground">
                  {exam.date} • {exam.time} • {exam.location}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Exam controls</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-md border p-3">
              <p className="font-medium">Secure delivery</p>
              <p className="text-muted-foreground">Prevent cheating with timed assessments and browser monitoring.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Result publishing</p>
              <p className="text-muted-foreground">Share outcomes the moment the evaluation is complete.</p>
            </li>
            <li className="rounded-md border p-3">
              <p className="font-medium">Attendance lock</p>
              <p className="text-muted-foreground">Auto-mark absentees and notify faculty for review.</p>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 rounded-lg border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold">How to prepare</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {['Review syllabus', 'Mock tests', 'Time management', 'Stable internet'].map((tip) => (
            <span key={tip} className="rounded-full border px-3 py-1 text-xs font-medium">
              {tip}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
