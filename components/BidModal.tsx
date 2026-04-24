"use client";

import { useEffect, useState } from "react";
import { formatMoney, minimumNextBid, type AuctionItem } from "@/lib/auction";

interface BidModalProps {
  item: AuctionItem;
  onClose: () => void;
}

interface BidResponse {
  error?: string;
}

export function BidModal({ item, onClose }: BidModalProps) {
  const minimum = minimumNextBid(item);
  const [amount, setAmount] = useState(minimum.toFixed(2));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setAmount(minimum.toFixed(2));
    setError(null);
  }, [minimum, item.id]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < minimum) {
      setError(`Bid must be at least ${formatMoney(minimum)}.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const response = await fetch("/api/bid", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        itemId: item.id,
        amount: numericAmount,
      }),
    });

    const body = (await response.json()) as BidResponse;

    setIsSubmitting(false);

    if (!response.ok) {
      setError(body.error ?? "Could not place bid.");
      return;
    }

    onClose();
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Place bid</h3>
            <p className="mt-1 text-sm text-slate-600">{item.name}</p>
          </div>
          <button
            className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <label className="grid gap-1 text-sm font-medium text-slate-800">
            Bid amount
            <input
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
              min={minimum}
              onChange={(event) => setAmount(event.target.value)}
              required
              step="0.01"
              type="number"
              value={amount}
            />
          </label>

          <p className="text-sm text-slate-600">
            Minimum bid: <span className="font-medium">{formatMoney(minimum)}</span>
          </p>

          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          ) : null}

          <button
            className="h-10 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-wait disabled:bg-slate-400"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Submitting" : "Submit bid"}
          </button>
        </form>
      </div>
    </div>
  );
}
