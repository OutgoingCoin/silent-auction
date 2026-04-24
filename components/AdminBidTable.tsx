import { formatMoney, type Bid, type Bidder } from "@/lib/auction";

export interface AdminBidRow {
  bid: Bid;
  bidder: Bidder | null;
}

interface AdminBidTableProps {
  bids: AdminBidRow[];
}

export function AdminBidTable({ bids }: AdminBidTableProps) {
  if (bids.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
        No bids have been placed for this item.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Bidder</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Timestamp</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {bids.map(({ bid, bidder }) => (
            <tr key={bid.id}>
              <td className="px-4 py-3 text-slate-900">
                {bidder
                  ? `${bidder.first_name} ${bidder.last_name}`
                  : "Unknown bidder"}
              </td>
              <td className="px-4 py-3 font-medium text-slate-950">
                {formatMoney(bid.amount)}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {bid.created_at ? new Date(bid.created_at).toLocaleString() : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
