export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ScenarioType = "travel" | "dining" | "rent" | "couple" | "team";
export type GroupTheme = "aurora" | "peach" | "onyx";
export type ExpenseCategory =
  | "food"
  | "transport"
  | "stay"
  | "tickets"
  | "shopping"
  | "entertainment"
  | "other";

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne?: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          avatar_url: string | null;
          email: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name?: string;
          avatar_url?: string | null;
          email?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          avatar_url?: string | null;
          email?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      groups: {
        Row: {
          id: string;
          owner_user_id: string | null;
          name: string;
          scenario_type: ScenarioType;
          currency: string;
          theme: GroupTheme;
          note: string | null;
          share_token: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_user_id?: string | null;
          name: string;
          scenario_type: ScenarioType;
          currency?: string;
          theme?: GroupTheme;
          note?: string | null;
          share_token?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_user_id?: string | null;
          name?: string;
          scenario_type?: ScenarioType;
          currency?: string;
          theme?: GroupTheme;
          note?: string | null;
          share_token?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      members: {
        Row: {
          id: string;
          group_id: string;
          name: string;
          avatar_color: string;
          avatar_url: string | null;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          name: string;
          avatar_color: string;
          avatar_url?: string | null;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          group_id?: string;
          name?: string;
          avatar_color?: string;
          avatar_url?: string | null;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      expenses: {
        Row: {
          id: string;
          group_id: string;
          title: string;
          amount_cents: number;
          category: ExpenseCategory;
          paid_by_member_id: string;
          date: string;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          title: string;
          amount_cents: number;
          category: ExpenseCategory;
          paid_by_member_id: string;
          date?: string;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          group_id?: string;
          title?: string;
          amount_cents?: number;
          category?: ExpenseCategory;
          paid_by_member_id?: string;
          date?: string;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      expense_participants: {
        Row: {
          id: string;
          expense_id: string;
          member_id: string;
          share_amount_cents: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          expense_id: string;
          member_id: string;
          share_amount_cents: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          expense_id?: string;
          member_id?: string;
          share_amount_cents?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_group_with_members: {
        Args: {
          p_name: string;
          p_scenario_type: ScenarioType;
          p_currency?: string;
          p_theme?: GroupTheme;
          p_note?: string | null;
          p_members: Json;
        };
        Returns: { group_id: string }[];
      };
      create_expense_with_participants: {
        Args: {
          p_group_id: string;
          p_title: string;
          p_amount_cents: number;
          p_category?: ExpenseCategory;
          p_paid_by_member_id: string;
          p_date?: string;
          p_note?: string | null;
          p_participants: Json;
        };
        Returns: { expense_id: string }[];
      };
    };
    Enums: {
      scenario_type: ScenarioType;
      group_theme: GroupTheme;
      expense_category: ExpenseCategory;
    };
  };
}
