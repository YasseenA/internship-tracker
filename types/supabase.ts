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
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          university: string | null;
          graduation_year: number | null;
          gpa: number | null;
          major: string | null;
          preferences: Json | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          university?: string | null;
          graduation_year?: number | null;
          gpa?: number | null;
          major?: string | null;
          preferences?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          university?: string | null;
          graduation_year?: number | null;
          gpa?: number | null;
          major?: string | null;
          preferences?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      resumes: {
        Row: {
          id: string;
          user_id: string | null;
          file_url: string | null;
          parsed_data: Json | null;
          embedding: string | null;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          file_url?: string | null;
          parsed_data?: Json | null;
          embedding?: string | null;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          file_url?: string | null;
          parsed_data?: Json | null;
          embedding?: string | null;
          is_primary?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'resumes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      applications: {
        Row: {
          id: string;
          user_id: string | null;
          company_name: string;
          role_title: string;
          location: string | null;
          remote_type: 'remote' | 'hybrid' | 'onsite' | null;
          status:
            | 'bookmarked'
            | 'applied'
            | 'online_assessment'
            | 'phone_screen'
            | 'interview'
            | 'offer'
            | 'rejected'
            | 'withdrawn';
          date_applied: string | null;
          deadline: string | null;
          source_url: string | null;
          job_description: string | null;
          match_score: number | null;
          notes: string | null;
          resume_id: string | null;
          cover_letter_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          company_name: string;
          role_title: string;
          location?: string | null;
          remote_type?: 'remote' | 'hybrid' | 'onsite' | null;
          status?:
            | 'bookmarked'
            | 'applied'
            | 'online_assessment'
            | 'phone_screen'
            | 'interview'
            | 'offer'
            | 'rejected'
            | 'withdrawn';
          date_applied?: string | null;
          deadline?: string | null;
          source_url?: string | null;
          job_description?: string | null;
          match_score?: number | null;
          notes?: string | null;
          resume_id?: string | null;
          cover_letter_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          company_name?: string;
          role_title?: string;
          location?: string | null;
          remote_type?: 'remote' | 'hybrid' | 'onsite' | null;
          status?:
            | 'bookmarked'
            | 'applied'
            | 'online_assessment'
            | 'phone_screen'
            | 'interview'
            | 'offer'
            | 'rejected'
            | 'withdrawn';
          date_applied?: string | null;
          deadline?: string | null;
          source_url?: string | null;
          job_description?: string | null;
          match_score?: number | null;
          notes?: string | null;
          resume_id?: string | null;
          cover_letter_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'applications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'applications_resume_id_fkey';
            columns: ['resume_id'];
            isOneToOne: false;
            referencedRelation: 'resumes';
            referencedColumns: ['id'];
          },
        ];
      };
      contacts: {
        Row: {
          id: string;
          application_id: string | null;
          name: string | null;
          role: string | null;
          email: string | null;
          linkedin_url: string | null;
          notes: string | null;
          follow_up_date: string | null;
        };
        Insert: {
          id?: string;
          application_id?: string | null;
          name?: string | null;
          role?: string | null;
          email?: string | null;
          linkedin_url?: string | null;
          notes?: string | null;
          follow_up_date?: string | null;
        };
        Update: {
          id?: string;
          application_id?: string | null;
          name?: string | null;
          role?: string | null;
          email?: string | null;
          linkedin_url?: string | null;
          notes?: string | null;
          follow_up_date?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'contacts_application_id_fkey';
            columns: ['application_id'];
            isOneToOne: false;
            referencedRelation: 'applications';
            referencedColumns: ['id'];
          },
        ];
      };
      interview_rounds: {
        Row: {
          id: string;
          application_id: string | null;
          round_type: string | null;
          scheduled_at: string | null;
          outcome: string | null;
          notes: string | null;
          prep_notes: string | null;
        };
        Insert: {
          id?: string;
          application_id?: string | null;
          round_type?: string | null;
          scheduled_at?: string | null;
          outcome?: string | null;
          notes?: string | null;
          prep_notes?: string | null;
        };
        Update: {
          id?: string;
          application_id?: string | null;
          round_type?: string | null;
          scheduled_at?: string | null;
          outcome?: string | null;
          notes?: string | null;
          prep_notes?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'interview_rounds_application_id_fkey';
            columns: ['application_id'];
            isOneToOne: false;
            referencedRelation: 'applications';
            referencedColumns: ['id'];
          },
        ];
      };
      cover_letters: {
        Row: {
          id: string;
          user_id: string | null;
          application_id: string | null;
          content: string | null;
          is_ai_generated: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          application_id?: string | null;
          content?: string | null;
          is_ai_generated?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          application_id?: string | null;
          content?: string | null;
          is_ai_generated?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'cover_letters_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cover_letters_application_id_fkey';
            columns: ['application_id'];
            isOneToOne: false;
            referencedRelation: 'applications';
            referencedColumns: ['id'];
          },
        ];
      };
      recommendations: {
        Row: {
          id: string;
          user_id: string | null;
          company_name: string | null;
          role_title: string | null;
          location: string | null;
          remote_type: string | null;
          job_description: string | null;
          source_url: string | null;
          match_score: number | null;
          tier: 'reach' | 'match' | 'safety' | null;
          deadline: string | null;
          status: 'unseen' | 'saved' | 'applied' | 'dismissed';
          posted_at: string | null;
          expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          company_name?: string | null;
          role_title?: string | null;
          location?: string | null;
          remote_type?: string | null;
          job_description?: string | null;
          source_url?: string | null;
          match_score?: number | null;
          tier?: 'reach' | 'match' | 'safety' | null;
          deadline?: string | null;
          status?: 'unseen' | 'saved' | 'applied' | 'dismissed';
          posted_at?: string | null;
          expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          company_name?: string | null;
          role_title?: string | null;
          location?: string | null;
          remote_type?: string | null;
          job_description?: string | null;
          source_url?: string | null;
          match_score?: number | null;
          tier?: 'reach' | 'match' | 'safety' | null;
          deadline?: string | null;
          status?: 'unseen' | 'saved' | 'applied' | 'dismissed';
          posted_at?: string | null;
          expires_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'recommendations_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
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

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
