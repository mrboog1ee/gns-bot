'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { BotSettings } from '@/lib/supabase';

interface BotControlPanelProps {
    initialSettings?: BotSettings | null;
}

export default function BotControlPanel({ initialSettings }: BotControlPanelProps) {
    const [settings, setSettings] = useState<Partial<BotSettings>>({
        bot_token: '',
        bot_name: 'GNS Bot',
        bot_description: 'A powerful music bot for Discord',
        bot_avatar_url: '',
        status: true
    });
    const [saving, setSaving] = useState(false);
    const [showToken, setShowToken] = useState(false);

    useEffect(() => {
        if (initialSettings) {
            setSettings(initialSettings);
        }
    }, [initialSettings]);

    const handleSave = async () => {
        if (!settings.bot_token) {
            toast.error('Bot token is required');
            return;
        }

        setSaving(true);
        try {
            const response = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save settings');
            }

            if (data.token_changed) {
                toast.success('Settings saved! Bot is restarting with new token...');
            } else {
                toast.success('Settings saved successfully!');
            }

            setSettings(data);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card className="border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl">
            <CardHeader className="border-b border-white/10">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-2xl font-semibold text-white">Bot Control Panel</CardTitle>
                        <CardDescription className="text-gray-400">
                            Configure your Discord bot identity and credentials
                        </CardDescription>
                    </div>
                    <Badge
                        variant={settings.status ? 'default' : 'secondary'}
                        className={settings.status
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }
                    >
                        {settings.status ? '● Online' : '○ Offline'}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Bot Token */}
                <div className="space-y-2">
                    <Label htmlFor="bot_token" className="text-gray-300 font-medium">
                        Bot Token
                    </Label>
                    <div className="relative">
                        <Input
                            id="bot_token"
                            type={showToken ? 'text' : 'password'}
                            value={settings.bot_token || ''}
                            onChange={(e) => setSettings({ ...settings, bot_token: e.target.value })}
                            placeholder="Enter your Discord bot token"
                            className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 pr-20 focus:border-blue-500/50 focus:ring-blue-500/20"
                        />
                        <button
                            type="button"
                            onClick={() => setShowToken(!showToken)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white transition-colors"
                        >
                            {showToken ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    <p className="text-xs text-gray-500">
                        Get your token from the Discord Developer Portal
                    </p>
                </div>

                {/* Bot Name */}
                <div className="space-y-2">
                    <Label htmlFor="bot_name" className="text-gray-300 font-medium">
                        Bot Name
                    </Label>
                    <Input
                        id="bot_name"
                        value={settings.bot_name || ''}
                        onChange={(e) => setSettings({ ...settings, bot_name: e.target.value })}
                        placeholder="Enter bot display name"
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/20"
                    />
                </div>

                {/* Bot Description */}
                <div className="space-y-2">
                    <Label htmlFor="bot_description" className="text-gray-300 font-medium">
                        Bot Description
                    </Label>
                    <Textarea
                        id="bot_description"
                        value={settings.bot_description || ''}
                        onChange={(e) => setSettings({ ...settings, bot_description: e.target.value })}
                        placeholder="Describe what your bot does"
                        rows={3}
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/20 resize-none"
                    />
                </div>

                {/* Avatar URL */}
                <div className="space-y-2">
                    <Label htmlFor="bot_avatar_url" className="text-gray-300 font-medium">
                        Avatar URL
                    </Label>
                    <div className="flex gap-4 items-center">
                        <Input
                            id="bot_avatar_url"
                            value={settings.bot_avatar_url || ''}
                            onChange={(e) => setSettings({ ...settings, bot_avatar_url: e.target.value })}
                            placeholder="https://example.com/avatar.png"
                            className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-blue-500/50 focus:ring-blue-500/20 flex-1"
                        />
                        {settings.bot_avatar_url && (
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-white/10 flex-shrink-0 ring-2 ring-white/20">
                                <img
                                    src={settings.bot_avatar_url}
                                    alt="Bot Avatar"
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23333" width="100" height="100"/><text x="50" y="60" text-anchor="middle" fill="%23666" font-size="40">?</text></svg>';
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Toggle */}
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <div>
                        <Label htmlFor="status" className="text-gray-300 font-medium">
                            Bot Status
                        </Label>
                        <p className="text-xs text-gray-500 mt-1">
                            Toggle the bot on or off
                        </p>
                    </div>
                    <Switch
                        id="status"
                        checked={settings.status || false}
                        onCheckedChange={(checked) => setSettings({ ...settings, status: checked })}
                        className="data-[state=checked]:bg-emerald-500"
                    />
                </div>

                {/* Save Button */}
                <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium py-6 text-lg shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-blue-500/40"
                >
                    {saving ? (
                        <span className="flex items-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Saving...
                        </span>
                    ) : (
                        'Save Configuration'
                    )}
                </Button>
            </CardContent>
        </Card>
    );
}
