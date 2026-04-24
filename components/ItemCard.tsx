"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BidModal } from "@/components/BidModal";
import {
  currentBidAmount,
  formatMoney,
  isItemOpen,
  minimumNextBid,
  type AuctionItem,
} from "@/lib/auction";

interface ItemCardProps {
  item: AuctionItem;
  hasBidderSession: boolean;
  isUpdated: boolean;
}

function formatRemaining(closeTime: string): string {
  const remainingMs = new Date(closeTime).getTime() - Date.now();

  if (remainingMs <= 0) {
    return "Closed";
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  return `${minutes}m ${seconds}s`;
}

export function ItemCard({ item, hasBidderSession, isUpdated }: ItemCardProps) {
  const router = useRouter();
  const [isBidOpen, setIsBidOpen] = useState(false);
  const [remaining, setRemaining] = useState(() => formatRemaining(item.close_time));
  const open = isItemOpen(item);

  useEffect(() => {
    setRemaining(formatRemaining(item.close_time));

    const timer = setInterval(() => {
      setRemaining(formatRemaining(item.close_time));
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [item.close_time]);

  function handlePlaceBid() {
    if (!hasBidderSession) {
      router.push("/register");
      return;
    }

    setIsBidOpen(true);
  }

  return (
    <article
      className={`rounded-lg border p-4 ${
        isUpdated ? "border-yellow-500 bg-yellow-50" : "border-slate-200 bg-white"
      }`}
    >
      {item.image_url ? (
        <img
          alt={item.name}
          className="mb-4 aspect-video w-full rounded-lg border border-slate-200 object-cover"
          src={item.image_url}
        />
      ) : null}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">{item.name}</h2>
          {item.description ? (
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-lg border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700">
          {remaining}
        </span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-slate-500">Current highest bid</dt>
          <dd className="mt-1 font-semibold text-slate-950">
            {formatMoney(currentBidAmount(item))}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Minimum next bid</dt>
          <dd className="mt-1 font-semibold text-slate-950">
            {formatMoney(minimumNextBid(item))}
          </dd>
        </div>
      </dl>

      <button
        className="mt-5 h-10 w-full rounded-lg bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        disabled={!open}
        onClick={handlePlaceBid}
        type="button"
      >
        Place Bid
      </button>

      {isBidOpen ? (
        <BidModal item={item} onClose={() => setIsBidOpen(false)} />
      ) : null}
    </article>
  );
}
