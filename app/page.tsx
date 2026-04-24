import { cookies } from "next/headers";
import { ItemList } from "@/components/ItemList";
import { BIDDER_COOKIE } from "@/lib/session";
import { getServerSupabase } from "@/lib/supabase";
import type { AuctionItem } from "@/lib/auction";

export const dynamic = "force-dynamic";

async function getItems(): Promise<{ items: AuctionItem[]; error: string | null }> {
  try {
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from("items")
      .select("*")
      .order("close_time", { ascending: true });

    if (error) {
      return { items: [], error: error.message };
    }

    return { items: data ?? [], error: null };
  } catch (error) {
    return {
      items: [],
      error: error instanceof Error ? error.message : "Could not load auction items.",
    };
  }
}

export default async function HomePage() {
  const { items, error } = await getItems();
  const hasBidderSession = Boolean(cookies().get(BIDDER_COOKIE)?.value);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8">
      <header className="mb-8 flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-normal text-slate-950">
            Silent Auction
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Browse items and place bids before each auction closes.
          </p>
        </div>
        <a
          href="/register"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
        >
          Bidder registration
        </a>
      </header>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <ItemList initialItems={items} hasBidderSession={hasBidderSession} />
    </main>
  );
}
