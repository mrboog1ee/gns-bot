'use client';

import { useEffect, useState } from 'react';
import BotControlPanel from '@/components/dashboard/BotControlPanel';
import MusicHub from '@/components/dashboard/MusicHub';
import { BotSettings } from '@/lib/supabase';
import { Separator } from '@/components/ui/separator';

export default function Home() {
  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute -bottom-40 right-1/3 w-72 h-72 bg-pink-500/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}
      />

      <div className="relative z-10 container mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-xl shadow-purple-500/30">
              <span className="text-2xl">🎵</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">
                GNS Bot
              </h1>
              <p className="text-gray-400">
                Cloud-synced Discord Music Bot Dashboard
              </p>
            </div>
          </div>
          <Separator className="bg-white/10" />
        </header>

        {/* Main Content */}
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-purple-500/30 border-t-purple-500 animate-spin" />
              <p className="text-gray-400 animate-pulse">Loading dashboard...</p>
            </div>
          </div>
        ) : (
          <main className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Control Panel */}
            <div className="space-y-6">
              <BotControlPanel initialSettings={settings} />
            </div>

            {/* Right Column - Music Hub */}
            <div className="space-y-6">
              <MusicHub
                currentSong={settings?.current_song}
                currentServer={settings?.current_server}
                isPlaying={!!settings?.current_song}
              />

              {/* Quick Stats Card */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-black/40 backdrop-blur-xl rounded-xl border border-white/10 text-center">
                  <p className="text-3xl font-bold text-white">0</p>
                  <p className="text-xs text-gray-400 mt-1">Servers</p>
                </div>
                <div className="p-4 bg-black/40 backdrop-blur-xl rounded-xl border border-white/10 text-center">
                  <p className="text-3xl font-bold text-white">0</p>
                  <p className="text-xs text-gray-400 mt-1">Active Users</p>
                </div>
                <div className="p-4 bg-black/40 backdrop-blur-xl rounded-xl border border-white/10 text-center">
                  <p className="text-3xl font-bold text-white">0</p>
                  <p className="text-xs text-gray-400 mt-1">Songs Played</p>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-white/10 text-center text-gray-500 text-sm">
          <p>GNS Bot Dashboard • Built with Next.js & Supabase</p>
        </footer>
      </div>
    </div>
  );
}
