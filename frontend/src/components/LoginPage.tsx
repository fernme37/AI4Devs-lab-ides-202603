import { FormEvent, useState } from 'react';

interface LoginPageProps {
  loading: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
}

/**
 * First screen for unauthenticated users.
 */
export function LoginPage({ loading, onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onLogin(email, password);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-coral">Applicant Tracking System</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black leading-tight sm:text-5xl">
            Keep candidate momentum visible from the first login.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
            Review registered candidates, update their profiles, and attach the documents hiring teams need.
          </p>
        </section>

        <form className="rounded-lg bg-white p-6 text-ink shadow-soft" onSubmit={handleSubmit}>
          <h2 className="text-center text-2xl font-bold">Sign in</h2>
          <label className="mt-6 block text-sm font-semibold">
            Email
            <input
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 outline-none ring-ocean/20 transition focus:border-ocean focus:ring-4"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={255}
            />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Password
            <input
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 outline-none ring-ocean/20 transition focus:border-ocean focus:ring-4"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button
            className="mt-6 w-full rounded-md bg-ocean px-4 py-3 font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </main>
  );
}
