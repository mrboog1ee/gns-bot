import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables!');
    process.exit(1);
}

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Fetch bot settings from database
 */
export async function getBotSettings() {
    const { data, error } = await supabase
        .from('bot_settings')
        .select('*')
        .limit(1)
        .single();

    if (error) {
        console.error('Failed to fetch bot settings:', error);
        return null;
    }

    return data;
}

/**
 * Update current song info in database
 */
export async function updateCurrentSong(songName, serverName) {
    const { data: existing } = await supabase
        .from('bot_settings')
        .select('id')
        .limit(1)
        .single();

    if (!existing) return;

    await supabase
        .from('bot_settings')
        .update({
            current_song: songName,
            current_server: serverName,
            updated_at: new Date().toISOString()
        })
        .eq('id', existing.id);
}

/**
 * Clear current song info
 */
export async function clearCurrentSong() {
    const { data: existing } = await supabase
        .from('bot_settings')
        .select('id')
        .limit(1)
        .single();

    if (!existing) return;

    await supabase
        .from('bot_settings')
        .update({
            current_song: null,
            current_server: null,
            updated_at: new Date().toISOString()
        })
        .eq('id', existing.id);
}

/**
 * Subscribe to bot_settings changes
 */
export function subscribeToSettings(callback) {
    const channel = supabase
        .channel('bot_settings_changes')
        .on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'bot_settings'
            },
            (payload) => {
                callback(payload.new, payload.old);
            }
        )
        .subscribe();

    return channel;
}
