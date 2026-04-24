import Link from "next/link";
import { cookies } from "next/headers";
import { loginAdmin } from "@/app/admin/actions";
import { AdminBidTable, type AdminBidRow } from "@/components/AdminBidTable";
import { AdminItemForm } from "@/components/AdminItemForm";
import { formatMoney, isItemOpen, type AuctionItem, type Bidder } from "@/lib/auction";
import { ADMIN_COOKIE, isAdminSession } from "@/lib/session";
import { getServiceSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface AdminPageProps {
  searchParams?: {
    error?: string;
    added?: string;
    closed?: string;
    email?: string;
    item?: string;
  };
}

interface AdminItemSummary {
  item: AuctionItem;
  bidCount: number;
}

async function loadAdminData(selectedItemId?: string): Promise<{
  items: AdminItemSummary[];
  selectedBids: AdminBidRow[];
  error: string | null;
}> {
  try {
    const supabase = getServiceSupabase();
    const { data: items, error: itemsError } = await supabase
      .from("items")
      .select("*")
      .order("close_time", { ascending: true });

    if (itemsError) {
      return { items: [], selectedBids: [], error: itemsError.message };
    }

    const { data: bids, error: bidsError } = await supabase
      .from("bids")
      .select("*")
      .order("created_at", { ascending: false });

    if (bidsError) {
      return { items: [], selectedBids: [], error: bidsError.message };
    }

    const bidCounts = new Map<string, number>();

    for (const bid of bids ?? []) {
      bidCounts.set(bid.item_id, (bidCounts.get(bid.item_id) ?? 0) + 1);
    }

    const summaries = (items ?? []).map((item) => ({
      item,
      bidCount: bidCounts.get(item.id) ?? 0,
    }));

    const selectedRawBids = selectedItemId
      ? (bids ?? []).filter((bid) => bid.item_id === selectedItemId)
      : [];
    const bidderIds = Array.from(new Set(selectedRawBids.map((bid) => bid.bidder_id)));
    const biddersById = new Map<string, Bidder>();

    if (bidderIds.length > 0) {
      const { data: bidders, error: biddersError } = await supabase
        .from("bidders")
        .select("*")
        .in("id", bidderIds);

      if (biddersError) {
        return { items: summaries, selectedBids: [], error: biddersError.message };
      }

      for (const bidder of bidders ?? []) {
        biddersById.set(bidder.id, bidder);
      }
    }

    const selectedBids = selectedRawBids.map((bid) => ({
      bid,
      bidder: biddersById.get(bid.bidder_id) ?? null,
    }));

    return { items: summaries, selectedBids, error: null };
  } catch (error) {
    return {
      items: [],
      selectedBids: [],
      error: error instanceof Error ? error.message : "Could not load admin data.",
    };
  }
}

function Notice({ searchParams }: { searchParams?: AdminPageProps["searchParams"] }) {
  if (searchParams?.error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
        {searchParams.error}
      </div>
    );
  }

  if (searchParams?.added) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
        Item added.
      </div>
    );
  }

  if (searchParams?.closed) {
    const emailStatus =
      searchParams.email === "sent"
        ? " Winner email sent."
        : searchParams.email === "none"
          ? " No winner email was needed."
          : " Winner email was not sent.";

    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
        Item closed.{emailStatus}
      </div>
    );
  }

  return null;
}

function AdminLogin({ error }: { error?: string }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-8">
      <section className="w-full rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-slate-950">Admin</h1>

        {error ? (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <form action={loginAdmin} className="mt-6 grid gap-4">
          <label className="grid gap-1 text-sm font-medium text-slate-800">
            Password
            <input
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
              name="password"
              required
              type="password"
            />
          </label>

          <button
            className="h-10 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800"
            type="submit"
          >
            Sign in
          </button>
        </form>
      </section>
    </main>
  );
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const isAdmin = isAdminSession(cookies().get(ADMIN_COOKIE)?.value);

  if (!isAdmin) {
    return <AdminLogin error={searchParams?.error} />;
  }

  const { items, selectedBids, error } = await loadAdminData(searchParams?.item);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8">
      <header className="mb-8 flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-950">Admin dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Add items, review bids, and close auctions.
          </p>
        </div>
        <Link
          className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
          href="/"
        >
          View auction
        </Link>
      </header>

      <div className="grid gap-4">
        <Notice searchParams={searchParams} />

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <AdminItemForm />

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-semibold text-slate-950">Items</h2>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Current bid</th>
                  <th className="px-4 py-3">Bids</th>
                  <th className="px-4 py-3">Close time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map(({ item, bidCount }) => {
                  const open = isItemOpen(item);

                  return (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-slate-950">
                        {item.name}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {formatMoney(item.current_highest_bid ?? item.starting_bid)}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{bidCount}</td>
                      <td className="px-4 py-3 text-slate-700">
                        {new Date(item.close_time).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {open ? "open" : "closed"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            className="inline-flex h-9 items-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50"
                            href={`/admin?item=${item.id}`}
                          >
                            View bids
                          </Link>
                          <form action="/api/close-item" method="post">
                            <input name="itemId" type="hidden" value={item.id} />
                            <button
                              className="h-9 rounded-lg bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                              disabled={item.status === "closed"}
                              type="submit"
                            >
                              Close auction
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {searchParams?.item ? (
          <section className="grid gap-4">
            <h2 className="text-lg font-semibold text-slate-950">Bids</h2>
            <AdminBidTable bids={selectedBids} />
          </section>
        ) : null}
      </div>
    </main>
  );
}
