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
      classroom_files: {
        Row: {
          classroom_id: string
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          id: string
          mime_type: string | null
          uploaded_by_hash: string | null
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          created_at?: string
          file_name: string
          file_path: string
          file_size?: number
          id?: string
          mime_type?: string | null
          uploaded_by_hash?: string | null
        }
        Update: {
          classroom_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          mime_type?: string | null
          uploaded_by_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "classroom_files_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "classrooms"
            referencedColumns: ["id"]
          },
        ]
      }
      classrooms: {
        Row: {
          admin_code: string
          created_at: string
          id: string
          name: string
          viewer_code: string
        }
        ComputedFields: never
        Insert: {
          admin_code: string
          created_at?: string
          id?: string
          name: string
          viewer_code: string
        }
        Update: {
          admin_code?: string
          created_at?: string
          id?: string
          name?: string
          viewer_code?: string
        }
        Relationships: []
      }
      received_share_history: {
        Row: {
          code: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      share_code_ownership: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          owner_id: string
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          owner_id?: string
        }
        Relationships: []
      }
      share_ownership: {
        Row: {
          created_at: string
          owner_id: string
          share_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          owner_id: string
          share_id: string
        }
        Update: {
          created_at?: string
          owner_id?: string
          share_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "share_ownership_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: true
            referencedRelation: "shares"
            referencedColumns: ["id"]
          },
        ]
      }
      shares: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          file_name: string
          file_path: string
          file_size: number
          id: string
          mime_type: string | null
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          file_name: string
          file_path: string
          file_size?: number
          id?: string
          mime_type?: string | null
          owner_id?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          mime_type?: string | null
          owner_id?: string | null
        }
        Relationships: []
      }
      text_group_files: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          group_id: string
          id: string
          member_id: string
          mime_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          file_size: number
          group_id: string
          id?: string
          member_id: string
          mime_type: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          group_id?: string
          id?: string
          member_id?: string
          mime_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "text_group_files_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "text_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "text_group_files_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "text_group_members"
            referencedColumns: ["id"]
          },
        ]
      }
      text_group_members: {
        Row: {
          created_at: string
          group_id: string
          id: string
          name: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          name: string
          token_hash: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          name?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "text_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "text_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      text_group_messages: {
        Row: {
          content: string
          created_at: string
          file_id: string | null
          group_id: string
          id: string
          member_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          file_id?: string | null
          group_id: string
          id?: string
          member_id: string
        }
        Update: {
          content?: string
          created_at?: string
          file_id?: string | null
          group_id?: string
          id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "text_group_messages_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: true
            referencedRelation: "text_group_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "text_group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "text_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "text_group_messages_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "text_group_members"
            referencedColumns: ["id"]
          },
        ]
      }
      text_groups: {
        Row: {
          code_hash: string
          created_at: string
          ended_at: string | null
          id: string
          owner_hash: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          ended_at?: string | null
          id?: string
          owner_hash: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          ended_at?: string | null
          id?: string
          owner_hash?: string
        }
        Relationships: []
      }
      text_shares: {
        Row: {
          code_hash: string
          content: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          content: string
          created_at?: string
          id?: string
        }
        Update: {
          code_hash?: string
          content?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
