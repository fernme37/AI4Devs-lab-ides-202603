import { Candidate, User } from '../types/ats';
import { EmptyState } from './EmptyState';
import { userDisplayName } from '../utils/format';

interface CandidatesDashboardProps {
  candidates: Candidate[];
  currentUser: User;
  loading: boolean;
  onAdd: () => void;
  onEdit: (candidate: Candidate) => void;
  onRefresh: () => void;
  onLogout: () => void;
}

/**
 * Authenticated landing page that visualizes candidates in a responsive table.
 */
export function CandidatesDashboard({
  candidates,
  currentUser,
  loading,
  onAdd,
  onEdit,
  onRefresh,
  onLogout,
}: CandidatesDashboardProps) {
  const createdByLabel = (candidate: Candidate) =>
    candidate.createdById === currentUser.id ? userDisplayName(currentUser) : `User #${candidate.createdById}`;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-coral">Talent desk</p>
            <h1 className="mt-1 text-3xl font-black text-ink sm:text-4xl">ATS Candidates</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600">{userDisplayName(currentUser)}</span>
            <button className="rounded-md border border-slate-300 px-4 py-2 text-sm font-bold text-ink hover:bg-slate-100" onClick={onRefresh}>
              Refresh
            </button>
            <button className="rounded-md border border-slate-300 px-4 py-2 text-sm font-bold text-ink hover:bg-slate-100" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">{candidates.length} registered candidates</p>
            <p className="text-sm text-slate-500">Manage general data, documents, education, and work experience.</p>
          </div>
          <button className="rounded-md bg-coral px-5 py-3 text-sm font-black text-white shadow-soft transition hover:bg-red-700" onClick={onAdd}>
            Add New Candidate
          </button>
        </div>

        {loading ? (
          <div className="rounded-lg bg-white p-8 text-center font-semibold text-slate-500 shadow-soft">Loading candidates...</div>
        ) : candidates.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-hidden rounded-lg bg-white shadow-soft">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-ink text-left text-xs uppercase tracking-wide text-white">
                  <tr>
                    <th className="px-4 py-4">Id</th>
                    <th className="px-4 py-4">Name</th>
                    <th className="px-4 py-4">LastName</th>
                    <th className="px-4 py-4">Email</th>
                    <th className="px-4 py-4">Phone Number</th>
                    <th className="px-4 py-4">Address</th>
                    <th className="px-4 py-4">CreatedBy</th>
                    <th className="px-4 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {candidates.map((candidate) => (
                    <tr className="transition hover:bg-teal-50/70" key={candidate.id}>
                      <td className="whitespace-nowrap px-4 py-4 font-bold text-slate-500">#{candidate.id}</td>
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-ink">{candidate.name}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-700">{candidate.lastName}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-700">{candidate.email}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-700">{candidate.phone}</td>
                      <td className="min-w-[220px] px-4 py-4 text-slate-700">{candidate.address}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-700">{createdByLabel(candidate)}</td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <button
                          className="rounded-md bg-ocean px-4 py-2 text-xs font-black text-white transition hover:bg-teal-800"
                          onClick={() => onEdit(candidate)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
