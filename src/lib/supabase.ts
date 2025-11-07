import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'citizen' | 'politician' | 'moderator' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface Issue {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  status: 'submitted' | 'under_review' | 'in_progress' | 'resolved';
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  users?: User;
}

export interface Response {
  id: string;
  issue_id: string;
  politician_id: string;
  content: string;
  is_public: boolean;
  is_approved: boolean;
  created_at: string;
  users?: User;
  issues?: Issue;
}

export interface Announcement {
  id: string;
  politician_id: string;
  title: string;
  content: string;
  is_approved: boolean;
  created_at: string;
  users?: User;
}

export interface ModerationAction {
  id: string;
  moderator_id: string;
  content_type: 'issue' | 'response' | 'announcement';
  content_id: string;
  action: 'approved' | 'rejected' | 'warning';
  reason?: string;
  created_at: string;
  users?: User;
}
