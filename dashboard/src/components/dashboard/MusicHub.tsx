'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface MusicHubProps {
    currentSong?: string | null;
    currentServer?: string | null;
    isPlaying?: boolean;
}

export default function MusicHub({ currentSong, currentServer, isPlaying = false }: MusicHubProps) {
    return (
        <Card className="border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl overflow-hidden">
            <CardHeader className="border-b border-white/10">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-2xl font-semibold text-white flex items-center gap-3">
                            <span className="text-3xl">🎵</span>
                            Music Hub
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                            Currently playing across servers
                        </CardDescription>
                    </div>
                    <Badge
                        variant="secondary"
                        className={isPlaying
                            ? 'bg-green-500/20 text-green-400 border border-green-500/30 animate-pulse'
                            : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                        }
                    >
                        {isPlaying ? '♪ Playing' : '◼ Idle'}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="p-6">
                {currentSong ? (
                    <div className="space-y-4">
                        {/* Now Playing Card */}
                        <div className="relative p-6 bg-gradient-to-br from-purple-900/40 to-blue-900/40 rounded-2xl border border-white/10 overflow-hidden">
                            {/* Animated Background */}
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10 animate-pulse" />

                            {/* Vinyl Animation */}
                            <div className="absolute -right-8 -top-8 w-32 h-32 opacity-20">
                                <div className={`w-full h-full rounded-full bg-gradient-to-br from-gray-700 to-gray-900 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }}>
                                    <div className="absolute inset-4 rounded-full bg-gray-800" />
                                    <div className="absolute inset-[40%] rounded-full bg-gray-600" />
                                </div>
                            </div>

                            <div className="relative z-10 space-y-3">
                                <p className="text-xs uppercase tracking-widest text-purple-400 font-medium">Now Playing</p>
                                <h3 className="text-xl font-bold text-white line-clamp-2">{currentSong}</h3>
                                {currentServer && (
                                    <p className="text-sm text-gray-400 flex items-center gap-2">
                                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                        {currentServer}
                                    </p>
                                )}
                            </div>

                            {/* Progress Bar Mockup */}
                            <div className="relative z-10 mt-6 space-y-2">
                                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000"
                                        style={{ width: '45%' }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs text-gray-500">
                                    <span>1:23</span>
                                    <span>3:45</span>
                                </div>
                            </div>
                        </div>

                        {/* Control Buttons Mockup */}
                        <div className="flex items-center justify-center gap-4">
                            <button className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all">
                                ⏮
                            </button>
                            <button className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-105">
                                {isPlaying ? '⏸' : '▶'}
                            </button>
                            <button className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all">
                                ⏭
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4 opacity-30">🎧</div>
                        <p className="text-gray-400 text-lg">No music playing</p>
                        <p className="text-gray-500 text-sm mt-2">
                            Use <code className="px-2 py-1 bg-white/10 rounded text-purple-400">/play</code> in Discord to start
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
