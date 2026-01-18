# GNS Bot - Discord Music Bot with Cloud-Synced Dashboard

A full-stack Discord Music Bot with a Next.js management dashboard, featuring real-time configuration updates and graceful bot restarts.

## 🚀 Features

- **Cloud-Synced Configuration**: All bot settings stored in Supabase
- **Dynamic Bot Restart**: Automatic restart when token changes via dashboard
- **Music Playback**: YouTube, Spotify, and more via DisTube
- **Slash Commands**: `/play`, `/skip`, `/stop`, `/queue`, `/nowplaying`
- **Real-time Dashboard**: Dark mode, glassmorphism UI with live updates
- **Music Hub**: View current song across servers

## 📋 Prerequisites

- Node.js 18+
- A Supabase account
- A Discord Application with Bot Token

## 🛠️ Setup

### 1. Database Setup (Supabase)

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run:

```sql
CREATE TABLE bot_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bot_token TEXT NOT NULL,
  bot_name VARCHAR(100) NOT NULL DEFAULT 'GNS Bot',
  bot_description TEXT DEFAULT 'A powerful music bot',
  bot_avatar_url TEXT,
  status BOOLEAN DEFAULT true,
  current_song TEXT,
  current_server TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable real-time subscriptions
ALTER PUBLICATION supabase_realtime ADD TABLE bot_settings;
```

3. Copy your project URL and keys from Project Settings > API

### 2. Discord Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to Bot > Reset Token > Copy the token
4. Enable these Privileged Gateway Intents:
   - Server Members Intent (if needed)
   - Message Content Intent
5. Go to OAuth2 > URL Generator:
   - Scopes: `bot`, `applications.commands`
   - Permissions: `Send Messages`, `Connect`, `Speak`, `Use Slash Commands`
6. Copy the generated URL and invite the bot to your server

### 3. Dashboard Setup

```bash
cd dashboard

# Create .env.local file
cp ../.env.example .env.local

# Edit .env.local with your Supabase credentials:
# NEXT_PUBLIC_SUPABASE_URL=your_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Install dependencies
npm install

# Start the dashboard
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the dashboard.

### 4. Bot Setup

```bash
cd bot

# Edit .env file with your credentials:
# SUPABASE_URL=your_url
# SUPABASE_SERVICE_KEY=your_service_role_key
# DISCORD_CLIENT_ID=your_application_id

# Install dependencies
npm install

# Deploy slash commands (one-time)
npm run deploy

# Start the bot with manager
npm run start
```

## 📁 Project Structure

```
dcbot/
├── dashboard/              # Next.js Dashboard
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx   # Main dashboard
│   │   │   └── api/       # API routes
│   │   ├── lib/           # Supabase client
│   │   └── components/    # UI components
│   └── package.json
│
├── bot/                    # Discord Bot
│   ├── src/
│   │   ├── index.js       # Bot entry point
│   │   ├── manager.js     # Config sync manager
│   │   ├── deploy-commands.js
│   │   ├── commands/      # Slash commands
│   │   └── lib/           # Supabase client
│   └── package.json
│
└── README.md
```

## 🎮 Commands

| Command | Description |
|---------|-------------|
| `/play <query>` | Play a song from YouTube or other sources |
| `/skip` | Skip the current song |
| `/stop` | Stop playback and clear queue |
| `/queue` | Show the current queue |
| `/nowplaying` | Display the current song with progress |

## 🔄 How Dynamic Restart Works

1. The Manager script (`npm run start`) monitors Supabase for changes
2. When you update the bot token via the dashboard, it detects the change
3. The bot process is gracefully stopped
4. A new bot process starts with the updated token
5. All without manual intervention!

## 📝 License

MIT
