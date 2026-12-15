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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      conversations: {
        Row: {
          created_at: string
          id: string
          scenario: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          scenario: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          scenario?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exercise_attempts: {
        Row: {
          created_at: string
          exercise_type: string
          expected_answer: string
          given_answer: string
          id: string
          is_correct: boolean
          lesson_id: string | null
          metadata: NonNullable<Json>
          prompt_en: string
          score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exercise_type: string
          expected_answer: string
          given_answer?: string
          id?: string
          is_correct: boolean
          lesson_id?: string | null
          metadata?: NonNullable<Json>
          prompt_en?: string
          score?: number
          user_id: string
        }
        Update: {
          created_at?: string
          exercise_type?: string
          expected_answer?: string
          given_answer?: string
          id?: string
          is_correct?: boolean
          lesson_id?: string | null
          metadata?: NonNullable<Json>
          prompt_en?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_attempts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercise_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed_at: string | null
          id: string
          lesson_id: string
          score: number | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          lesson_id: string
          score?: number | null
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          lesson_id?: string
          score?: number | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content: NonNullable<Json>
          est_minutes: number
          id: string
          order_index: number
          title: string
          title_pt: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          est_minutes?: number
          id?: string
          order_index?: number
          title: string
          title_pt: string
          unit_id: string
        }
        Update: {
          content?: NonNullable<Json>
          est_minutes?: number
          id?: string
          order_index?: number
          title?: string
          title_pt?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          correction: Json | null
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          correction?: Json | null
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          correction?: Json | null
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          daily_goal_min: number
          display_name: string
          id: string
          level: string
          mode: string
          onboarding_completed: boolean
          read_feedback_aloud: boolean
          show_pt_hints: boolean
          speech_rate: number
          theme: string
          tutor_name: string
          voice_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_goal_min?: number
          display_name?: string
          id: string
          level?: string
          mode?: string
          onboarding_completed?: boolean
          read_feedback_aloud?: boolean
          show_pt_hints?: boolean
          speech_rate?: number
          theme?: string
          tutor_name?: string
          voice_name?: string | null
        }
        Update: {
          created_at?: string
          daily_goal_min?: number
          display_name?: string
          id?: string
          level?: string
          mode?: string
          onboarding_completed?: boolean
          read_feedback_aloud?: boolean
          show_pt_hints?: boolean
          speech_rate?: number
          theme?: string
          tutor_name?: string
          voice_name?: string | null
        }
        Relationships: []
      }
      pronunciation_attempts: {
        Row: {
          created_at: string
          id: string
          recognized_text: string
          score: number | null
          target_text: string
          user_id: string
          word_results: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          recognized_text?: string
          score?: number | null
          target_text: string
          user_id: string
          word_results?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          recognized_text?: string
          score?: number | null
          target_text?: string
          user_id?: string
          word_results?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "pronunciation_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      srs_cards: {
        Row: {
          back: string
          due_at: string
          ease: number
          front: string
          id: string
          interval_days: number
          last_result: string | null
          repetitions: number
          user_id: string
          vocab_id: string | null
        }
        ComputedFields: never
        Insert: {
          back: string
          due_at?: string
          ease?: number
          front: string
          id?: string
          interval_days?: number
          last_result?: string | null
          repetitions?: number
          user_id: string
          vocab_id?: string | null
        }
        Update: {
          back?: string
          due_at?: string
          ease?: number
          front?: string
          id?: string
          interval_days?: number
          last_result?: string | null
          repetitions?: number
          user_id?: string
          vocab_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "srs_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "srs_cards_vocab_id_fkey"
            columns: ["vocab_id"]
            isOneToOne: false
            referencedRelation: "vocab"
            referencedColumns: ["id"]
          },
        ]
      }
      streaks: {
        Row: {
          best: number
          current: number
          last_study_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best?: number
          current?: number
          last_study_date?: string | null
          user_id: string
        }
        Update: {
          best?: number
          current?: number
          last_study_date?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      study_sessions: {
        Row: {
          id: string
          kind: string
          minutes: number
          started_at: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          kind: string
          minutes?: number
          started_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          id?: string
          kind?: string
          minutes?: number
          started_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "study_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          description_pt: string
          id: string
          level: string
          order_index: number
          title: string
          title_pt: string
          track: string
        }
        ComputedFields: never
        Insert: {
          description_pt?: string
          id?: string
          level?: string
          order_index?: number
          title: string
          title_pt: string
          track: string
        }
        Update: {
          description_pt?: string
          id?: string
          level?: string
          order_index?: number
          title?: string
          title_pt?: string
          track?: string
        }
        Relationships: []
      }
      vocab: {
        Row: {
          category: string | null
          example_en: string | null
          example_pt: string | null
          id: string
          ipa: string | null
          level: string
          pt: string
          tags: string[]
          term: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          example_en?: string | null
          example_pt?: string | null
          id?: string
          ipa?: string | null
          level?: string
          pt: string
          tags?: string[]
          term: string
        }
        Update: {
          category?: string | null
          example_en?: string | null
          example_pt?: string | null
          id?: string
          ipa?: string | null
          level?: string
          pt?: string
          tags?: string[]
          term?: string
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
