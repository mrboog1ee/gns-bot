import { NextResponse } from 'next/server';
import { createServerClient, BotSettings } from '@/lib/supabase';

// GET: Fetch bot settings
export async function GET() {
    try {
        const supabase = createServerClient();

        const { data, error } = await supabase
            .from('bot_settings')
            .select('*')
            .limit(1)
            .single();

        if (error && error.code !== 'PGRST116') {
            throw error;
        }

        // If no settings exist, return default values
        if (!data) {
            return NextResponse.json({
                id: null,
                bot_token: '',
                bot_name: 'GNS Bot',
                bot_description: 'A powerful music bot for Discord',
                bot_avatar_url: '',
                status: false,
                current_song: null,
                current_server: null
            });
        }

        return NextResponse.json(data);
    } catch (error) {
        console.error('Error fetching settings:', error);
        return NextResponse.json(
            { error: 'Failed to fetch settings' },
            { status: 500 }
        );
    }
}

// POST: Create initial settings
export async function POST(request: Request) {
    try {
        const supabase = createServerClient();
        const body = await request.json();

        const { data, error } = await supabase
            .from('bot_settings')
            .insert([{
                bot_token: body.bot_token,
                bot_name: body.bot_name,
                bot_description: body.bot_description,
                bot_avatar_url: body.bot_avatar_url || null,
                status: body.status ?? true
            }])
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(data, { status: 201 });
    } catch (error) {
        console.error('Error creating settings:', error);
        return NextResponse.json(
            { error: 'Failed to create settings' },
            { status: 500 }
        );
    }
}

// PUT: Update settings
export async function PUT(request: Request) {
    try {
        const supabase = createServerClient();
        const body = await request.json();

        // First check if we have an existing record
        const { data: existing } = await supabase
            .from('bot_settings')
            .select('id, bot_token')
            .limit(1)
            .single();

        const tokenChanged = existing && existing.bot_token !== body.bot_token;

        if (existing) {
            // Update existing record
            const { data, error } = await supabase
                .from('bot_settings')
                .update({
                    bot_token: body.bot_token,
                    bot_name: body.bot_name,
                    bot_description: body.bot_description,
                    bot_avatar_url: body.bot_avatar_url || null,
                    status: body.status,
                    updated_at: new Date().toISOString()
                })
                .eq('id', existing.id)
                .select()
                .single();

            if (error) throw error;

            return NextResponse.json({
                ...data,
                token_changed: tokenChanged
            });
        } else {
            // Create new record
            const { data, error } = await supabase
                .from('bot_settings')
                .insert([{
                    bot_token: body.bot_token,
                    bot_name: body.bot_name,
                    bot_description: body.bot_description,
                    bot_avatar_url: body.bot_avatar_url || null,
                    status: body.status ?? true
                }])
                .select()
                .single();

            if (error) throw error;

            return NextResponse.json({ ...data, token_changed: false }, { status: 201 });
        }
    } catch (error) {
        console.error('Error updating settings:', error);
        return NextResponse.json(
            { error: 'Failed to update settings' },
            { status: 500 }
        );
    }
}
