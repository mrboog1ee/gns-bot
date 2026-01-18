import { fork } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { subscribeToSettings, getBotSettings } from './lib/supabase.js';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let botProcess = null;
let currentToken = null;

console.log('╔════════════════════════════════════════╗');
console.log('║     GNS Bot Manager - Starting...      ║');
console.log('╚════════════════════════════════════════╝');

/**
 * Start the bot process
 */
function startBot() {
    console.log('\n🚀 Starting bot process...');

    botProcess = fork(join(__dirname, 'index.js'), [], {
        stdio: ['pipe', 'pipe', 'pipe', 'ipc']
    });

    botProcess.stdout.on('data', (data) => {
        process.stdout.write(data);
    });

    botProcess.stderr.on('data', (data) => {
        process.stderr.write(data);
    });

    botProcess.on('exit', (code) => {
        console.log(`\n⚡ Bot process exited with code ${code}`);
        botProcess = null;
    });

    botProcess.on('error', (error) => {
        console.error('❌ Bot process error:', error);
    });
}

/**
 * Stop the bot process gracefully
 */
async function stopBot() {
    return new Promise((resolve) => {
        if (!botProcess) {
            resolve();
            return;
        }

        console.log('\n🛑 Stopping bot process...');

        botProcess.on('exit', () => {
            botProcess = null;
            resolve();
        });

        // Send SIGTERM for graceful shutdown
        botProcess.kill('SIGTERM');

        // Force kill after 5 seconds if not stopped
        setTimeout(() => {
            if (botProcess) {
                console.log('⚠️  Force killing bot process...');
                botProcess.kill('SIGKILL');
                botProcess = null;
                resolve();
            }
        }, 5000);
    });
}

/**
 * Restart the bot process
 */
async function restartBot(reason = 'Unknown reason') {
    console.log(`\n🔄 Restarting bot: ${reason}`);
    await stopBot();

    // Wait a moment before restarting
    await new Promise(resolve => setTimeout(resolve, 2000));

    startBot();
}

/**
 * Handle settings changes from Supabase
 */
function onSettingsChange(newSettings, oldSettings) {
    console.log('\n📡 Settings change detected!');

    // Check if token changed
    if (newSettings.bot_token !== oldSettings.bot_token) {
        console.log('🔑 Bot token changed!');
        currentToken = newSettings.bot_token;
        restartBot('Token changed via dashboard');
        return;
    }

    // Check if status changed
    if (newSettings.status !== oldSettings.status) {
        if (newSettings.status) {
            console.log('✅ Bot enabled');
            if (!botProcess) {
                startBot();
            }
        } else {
            console.log('⏸️  Bot disabled');
            stopBot();
        }
        return;
    }

    // Check if name/description/avatar changed
    if (
        newSettings.bot_name !== oldSettings.bot_name ||
        newSettings.bot_description !== oldSettings.bot_description ||
        newSettings.bot_avatar_url !== oldSettings.bot_avatar_url
    ) {
        console.log('📝 Bot identity updated');
        // For identity changes, we'd need to restart to apply them
        // This could be optimized to update without restart using Discord API
        restartBot('Identity changed via dashboard');
    }
}

/**
 * Initialize the manager
 */
async function init() {
    // Get initial settings
    const settings = await getBotSettings();

    if (!settings) {
        console.log('\n⚠️  No bot settings found in database.');
        console.log('Please configure your bot via the dashboard at http://localhost:3000');
        console.log('\n👀 Waiting for settings...');
    } else {
        currentToken = settings.bot_token;

        if (settings.status && settings.bot_token) {
            startBot();
        } else if (!settings.bot_token) {
            console.log('\n⚠️  No bot token configured.');
            console.log('Please add your token via the dashboard.');
        } else if (!settings.status) {
            console.log('\n⏸️  Bot is disabled in settings.');
        }
    }

    // Subscribe to settings changes
    console.log('\n📡 Subscribing to database changes...');
    subscribeToSettings(onSettingsChange);

    console.log('✅ Manager is now monitoring for changes.\n');
}

// Handle manager shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Manager shutting down...');
    await stopBot();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Manager shutting down...');
    await stopBot();
    process.exit(0);
});

// Start the manager
init();
