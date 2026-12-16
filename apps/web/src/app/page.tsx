
import ApiStatus from "./components/api-status";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-16 text-gray-900">
      <div className="mx-auto max-w-4xl">
        <header>
          <p className="text-sm font-semibold uppercase tracking-widest text-gray-500">
            Project Management Platform
          </p>

          <h1 className="mt-4 text-5xl font-bold tracking-tight">
            WorkHub
          </h1>

          <p className="mt-4 max-w-xl text-lg text-gray-600">
            A collaborative workspace for teams to organize
            projects, manage tasks, and track progress.
          </p>
        </header>

        <ApiStatus />

        <footer className="mt-16 border-t pt-6 text-sm text-gray-500">
          WorkHub SaaS · Development Environment
        </footer>
      </div>
    </main>
  );
}
