import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { registerBidder } from "@/app/register/actions";
import { BIDDER_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

interface RegisterPageProps {
  searchParams?: {
    error?: string;
  };
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  if (cookies().get(BIDDER_COOKIE)?.value) {
    redirect("/");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-8">
      <section className="w-full rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-slate-950">Bidder registration</h1>
        <p className="mt-2 text-sm text-slate-600">
          Register once to place bids during the event.
        </p>

        {searchParams?.error ? (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {searchParams.error}
          </div>
        ) : null}

        <form action={registerBidder} className="mt-6 grid gap-4">
          <label className="grid gap-1 text-sm font-medium text-slate-800">
            First name
            <input
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
              name="firstName"
              required
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-800">
            Last name
            <input
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
              name="lastName"
              required
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-800">
            Email
            <input
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
              name="email"
              type="email"
              required
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-slate-800">
            Mobile number
            <input
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
              name="mobile"
              type="tel"
            />
          </label>

          <button
            className="mt-2 h-10 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800"
            type="submit"
          >
            Register
          </button>
        </form>
      </section>
    </main>
  );
}
