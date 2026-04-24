import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { formatMoney } from "@/lib/auction";
import { getResend, RESEND_FROM_EMAIL } from "@/lib/resend";
import { ADMIN_COOKIE, isAdminSession } from "@/lib/session";
import { getServiceSupabase } from "@/lib/supabase";
import { getStripe, STRIPE_PAYMENT_CURRENCY } from "@/lib/stripe";

export const dynamic = "force-dynamic";

interface CloseItemRequest {
  itemId?: unknown;
}

interface ParsedCloseRequest {
  itemId: string;
  wantsJson: boolean;
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function adminRedirect(request: Request, params: Record<string, string>) {
  const url = new URL("/admin", request.url);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  return NextResponse.redirect(url, 303);
}

async function parseRequest(request: Request): Promise<ParsedCloseRequest | null> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as CloseItemRequest;
    return {
      itemId: typeof body.itemId === "string" ? body.itemId : "",
      wantsJson: true,
    };
  }

  const formData = await request.formData();
  const itemId = formData.get("itemId");

  return {
    itemId: typeof itemId === "string" ? itemId : "",
    wantsJson: false,
  };
}

export async function POST(request: Request) {
  const adminCookie = cookies().get(ADMIN_COOKIE)?.value;

  if (!isAdminSession(adminCookie)) {
    return jsonError("Admin access required.", 401);
  }

  const parsed = await parseRequest(request);

  if (!parsed || !parsed.itemId) {
    return jsonError("Item is required.", 400);
  }

  const supabase = getServiceSupabase();
  const { data: item, error: itemError } = await supabase
    .from("items")
    .select("*")
    .eq("id", parsed.itemId)
    .maybeSingle();

  if (itemError) {
    return jsonError(itemError.message, 500);
  }

  if (!item) {
    return jsonError("Auction item was not found.", 404);
  }

  const { error: closeError } = await supabase
    .from("items")
    .update({ status: "closed" })
    .eq("id", item.id);

  if (closeError) {
    return jsonError(closeError.message, 500);
  }

  if (!item.current_winner_id || item.current_highest_bid === null) {
    if (parsed.wantsJson) {
      return NextResponse.json({ ok: true, emailSent: false });
    }

    return adminRedirect(request, { closed: item.id, email: "none" });
  }

  const { data: bidder, error: bidderError } = await supabase
    .from("bidders")
    .select("*")
    .eq("id", item.current_winner_id)
    .maybeSingle();

  if (bidderError || !bidder) {
    if (parsed.wantsJson) {
      return NextResponse.json(
        {
          ok: true,
          emailSent: false,
          error: bidderError?.message ?? "Winning bidder was not found.",
        },
        { status: 207 },
      );
    }

    return adminRedirect(request, { closed: item.id, email: "failed" });
  }

  try {
    const stripe = getStripe();
    const product = await stripe.products.create({
      name: `Silent Auction: ${item.name}`,
      metadata: {
        item_id: item.id,
      },
    });
    const price = await stripe.prices.create({
      currency: STRIPE_PAYMENT_CURRENCY,
      product: product.id,
      unit_amount: Math.round(item.current_highest_bid * 100),
      metadata: {
        item_id: item.id,
      },
    });
    const paymentLink = await stripe.paymentLinks.create({
      line_items: [
        {
          price: price.id,
          quantity: 1,
        },
      ],
      metadata: {
        item_id: item.id,
        bidder_id: bidder.id,
      },
    });

    const resend = getResend();
    const winnerName = `${bidder.first_name} ${bidder.last_name}`;

    await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to: bidder.email,
      subject: `You won ${item.name}`,
      text: [
        `Hi ${winnerName},`,
        "",
        `Congratulations, you won ${item.name} with a bid of ${formatMoney(
          item.current_highest_bid,
        )}.`,
        "",
        `Please complete payment here: ${paymentLink.url}`,
        "",
        "Thank you for supporting the fundraiser.",
      ].join("\n"),
    });

    if (parsed.wantsJson) {
      return NextResponse.json({ ok: true, emailSent: true });
    }

    return adminRedirect(request, { closed: item.id, email: "sent" });
  } catch (error) {
    if (parsed.wantsJson) {
      return NextResponse.json(
        {
          ok: true,
          emailSent: false,
          error:
            error instanceof Error
              ? error.message
              : "Auction closed, but the winner email could not be sent.",
        },
        { status: 207 },
      );
    }

    return adminRedirect(request, { closed: item.id, email: "failed" });
  }
}
