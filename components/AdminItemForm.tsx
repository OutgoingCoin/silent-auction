import { addItem } from "@/app/admin/actions";

export function AdminItemForm() {
  return (
    <form action={addItem} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-slate-950">Add item</h2>

      <label className="grid gap-1 text-sm font-medium text-slate-800">
        Name
        <input
          className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
          name="name"
          required
        />
      </label>

      <label className="grid gap-1 text-sm font-medium text-slate-800">
        Description
        <textarea
          className="min-h-24 rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
          name="description"
        />
      </label>

      <label className="grid gap-1 text-sm font-medium text-slate-800">
        Image URL
        <input
          className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
          name="imageUrl"
          type="url"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Starting bid
          <input
            className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
            min="0"
            name="startingBid"
            required
            step="0.01"
            type="number"
          />
        </label>

        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Bid increment
          <input
            className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
            defaultValue="5"
            min="0.01"
            name="bidIncrement"
            required
            step="0.01"
            type="number"
          />
        </label>

        <label className="grid gap-1 text-sm font-medium text-slate-800">
          Reserve price
          <input
            className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
            min="0"
            name="reservePrice"
            step="0.01"
            type="number"
          />
        </label>
      </div>

      <label className="grid gap-1 text-sm font-medium text-slate-800">
        Close time
        <input
          className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-normal"
          name="closeTime"
          required
          type="datetime-local"
        />
      </label>

      <button
        className="h-10 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800"
        type="submit"
      >
        Add item
      </button>
    </form>
  );
}
