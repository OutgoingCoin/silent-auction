export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      bidders: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          email: string;
          mobile: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          first_name: string;
          last_name: string;
          email: string;
          mobile?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          first_name?: string;
          last_name?: string;
          email?: string;
          mobile?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      items: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          image_url: string | null;
          starting_bid: number;
          bid_increment: number;
          reserve_price: number | null;
          close_time: string;
          status: "open" | "closed";
          current_highest_bid: number | null;
          current_winner_id: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          image_url?: string | null;
          starting_bid: number;
          bid_increment?: number;
          reserve_price?: number | null;
          close_time: string;
          status?: "open" | "closed";
          current_highest_bid?: number | null;
          current_winner_id?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          image_url?: string | null;
          starting_bid?: number;
          bid_increment?: number;
          reserve_price?: number | null;
          close_time?: string;
          status?: "open" | "closed";
          current_highest_bid?: number | null;
          current_winner_id?: string | null;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "items_current_winner_id_fkey";
            columns: ["current_winner_id"];
            referencedRelation: "bidders";
            referencedColumns: ["id"];
          },
        ];
      };
      bids: {
        Row: {
          id: string;
          item_id: string;
          bidder_id: string;
          amount: number;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          item_id: string;
          bidder_id: string;
          amount: number;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          item_id?: string;
          bidder_id?: string;
          amount?: number;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "bids_bidder_id_fkey";
            columns: ["bidder_id"];
            referencedRelation: "bidders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bids_item_id_fkey";
            columns: ["item_id"];
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
