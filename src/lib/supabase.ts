import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});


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
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
          phone: string | null;
          location: string | null;
          bio: string | null;
          preferences: Json;
          is_active: boolean;
          last_login: string | null;
          onboarding_completed: boolean;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
          phone?: string | null;
          location?: string | null;
          bio?: string | null;
          preferences?: Json;
          is_active?: boolean;
          last_login?: string | null;
          onboarding_completed?: boolean;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
          phone?: string | null;
          location?: string | null;
          bio?: string | null;
          preferences?: Json;
          is_active?: boolean;
          last_login?: string | null;
          onboarding_completed?: boolean;
        };
      };
      resumes: {
        Row: {
          id: string;
          user_id: string;
          file_name: string;
          file_url: string;
          file_size: number | null;
          file_type: string | null;
          personal_info: Json;
          summary: string | null;
          experience: Json;
          education: Json;
          skills: Json;
          certifications: Json;
          projects: Json;
          total_experience_years: number;
          current_job_title: string | null;
          industry: string | null;
          seniority_level: string | null;
          key_strengths: string[];
          career_trajectory: string | null;
          suggested_improvements: string[];
          parsing_status: string;
          parsing_error: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          file_name: string;
          file_url: string;
          file_size?: number | null;
          file_type?: string | null;
          personal_info?: Json;
          summary?: string | null;
          experience?: Json;
          education?: Json;
          skills?: Json;
          certifications?: Json;
          projects?: Json;
          total_experience_years?: number;
          current_job_title?: string | null;
          industry?: string | null;
          seniority_level?: string | null;
          key_strengths?: string[];
          career_trajectory?: string | null;
          suggested_improvements?: string[];
          parsing_status?: string;
          parsing_error?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          file_name?: string;
          file_url?: string;
          file_size?: number | null;
          file_type?: string | null;
          personal_info?: Json;
          summary?: string | null;
          experience?: Json;
          education?: Json;
          skills?: Json;
          certifications?: Json;
          projects?: Json;
          total_experience_years?: number;
          current_job_title?: string | null;
          industry?: string | null;
          seniority_level?: string | null;
          key_strengths?: string[];
          career_trajectory?: string | null;
          suggested_improvements?: string[];
          parsing_status?: string;
          parsing_error?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      riasec_scores: {
        Row: {
          id: string;
          user_id: string;
          assessment_id: string | null;
          realistic: number;
          investigative: number;
          artistic: number;
          social: number;
          enterprising: number;
          conventional: number;
          dominant_type: string | null;
          secondary_type: string | null;
          personality_code: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          assessment_id?: string | null;
          realistic?: number;
          investigative?: number;
          artistic?: number;
          social?: number;
          enterprising?: number;
          conventional?: number;
          dominant_type?: string | null;
          secondary_type?: string | null;
          personality_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          assessment_id?: string | null;
          realistic?: number;
          investigative?: number;
          artistic?: number;
          social?: number;
          enterprising?: number;
          conventional?: number;
          dominant_type?: string | null;
          secondary_type?: string | null;
          personality_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      career_preferences: {
        Row: {
          id: string;
          user_id: string;
          work_environment: Json;
          company_size: string[];
          industry_preferences: string[];
          preferred_roles: string[];
          skills_to_develop: string[];
          career_goals: string[];
          salary_expectations: Json;
          benefits_importance: Json;
          work_hours_preference: string | null;
          location_preference: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          work_environment?: Json;
          company_size?: string[];
          industry_preferences?: string[];
          preferred_roles?: string[];
          skills_to_develop?: string[];
          career_goals?: string[];
          salary_expectations?: Json;
          benefits_importance?: Json;
          work_hours_preference?: string | null;
          location_preference?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          work_environment?: Json;
          company_size?: string[];
          industry_preferences?: string[];
          preferred_roles?: string[];
          skills_to_develop?: string[];
          career_goals?: string[];
          salary_expectations?: Json;
          benefits_importance?: Json;
          work_hours_preference?: string | null;
          location_preference?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      skill_assessments: {
        Row: {
          id: string;
          user_id: string;
          assessment_type: string;
          assessment_name: string;
          scores: Json;
          percentile: number | null;
          level: string | null;
          skills_evaluated: string[];
          recommendations: string[];
          next_steps: string[];
          taken_at: string;
          expires_at: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          assessment_type: string;
          assessment_name: string;
          scores?: Json;
          percentile?: number | null;
          level?: string | null;
          skills_evaluated?: string[];
          recommendations?: string[];
          next_steps?: string[];
          taken_at?: string;
          expires_at?: string | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          assessment_type?: string;
          assessment_name?: string;
          scores?: Json;
          percentile?: number | null;
          level?: string | null;
          skills_evaluated?: string[];
          recommendations?: string[];
          next_steps?: string[];
          taken_at?: string;
          expires_at?: string | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      conversations: {
        Row: {
          id: string;
          user_id: string;
          title: string | null;
          messages: Json;
          riasec_scores: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title?: string | null;
          messages?: Json;
          riasec_scores?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string | null;
          messages?: Json;
          riasec_scores?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      career_assessments: {
        Row: {
          id: string;
          user_id: string;
          conversation_id: string | null;
          questions_answered: number;
          total_questions: number;
          current_phase: string;
          riasec_scores: Json;
          dominant_types: string[];
          recommended_careers: Json;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          conversation_id?: string | null;
          questions_answered?: number;
          total_questions?: number;
          current_phase?: string;
          riasec_scores?: Json;
          dominant_types?: string[];
          recommended_careers?: Json;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          conversation_id?: string | null;
          questions_answered?: number;
          total_questions?: number;
          current_phase?: string;
          riasec_scores?: Json;
          dominant_types?: string[];
          recommended_careers?: Json;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type User = Database["public"]["Tables"]["users"]["Row"];
export type Resume = Database["public"]["Tables"]["resumes"]["Row"];
export type RiasecScores = Database["public"]["Tables"]["riasec_scores"]["Row"];
export type CareerPreferences =
  Database["public"]["Tables"]["career_preferences"]["Row"];
export type SkillAssessment =
  Database["public"]["Tables"]["skill_assessments"]["Row"];
export type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
export type CareerAssessment =
  Database["public"]["Tables"]["career_assessments"]["Row"];
