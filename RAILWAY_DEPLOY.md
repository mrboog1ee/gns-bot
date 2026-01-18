# Railway Deployment Guide - GNS Bot

## 🚀 Deploy to Railway

### Prerequisites
1. A [Railway.app](https://railway.app) account (GitHub login recommended)
2. A [Supabase](https://supabase.com) project with the `bot_settings` table created
3. A Discord Bot Token from [Discord Developer Portal](https://discord.com/developers/applications)

---

## Step 1: Create Railway Project

1. Go to [Railway Dashboard](https://railway.app/dashboard)
2. Click **"New Project"** → **"Empty Project"**
3. Name it: `gns-bot`

---

## Step 2: Deploy Dashboard

1. In your Railway project, click **"+ New"** → **"GitHub Repo"**
2. Select your repository and set **Root Directory** to: `dashboard`
3. Add these environment variables in the **Variables** tab:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

4. Railway will auto-deploy. Click **"Generate Domain"** to get your dashboard URL.

---

## Step 3: Deploy Bot

1. In the same project, click **"+ New"** → **"GitHub Repo"**
2. Select the same repo but set **Root Directory** to: `bot`
3. Add these environment variables:

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
DISCORD_CLIENT_ID=your-discord-application-id
```

4. The bot will auto-start with the manager script.

---

## Step 4: Register Slash Commands

After the bot is deployed, you need to register commands once:

### Option A: Run locally
```bash
cd bot
npm run deploy
```

### Option B: Use Railway shell
1. Click on your bot service in Railway
2. Go to **"Deployments"** → Click latest deployment
3. Click **"View Logs"** → **"Open Shell"**
4. Run: `npm run deploy`

---

## Step 5: Configure Bot via Dashboard

1. Open your Railway dashboard URL
2. Enter your Discord Bot Token
3. Configure bot name, description, avatar
4. Toggle status to **ON**
5. The bot will automatically start!

---

## ⚙️ Environment Variables Summary

### Dashboard Service:
| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |

### Bot Service:
| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase service role key |
| `DISCORD_CLIENT_ID` | Discord Application ID |

---

## 🔧 Troubleshooting

**Bot not starting?**
- Check Railway logs for errors
- Verify all environment variables are set
- Ensure bot token is added in the dashboard

**Commands not appearing?**
- Run `npm run deploy` to register slash commands
- Wait up to 1 hour for global commands to propagate

**Dashboard not loading?**
- Check Supabase credentials are correct
- Verify the build completed successfully in Railway

---

## 💡 Tips

- Railway's free tier includes 500 hours/month - enough for 24/7 bot hosting
- Use Railway's **Observability** tab for real-time logs
- Set up **GitHub Actions** for automatic deployments on push
