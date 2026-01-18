import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for bot settings
export interface BotSettings {
  id: string;
  bot_token: string;
  bot_name: string;
  bot_description: string;
  bot_avatar_url: string | null;
  status: boolean;
  created_at: string;
  updated_at: string;
  current_song?: string | null;
  current_server?: string | null;
}

// Server-side client with service role for admin operations
export const createServerClient = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(supabaseUrl, serviceRoleKey);
};
