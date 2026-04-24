import type { Database } from "@/lib/database.types";

export type AuctionItem = Database["public"]["Tables"]["items"]["Row"];
export type Bid = Database["public"]["Tables"]["bids"]["Row"];
export type Bidder = Database["public"]["Tables"]["bidders"]["Row"];

export function currentBidAmount(item: AuctionItem): number {
  return item.current_highest_bid ?? item.starting_bid;
}

export function minimumNextBid(item: AuctionItem): number {
  return currentBidAmount(item) + item.bid_increment;
}

export function isItemOpen(item: AuctionItem, now = new Date()): boolean {
  return item.status === "open" && new Date(item.close_time).getTime() > now.getTime();
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(amount);
}
