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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_analyses: {
        Row: {
          analysis_version: number
          board_id: string
          confidence_score: number | null
          created_at: string
          decision_brief: string | null
          dimension_results: Json | null
          id: string
          overall_readiness: number | null
          recommendation: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_version?: number
          board_id: string
          confidence_score?: number | null
          created_at?: string
          decision_brief?: string | null
          dimension_results?: Json | null
          id?: string
          overall_readiness?: number | null
          recommendation?: string | null
        }
        Update: {
          analysis_version?: number
          board_id?: string
          confidence_score?: number | null
          created_at?: string
          decision_brief?: string | null
          dimension_results?: Json | null
          id?: string
          overall_readiness?: number | null
          recommendation?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_analyses_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "decision_boards"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_dimensions: {
        Row: {
          blocking_condition_reason: string | null
          board_id: string
          created_at: string
          dimension_name: string
          id: string
          readiness_level: string | null
          readiness_score: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          blocking_condition_reason?: string | null
          board_id: string
          created_at?: string
          dimension_name: string
          id?: string
          readiness_level?: string | null
          readiness_score?: number | null
          status?: string
        }
        Update: {
          blocking_condition_reason?: string | null
          board_id?: string
          created_at?: string
          dimension_name?: string
          id?: string
          readiness_level?: string | null
          readiness_score?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_dimensions_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "decision_boards"
            referencedColumns: ["id"]
          },
        ]
      }
      decision_boards: {
        Row: {
          analysis_status: string
          created_at: string
          decision_type: string | null
          description: string | null
          id: string
          owner_id: string
          status: string
          target_date: string | null
          template: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analysis_status?: string
          created_at?: string
          decision_type?: string | null
          description?: string | null
          id?: string
          owner_id: string
          status?: string
          target_date?: string | null
          template?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          analysis_status?: string
          created_at?: string
          decision_type?: string | null
          description?: string | null
          id?: string
          owner_id?: string
          status?: string
          target_date?: string | null
          template?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      decision_briefings: {
        Row: {
          created_at: string
          decision_id: string
          fingerprint: string
          id: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision_id: string
          fingerprint: string
          id?: string
          payload: NonNullable<Json>
        }
        Update: {
          created_at?: string
          decision_id?: string
          fingerprint?: string
          id?: string
          payload?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "decision_briefings_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      decision_outcomes: {
        Row: {
          created_at: string
          decision_id: string
          id: string
          note: string | null
          outcome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision_id: string
          id?: string
          note?: string | null
          outcome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          decision_id?: string
          id?: string
          note?: string | null
          outcome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "decision_outcomes_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: true
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      decision_overrides: {
        Row: {
          created_at: string
          decision_id: string
          id: string
          original_verdict: string
          override_choice: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision_id: string
          id?: string
          original_verdict: string
          override_choice: string
          reason: string
        }
        Update: {
          created_at?: string
          decision_id?: string
          id?: string
          original_verdict?: string
          override_choice?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "decision_overrides_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      decisions: {
        Row: {
          context: string | null
          created_at: string
          decide_by: string | null
          decided_at: string | null
          final_choice: string | null
          id: string
          is_demo: boolean
          owner_id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string
          decide_by?: string | null
          decided_at?: string | null
          final_choice?: string | null
          id?: string
          is_demo?: boolean
          owner_id: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          context?: string | null
          created_at?: string
          decide_by?: string | null
          decided_at?: string | null
          final_choice?: string | null
          id?: string
          is_demo?: boolean
          owner_id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      evidence: {
        Row: {
          attachment_path: string | null
          attachment_paths: string[]
          created_at: string
          description: string | null
          dimension_id: string
          evidence_date: string | null
          evidence_strength: string | null
          evidence_type: string | null
          file_url: string | null
          id: string
          notes: string | null
          recency: string | null
          source_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          attachment_paths?: string[]
          created_at?: string
          description?: string | null
          dimension_id: string
          evidence_date?: string | null
          evidence_strength?: string | null
          evidence_type?: string | null
          file_url?: string | null
          id?: string
          notes?: string | null
          recency?: string | null
          source_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          attachment_path?: string | null
          attachment_paths?: string[]
          created_at?: string
          description?: string | null
          dimension_id?: string
          evidence_date?: string | null
          evidence_strength?: string | null
          evidence_type?: string | null
          file_url?: string | null
          id?: string
          notes?: string | null
          recency?: string | null
          source_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_dimension_id_fkey"
            columns: ["dimension_id"]
            isOneToOne: false
            referencedRelation: "assessment_dimensions"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_items: {
        Row: {
          category: string
          created_at: string
          decision_id: string
          direction: string
          extraction_source: string
          id: string
          raw_text: string
          ref: number
          source_file_type: string | null
          source_filename: string | null
          source_storage_path: string | null
          source_type: string
          strength: string
          takeaway: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          decision_id: string
          direction: string
          extraction_source?: string
          id?: string
          raw_text: string
          ref?: number
          source_file_type?: string | null
          source_filename?: string | null
          source_storage_path?: string | null
          source_type?: string
          strength: string
          takeaway?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          decision_id?: string
          direction?: string
          extraction_source?: string
          id?: string
          raw_text?: string
          ref?: number
          source_file_type?: string | null
          source_filename?: string | null
          source_storage_path?: string | null
          source_type?: string
          strength?: string
          takeaway?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_items_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      final_decisions: {
        Row: {
          board_id: string
          created_at: string
          id: string
          reasoning: string | null
          user_decision: string | null
        }
        ComputedFields: never
        Insert: {
          board_id: string
          created_at?: string
          id?: string
          reasoning?: string | null
          user_decision?: string | null
        }
        Update: {
          board_id?: string
          created_at?: string
          id?: string
          reasoning?: string | null
          user_decision?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "final_decisions_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "decision_boards"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      work_item_attachments: {
        Row: {
          created_at: string
          extracted_text: string | null
          file_type: string
          filename: string
          id: string
          owner_id: string
          storage_path: string
          work_item_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          extracted_text?: string | null
          file_type: string
          filename: string
          id?: string
          owner_id?: string
          storage_path: string
          work_item_id: string
        }
        Update: {
          created_at?: string
          extracted_text?: string | null
          file_type?: string
          filename?: string
          id?: string
          owner_id?: string
          storage_path?: string
          work_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_item_attachments_work_item_id_fkey"
            columns: ["work_item_id"]
            isOneToOne: false
            referencedRelation: "work_items"
            referencedColumns: ["id"]
          },
        ]
      }
      work_items: {
        Row: {
          ai_reasoning: string | null
          blocked_by: string | null
          blocker_confirmed: boolean | null
          blocker_label: string | null
          clarifying_answer: string | null
          clarifying_options: NonNullable<Json>
          clarifying_question: string | null
          completed_at: string | null
          created_at: string
          deadline_checked: boolean
          deadline_source: string | null
          decision_id: string | null
          description: string | null
          due_at: string | null
          due_date: string | null
          id: string
          mode: string
          next_action: string | null
          owner_id: string
          raw_goal: string
          status: string
          steps: NonNullable<Json>
          title: string
          updated_at: string
          user_corrections: NonNullable<Json>
          workstream: string
        }
        ComputedFields: never
        Insert: {
          ai_reasoning?: string | null
          blocked_by?: string | null
          blocker_confirmed?: boolean | null
          blocker_label?: string | null
          clarifying_answer?: string | null
          clarifying_options?: NonNullable<Json>
          clarifying_question?: string | null
          completed_at?: string | null
          created_at?: string
          deadline_checked?: boolean
          deadline_source?: string | null
          decision_id?: string | null
          description?: string | null
          due_at?: string | null
          due_date?: string | null
          id?: string
          mode?: string
          next_action?: string | null
          owner_id: string
          raw_goal: string
          status?: string
          steps?: NonNullable<Json>
          title: string
          updated_at?: string
          user_corrections?: NonNullable<Json>
          workstream?: string
        }
        Update: {
          ai_reasoning?: string | null
          blocked_by?: string | null
          blocker_confirmed?: boolean | null
          blocker_label?: string | null
          clarifying_answer?: string | null
          clarifying_options?: NonNullable<Json>
          clarifying_question?: string | null
          completed_at?: string | null
          created_at?: string
          deadline_checked?: boolean
          deadline_source?: string | null
          decision_id?: string | null
          description?: string | null
          due_at?: string | null
          due_date?: string | null
          id?: string
          mode?: string
          next_action?: string | null
          owner_id?: string
          raw_goal?: string
          status?: string
          steps?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_corrections?: NonNullable<Json>
          workstream?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_items_blocked_by_fkey"
            columns: ["blocked_by"]
            isOneToOne: false
            referencedRelation: "work_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_items_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      seed_demo_decision: { Args: { _user_id: string }; Returns: undefined }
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
