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
      jobs: {
        Row: {
          city: string
          company: string
          created_at: string
          description: string | null
          education: string
          email: string
          id: string
          is_hybrid: boolean
          is_remote: boolean
          manage_token: string
          min_experience: number
          poster_phone: string | null
          refreshed_at: string
          salary: string
          title: string
        }
        Insert: {
          city: string
          company: string
          created_at?: string
          description?: string | null
          education: string
          email: string
          id?: string
          is_hybrid?: boolean
          is_remote?: boolean
          manage_token?: string
          min_experience?: number
          poster_phone?: string | null
          refreshed_at?: string
          salary: string
          title: string
        }
        Update: {
          city?: string
          company?: string
          created_at?: string
          description?: string | null
          education?: string
          email?: string
          id?: string
          is_hybrid?: boolean
          is_remote?: boolean
          manage_token?: string
          min_experience?: number
          poster_phone?: string | null
          refreshed_at?: string
          salary?: string
          title?: string
        }
        Relationships: []
      }
      site_stats: {
        Row: {
          cv_contact_clicks: number
          id: number
          site_visits: number
        }
        Insert: {
          cv_contact_clicks?: number
          id?: number
          site_visits?: number
        }
        Update: {
          cv_contact_clicks?: number
          id?: number
          site_visits?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_job: {
        Args: {
          p_city: string
          p_company: string
          p_education: string
          p_email: string
          p_min_experience: number
          p_salary: string
          p_title: string
        }
        Returns: {
          id: string
          manage_token: string
        }[]
      }
      create_job_v2: {
        Args: {
          p_city: string
          p_company: string
          p_description: string
          p_education: string
          p_email: string
          p_min_experience: number
          p_salary: string
          p_title: string
        }
        Returns: {
          id: string
          manage_token: string
        }[]
      }
      create_job_v3: {
        Args: {
          p_city: string
          p_company: string
          p_description: string
          p_education: string
          p_email: string
          p_is_hybrid: boolean
          p_is_remote: boolean
          p_min_experience: number
          p_salary: string
          p_title: string
        }
        Returns: {
          id: string
          manage_token: string
        }[]
      }
      create_job_v4: {
        Args: {
          p_city: string
          p_company: string
          p_description: string
          p_education: string
          p_email: string
          p_is_hybrid: boolean
          p_is_remote: boolean
          p_min_experience: number
          p_phone: string
          p_salary: string
          p_title: string
        }
        Returns: {
          id: string
          manage_token: string
        }[]
      }
      delete_job: { Args: { p_id: string; p_token: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_cv_contact_click: {
        Args: { p_job_id: string }
        Returns: number
      }
      increment_site_visit: { Args: never; Returns: number }
      refresh_job: { Args: { p_id: string; p_token: string }; Returns: string }
      update_job: {
        Args: {
          p_city: string
          p_company: string
          p_description: string
          p_education: string
          p_email: string
          p_id: string
          p_is_hybrid: boolean
          p_is_remote: boolean
          p_min_experience: number
          p_salary: string
          p_title: string
          p_token: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
