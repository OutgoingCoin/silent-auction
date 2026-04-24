"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ItemCard } from "@/components/ItemCard";
import { getBrowserSupabase } from "@/lib/supabase";
import type { AuctionItem } from "@/lib/auction";

interface ItemListProps {
  initialItems: AuctionItem[];
  hasBidderSession: boolean;
}

export function ItemList({ initialItems, hasBidderSession }: ItemListProps) {
  const [items, setItems] = useState<AuctionItem[]>(initialItems);
  const [updatedItemId, setUpdatedItemId] = useState<string | null>(null);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    let supabase;

    try {
      supabase = getBrowserSupabase();
    } catch {
      return;
    }

    const channel = supabase
      .channel("items-realtime")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "items",
        },
        (payload) => {
          const updatedItem = payload.new as AuctionItem;

          setItems((currentItems) =>
            currentItems.map((item) =>
              item.id === updatedItem.id ? { ...item, ...updatedItem } : item,
            ),
          );

          setUpdatedItemId(updatedItem.id);

          if (highlightTimer.current) {
            clearTimeout(highlightTimer.current);
          }

          highlightTimer.current = setTimeout(() => {
            setUpdatedItemId(null);
          }, 1500);
        },
      )
      .subscribe();

    return () => {
      if (highlightTimer.current) {
        clearTimeout(highlightTimer.current);
      }

      void supabase.removeChannel(channel);
    };
  }, []);

  const sortedItems = useMemo(
    () =>
      [...items].sort(
        (left, right) =>
          new Date(left.close_time).getTime() - new Date(right.close_time).getTime(),
      ),
    [items],
  );

  if (sortedItems.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
        No auction items are available yet.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {sortedItems.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          hasBidderSession={hasBidderSession}
          isUpdated={updatedItemId === item.id}
        />
      ))}
    </div>
  );
}
