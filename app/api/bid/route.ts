import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { minimumNextBid } from "@/lib/auction";
import { BIDDER_COOKIE } from "@/lib/session";
import { getServiceSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface BidRequest {
  itemId?: unknown;
  amount?: unknown;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const bidderId = cookies().get(BIDDER_COOKIE)?.value;

  if (!bidderId) {
    return errorResponse("Register before placing a bid.", 401);
  }

  let body: BidRequest;

  try {
    body = (await request.json()) as BidRequest;
  } catch {
    return errorResponse("Invalid request body.", 400);
  }

  const itemId = typeof body.itemId === "string" ? body.itemId : "";
  const amount = typeof body.amount === "number" ? body.amount : Number(body.amount);

  if (!itemId || !Number.isFinite(amount) || amount <= 0) {
    return errorResponse("Item and bid amount are required.", 400);
  }

  const supabase = getServiceSupabase();

  const { data: bidder, error: bidderError } = await supabase
    .from("bidders")
    .select("id")
    .eq("id", bidderId)
    .maybeSingle();

  if (bidderError) {
    return errorResponse(bidderError.message, 500);
  }

  if (!bidder) {
    return errorResponse("Bidder session is invalid. Please register again.", 401);
  }

  const { data: item, error: itemError } = await supabase
    .from("items")
    .select("*")
    .eq("id", itemId)
    .maybeSingle();

  if (itemError) {
    return errorResponse(itemError.message, 500);
  }

  if (!item) {
    return errorResponse("Auction item was not found.", 404);
  }

  const nowIso = new Date().toISOString();

  if (item.status !== "open" || new Date(item.close_time).getTime() <= Date.now()) {
    return errorResponse("This auction item is closed.", 400);
  }

  const minimum = minimumNextBid(item);

  if (amount < minimum) {
    return errorResponse(`Bid must be at least ${minimum.toFixed(2)}.`, 400);
  }

  const { data: insertedBid, error: insertError } = await supabase
    .from("bids")
    .insert({
      item_id: item.id,
      bidder_id: bidder.id,
      amount,
    })
    .select("id")
    .single();

  if (insertError || !insertedBid) {
    return errorResponse(insertError?.message ?? "Could not save bid.", 500);
  }

  let updateQuery = supabase
    .from("items")
    .update({
      current_highest_bid: amount,
      current_winner_id: bidder.id,
    })
    .eq("id", item.id)
    .eq("status", "open")
    .gt("close_time", nowIso);

  updateQuery =
    item.current_highest_bid === null
      ? updateQuery.is("current_highest_bid", null)
      : updateQuery.eq("current_highest_bid", item.current_highest_bid);

  const { data: updatedRows, error: updateError } = await updateQuery.select("id");

  if (updateError || !updatedRows || updatedRows.length === 0) {
    await supabase.from("bids").delete().eq("id", insertedBid.id);

    return errorResponse(
      "A newer bid was placed before yours was saved. Please try again.",
      409,
    );
  }

  return NextResponse.json({ ok: true });
}
