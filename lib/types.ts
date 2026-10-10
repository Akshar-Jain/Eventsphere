export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          bio: string | null
          avatar_url: string | null
          location: string | null
          karma_balance: number | null
          created_at: string | null
        }
        Insert: {
          id: string
          full_name?: string | null
          bio?: string | null
          avatar_url?: string | null
          location?: string | null
          karma_balance?: number | null
          created_at?: string | null
        }
        Update: {
          id?: string
          full_name?: string | null
          bio?: string | null
          avatar_url?: string | null
          location?: string | null
          karma_balance?: number | null
          created_at?: string | null
        }
      }
      skills: {
        Row: {
          id: string
          name: string | null
          category: string | null
          embedding: string | null
        }
        Insert: {
          id?: string
          name?: string | null
          category?: string | null
          embedding?: string | null
        }
        Update: {
          id?: string
          name?: string | null
          category?: string | null
          embedding?: string | null
        }
      }
      user_skills: {
        Row: {
          id: string
          user_id: string | null
          skill_id: string | null
          type: 'offer' | 'want' | null
          proficiency: string | null
          raw_input: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          skill_id?: string | null
          type?: 'offer' | 'want' | null
          proficiency?: string | null
          raw_input?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          skill_id?: string | null
          type?: 'offer' | 'want' | null
          proficiency?: string | null
          raw_input?: string | null
          created_at?: string | null
        }
      }
      match_requests: {
        Row: {
          id: string
          sender_id: string | null
          receiver_id: string | null
          compatibility_score: number | null
          offered_skill_id: string | null
          wanted_skill_id: string | null
          status: 'pending' | 'accepted' | 'rejected' | 'completed' | null
          created_at: string | null
        }
        Insert: {
          id?: string
          sender_id?: string | null
          receiver_id?: string | null
          compatibility_score?: number | null
          offered_skill_id?: string | null
          wanted_skill_id?: string | null
          status?: 'pending' | 'accepted' | 'rejected' | 'completed' | null
          created_at?: string | null
        }
        Update: {
          id?: string
          sender_id?: string | null
          receiver_id?: string | null
          compatibility_score?: number | null
          offered_skill_id?: string | null
          wanted_skill_id?: string | null
          status?: 'pending' | 'accepted' | 'rejected' | 'completed' | null
          created_at?: string | null
        }
      }
      sessions: {
        Row: {
          id: string
          match_request_id: string | null
          scheduled_at: string | null
          duration_minutes: number | null
          teacher_id: string | null
          learner_id: string | null
          status: 'scheduled' | 'completed' | 'cancelled' | null
          karma_awarded: boolean | null
        }
        Insert: {
          id?: string
          match_request_id?: string | null
          scheduled_at?: string | null
          duration_minutes?: number | null
          teacher_id?: string | null
          learner_id?: string | null
          status?: 'scheduled' | 'completed' | 'cancelled' | null
          karma_awarded?: boolean | null
        }
        Update: {
          id?: string
          match_request_id?: string | null
          scheduled_at?: string | null
          duration_minutes?: number | null
          teacher_id?: string | null
          learner_id?: string | null
          status?: 'scheduled' | 'completed' | 'cancelled' | null
          karma_awarded?: boolean | null
        }
      }
      reviews: {
        Row: {
          id: string
          session_id: string | null
          reviewer_id: string | null
          reviewee_id: string | null
          rating: number | null
          comment: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          session_id?: string | null
          reviewer_id?: string | null
          reviewee_id?: string | null
          rating?: number | null
          comment?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          session_id?: string | null
          reviewer_id?: string | null
          reviewee_id?: string | null
          rating?: number | null
          comment?: string | null
          created_at?: string | null
        }
      }
    }
  }
}

// Helper types for easier usage
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Skill = Database['public']['Tables']['skills']['Row']
export type UserSkill = Database['public']['Tables']['user_skills']['Row']
export type MatchRequest = Database['public']['Tables']['match_requests']['Row']
export type Session = Database['public']['Tables']['sessions']['Row']
export type Review = Database['public']['Tables']['reviews']['Row']
