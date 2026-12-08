export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      chat_messages: {
        Row: {
          created_at: string
          id: string
          message: NonNullable<Json>
          message_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: NonNullable<Json>
          message_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: NonNullable<Json>
          message_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coin_earnings: {
        Row: {
          amount: number
          created_at: string
          currency: string
          dedupe_key: string
          earned_at: string
          game: string
          id: string
          kind: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          dedupe_key: string
          earned_at?: string
          game: string
          id?: string
          kind?: string
          source?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          dedupe_key?: string
          earned_at?: string
          game?: string
          id?: string
          kind?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coin_earnings_profile_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          assistant_avatar: string | null
          assistant_name: string
          avatar_url: string | null
          calculators: string[]
          created_at: string
          display_name: string
          id: string
          public_avatar: boolean
          public_coin_report: boolean
          public_income_games: string[]
          public_units_games: string[]
          ranking_opt_in: boolean
          theme_preference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assistant_avatar?: string | null
          assistant_name?: string
          avatar_url?: string | null
          calculators?: string[]
          created_at?: string
          display_name?: string
          id: string
          public_avatar?: boolean
          public_coin_report?: boolean
          public_income_games?: string[]
          public_units_games?: string[]
          ranking_opt_in?: boolean
          theme_preference?: string | null
          updated_at?: string
        }
        Update: {
          assistant_avatar?: string | null
          assistant_name?: string
          avatar_url?: string | null
          calculators?: string[]
          created_at?: string
          display_name?: string
          id?: string
          public_avatar?: boolean
          public_coin_report?: boolean
          public_income_games?: string[]
          public_units_games?: string[]
          ranking_opt_in?: boolean
          theme_preference?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      public_stats: {
        Row: {
          configured: boolean
          currency: string
          daily_income: number | null
          game: string
          game_details: Json | null
          monthly_income: number
          units_count: number
          updated_at: string
          user_id: string
          weekly_income: number | null
          yearly_income: number | null
        }
        ComputedFields: never
        Insert: {
          configured?: boolean
          currency?: string
          daily_income?: number | null
          game: string
          game_details?: Json | null
          monthly_income?: number
          units_count?: number
          updated_at?: string
          user_id: string
          weekly_income?: number | null
          yearly_income?: number | null
        }
        Update: {
          configured?: boolean
          currency?: string
          daily_income?: number | null
          game?: string
          game_details?: Json | null
          monthly_income?: number
          units_count?: number
          updated_at?: string
          user_id?: string
          weekly_income?: number | null
          yearly_income?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "public_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_calculator_data: {
        Row: {
          data: NonNullable<Json>
          game: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          game: string
          updated_at?: string
          user_id: string
        }
        Update: {
          data?: NonNullable<Json>
          game?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calculator_data_profile_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      commit_chat_calculator: {
        Args: {
          p_action_index: number
          p_data: Json
          p_game: string
          p_message_key: string
        }
        Returns: Json
      }
      public_coin_monthly: {
        Args: { p_user: string }
        Returns: {
          currency: string
          entradas: number
          month: string
          saidas: number
        }[]
      }
      public_ranking_land_rent_details: {
        Args: Record<PropertyKey, never>
        Returns: {
          badge_percent: number
          badges: number
          event_additional: number
          event_enabled: boolean
          event_total: number
          normal_multiplier: number
          user_id: string
        }[]
      }
      public_ranking_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          currency: string
          daily_income: number
          display_name: string
          game: string
          monthly_income: number
          profile_updated_at: string
          stats_updated_at: string
          units_count: number
          user_id: string
          weekly_income: number
          yearly_income: number
        }[]
      }
      terramine_income_summary: { Args: { p_data: Json }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
