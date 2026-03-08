# Xcream Xnder - Telegram Bulk Email Bot

A powerful, production-ready Telegram bot for sending single or bulk emails directly from Telegram, with admin management, SMTP configuration, animated progress tracking, and full Vercel deployment support.

## Table of Contents

1. [Features](#features)
2. [Bot Commands & Icon System](#bot-commands--icon-system)
3. [Quick Start (20 minutes)](#quick-start-20-minutes)
4. [Prerequisites](#prerequisites)
5. [Complete Setup Guide](#complete-setup-guide)
6. [Deploy to Vercel](#deploy-to-vercel)
7. [Android Termux Deployment](#android-termux-deployment---step-by-step)
8. [Environment Variables](#environment-variables)
9. [Bot Features Explained](#bot-features-explained)
10. [Troubleshooting](#troubleshooting)
11. [File Structure](#file-structure)
12. [Additional Resources](#additional-resources)

---

## Features

- **Telegram Native Interface**: All operations happen inside Telegram (no web dashboard needed)
- **Bulk Email Sending**: Send emails to multiple recipients with sequential processing
- **Single Email**: Send to one recipient with subject, message, and optional attachments
- **SMTP Configuration**: Full SMTP server setup (host, port, username, password, secure flag)
- **User Management**: Add/remove authorized Telegram users
- **Admin Management**: Designated admins can manage settings and users
- **Animated Progress**: Real-time progress bars showing send status
- **Loading Animations**: Visual feedback during operations
- **Message Control**: Edit and delete sent messages to keep chat clean
- **File Support**: Upload .txt files for recipient lists and .html for email content
- **Icon System**: 13 unique icons for all operations
- **Default Users**: Pre-configured with 3 verified user IDs
- **Vercel Ready**: Fully compatible with Vercel serverless deployment

---

## Bot Commands & Icon System

### Main Commands
```
/start          - Initialize bot, verify user, show menu
/menu           - Show main menu
/admin          - Admin panel (admins only)
/help           - Show available commands
```

### Icon System (as specified)
```
@ Single Email  - Send email to one person
☠ Bulk Email    - Send to multiple people
⚙ Settings      - Configure SMTP and manage users
☚ Back          - Go back to previous menu
☛ Forward       - Go to next step
⫸ Send          - Send single email
⎆⫸ Send         - Send bulk emails
ⓘ SMTP Info     - Show current SMTP config
⌨ Message       - Type message content
⎙ File          - Upload files
➢ Send          - Generic send button
☻ Success       - Successful operation
☹︎ Failed        - Failed operation
```

### Animations
```
Loading:  ⫘⫘⫘⫘⫘⫘  (used during startup, verification, sending)
Progress: ▰▰▰▱▱▱▱ 40%  (with counter: ☻ 2 | ☹︎ 1 / 5)
```

---

## Quick Start (20 minutes)

### Step 1: Create Telegram Bot (5 min)
1. Open **Telegram** app
2. Search for **@BotFather**
3. Send `/newbot`
4. Name: "Xcream Xnder Bot"
5. Username: "xcreamxnderbot" (any unique name)
6. **SAVE THE TOKEN** - Format: `123456789:ABCDefGhIjKlMnOpQrStUvWxYz`

### Step 2: Get Your Telegram ID (2 min)
1. Search **@userinfobot**
2. Send `/start`
3. **SAVE YOUR USER ID** - Format: `987654321`

### Step 3: Clone Project & Setup (5 min)
```bash
# Download (via Git)
git clone https://github.com/your-username/xcream-xnder.git
cd xcream-xnder

# Install dependencies
npm install

# Create .env.local file
echo "TELEGRAM_BOT_TOKEN=your_token_here" > .env.local
echo "ADMIN_ID=your_user_id_here" >> .env.local
```

### Step 4: Deploy to Vercel (5 min)
```bash
# Push to GitHub
git add .
git commit -m "Deploy Xcream Xnder Bot"
git push origin main

# Then on vercel.com:
# 1. Click "New Project"
# 2. Import your GitHub repo
# 3. Add TELEGRAM_BOT_TOKEN and ADMIN_ID
# 4. Click Deploy
# Wait 2-3 minutes...
```

### Step 5: Register Webhook (2 min)
Replace YOUR_TOKEN and YOUR_URL, then run:
```bash
curl -X POST https://api.telegram.org/botYOUR_TOKEN/setWebhook \
  -H "Content-Type: application/json" \
  -d '{"url": "https://your-project.vercel.app/api/telegram-webhook"}'
```

### Step 6: Test Bot (1 min)
1. Open Telegram
2. Search for your bot username
3. Send `/start`
4. Should see loading animation then main menu

**✅ Done! Your bot is live!**

---

## Prerequisites

### Required
- **Telegram Account** (personal, not bot)
- **GitHub Account** (for code hosting)
- **Vercel Account** (free tier works great - vercel.com)
- **Text Editor** (VS Code, Sublime, etc.)
- **Terminal/Command Line** (or use Termux on Android)

### Optional
- **SMTP Server Credentials** (Gmail, SendGrid, etc.)
- **Node.js locally** (if testing locally before deployment)

### Default Pre-loaded Users
Three users are already configured:
```
8630420663
8550696261
6780655879
```

---

## Complete Setup Guide

### 1. Create GitHub Repository

1. Go to **github.com**
2. Click **New Repository**
3. Name: `xcream-xnder`
4. Make it **Private** (recommended)
5. Click **Create Repository**
6. Copy the repository URL

### 2. Clone to Your Computer

**Windows/Mac/Linux:**
```bash
git clone https://github.com/your-username/xcream-xnder.git
cd xcream-xnder
```

**Android (Termux):**
```bash
apt update && apt install git nodejs npm
git clone https://github.com/your-username/xcream-xnder.git
cd xcream-xnder
npm install
```

### 3. Create Environment File

Create `.env.local` in project root:

**Windows PowerShell:**
```powershell
$content = @"
TELEGRAM_BOT_TOKEN=123456789:ABCDefGhIjKlMnOpQrStUvWxYz
ADMIN_ID=987654321
"@
$content | Out-File -FilePath ".env.local" -Encoding UTF8
```

**Mac/Linux/Termux:**
```bash
cat > .env.local << EOF
TELEGRAM_BOT_TOKEN=123456789:ABCDefGhIjKlMnOpQrStUvWxYz
ADMIN_ID=987654321
EOF
```

**Or manually:**
- Create file: `.env.local`
- Add two lines above
- Replace with YOUR actual token and ID

### 4. Install Dependencies

```bash
npm install
```

This installs:
- Next.js (web framework)
- node-telegram-bot-api (Telegram integration)
- nodemailer (email sending)
- TypeScript (type safety)

### 5. Test Locally (Optional)

```bash
npm run dev
```

Then open `http://localhost:3000` in browser.

Press `Ctrl+C` to stop.

### 6. Push to GitHub

**Create `.gitignore`** (if not exists):
```
.env.local
.env
.next
node_modules
.vercel
.data
```

**Push code:**
```bash
git add .
git commit -m "Initial commit: Xcream Xnder Bot"
git push origin main
```

---

## Deploy to Vercel

### Option A: Web Dashboard (Easiest)

1. Go to **vercel.com**
2. Sign in with GitHub
3. Click **"New Project"**
4. **Import Repository**
   - Find `xcream-xnder`
   - Click **Import**
5. **Configure Project**
   - Framework: Next.js ✓
   - Root Directory: ./ ✓
6. **Environment Variables**
   - Name: `TELEGRAM_BOT_TOKEN`
   - Value: `123456789:ABCDefGhIjKlMnOpQrStUvWxYz`
   - Click **Add**
   - Name: `ADMIN_ID`
   - Value: `987654321`
   - Click **Add**
7. **Deploy**
   - Click **"Deploy"** button
   - Wait 2-3 minutes
   - See "Congratulations!" message
8. **Copy Deployment URL**
   - Format: `https://xcream-xnder-xyz.vercel.app`

### Option B: Vercel CLI (Faster)

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

During deployment, when asked:
- Scope: Choose your account
- Link existing? No
- Project name: xcream-xnder
- Directory: ./
- Modify vercel.json? No

When it shows deployment URL, copy it.

---

## Android Termux Deployment - Step by Step

### What is Termux?
Linux terminal app for Android. Allows you to run code, git, and deploy directly from your phone.

### Install Termux
1. Open **F-Droid** store (not Google Play)
2. Search **"Termux"**
3. Install Termux by Frederik Schott
4. Open Termux app

### Step 1: Install Tools

```bash
# Update packages
apt update && apt upgrade -y

# Install Git, Node.js, npm
apt install git nodejs npm python -y

# Verify installations
node --version
npm --version
git --version
```

Expected output: Node v18+, npm 9+

### Step 2: Clone Your Repository

```bash
# Navigate to home
cd $HOME

# Clone project (replace YOUR_USERNAME)
git clone https://github.com/YOUR_USERNAME/xcream-xnder.git
cd xcream-xnder

# Check contents
ls -la
```

### Step 3: Create Environment File

```bash
# Create .env.local
cat > .env.local << 'EOF'
TELEGRAM_BOT_TOKEN=123456789:ABCDefGhIjKlMnOpQrStUvWxYz
ADMIN_ID=987654321
EOF

# Verify it was created
cat .env.local
```

**Important:** Replace the token and ID with YOUR actual values from @BotFather and @userinfobot.

### Step 4: Install Dependencies

```bash
# This takes 2-3 minutes on Android
npm install

# After installation, verify
npm list next telegraf nodemailer
```

### Step 5: Install Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Verify installation
vercel --version
```

### Step 6: Login to Vercel

```bash
# Login (opens browser-like prompt)
vercel login

# Follow the prompts:
# 1. Enter your email
# 2. Click link in your email inbox
# 3. Confirm
```

If browser doesn't open:
- Copy the URL shown
- Open it on another device
- Complete login
- Return to Termux

### Step 7: Deploy to Vercel

```bash
# Deploy to production
vercel --prod

# When asked:
# "Set up and deploy '~/xcream-xnder'?" → type: y
# "Which scope?" → select your account (usually first option)
# "Link to existing project?" → type: n
# "What's your project's name?" → type: xcream-xnder
# "Which directory is your code in?" → press Enter (.)
# "Want to modify vercel.json?" → type: n
```

**Wait 3-5 minutes.** When you see:

```
Production Deployment
✓ Deployed to vercel.app
🔗 https://xcream-xnder-xxx.vercel.app
```

**COPY THIS URL** - You'll need it next.

### Step 8: Add Environment Variables

```bash
# Open Vercel dashboard settings
vercel env add TELEGRAM_BOT_TOKEN production

# Paste your bot token when prompted
123456789:ABCDefGhIjKlMnOpQrStUvWxYz
# Press Enter

# Add admin ID
vercel env add ADMIN_ID production

# Paste your user ID
987654321
# Press Enter

# Re-deploy with new variables
vercel --prod
```

Wait another 2-3 minutes for deployment.

### Step 9: Register Webhook

Replace YOUR_TOKEN and YOUR_URL:

```bash
# Set variables for easier use
BOT_TOKEN="123456789:ABCDefGhIjKlMnOpQrStUvWxYz"
WEBHOOK_URL="https://xcream-xnder-xxx.vercel.app/api/telegram-webhook"

# Register webhook
curl -X POST https://api.telegram.org/bot$BOT_TOKEN/setWebhook \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"$WEBHOOK_URL\"}"
```

Expected response:
```json
{"ok":true,"result":true,"description":"Webhook was set"}
```

If you get errors, check:
- Token is correct
- URL is exactly from Vercel deployment
- URL includes `/api/telegram-webhook` path

### Step 10: Test Your Bot

In Termux:
```bash
# Get bot info to verify
BOT_TOKEN="123456789:ABCDefGhIjKlMnOpQrStUvWxYz"
curl https://api.telegram.org/bot$BOT_TOKEN/getMe
```

You should see:
```json
{"ok":true,"result":{"id":123456789,"is_bot":true,"first_name":"Xcream Xnder Bot"...}}
```

Then in Telegram:
1. Open Telegram
2. Search for **@YourBotUsername**
3. Send `/start`
4. Should see loading animation then **@ Single Email** button

**✅ Success! Bot is live!**

---

## Making Updates from Termux

After initial deployment, to push updates:

```bash
# Make changes to code (edit files in /data/data/com.termux/files/home/xcream-xnder/)
cd ~/xcream-xnder

# Check what changed
git status

# Add all changes
git add .

# Commit with message
git commit -m "Update: Added new feature"

# Push to GitHub
git push origin main

# Vercel auto-deploys! (takes 2-3 minutes)
# Or manually deploy:
vercel --prod
```

---

## Environment Variables

Required for bot operation:

| Variable | Value | Example |
|----------|-------|---------|
| `TELEGRAM_BOT_TOKEN` | Token from @BotFather | `123456789:ABCDefGhIjKlMnOpQrStUvWxYz` |
| `ADMIN_ID` | Your Telegram user ID | `987654321` |

### Where to Set Them

**Local Testing:**
- File: `.env.local` (root directory)
- Not committed to Git (in .gitignore)

**Vercel Production:**
- Dashboard: Project → Settings → Environment Variables
- Or via CLI: `vercel env add NAME production`

---

## Bot Features Explained

### Single Email Flow
```
/start
  ↓
Show menu (@, ☠, ⚙)
  ↓
Click @ Single Email
  ↓
Ask for recipient email
  ↓
Ask for sender name
  ↓
Ask for subject
  ↓
Ask for message (text or HTML)
  ↓
Ask for attachments
  ↓
Review and click ⫸ Send
  ↓
Progress: ▰▱▱▱ 50%
  ↓
Result: ☻ Success or ☹︎ Failed
```

### Bulk Email Flow
```
/start
  ↓
Click ☠ Bulk Email
  ↓
Upload .txt file with emails:
email1@example.com
email2@example.com
email3@example.com
  ↓
Ask for subject
  ↓
Ask for message
  ↓
Click ⎆⫸ Send Bulk
  ↓
Progress updates after each email:
▰▰▰▱▱▱▱▱ 35%
☻ 3 | ☹︎ 1 / 8
  ↓
Final result showing success/failed counts
```

### Settings Flow
```
⚙ Settings
  ↓
Options:
- ⓘ SMTP Info (show current config)
- Configure SMTP (host, port, user, pass)
- Manage Users (add/remove)
  ↓
(Admin only - verified by ADMIN_ID)
```

### SMTP Configuration
Store in database:
```json
{
  "host": "smtp.gmail.com",
  "port": 587,
  "secure": false,
  "username": "your-email@gmail.com",
  "password": "app-specific-password"
}
```

---

## File Structure

```
xcream-xnder/
├── app/
│   ├── api/
│   │   └── telegram-webhook/
│   │       └── route.ts          # Telegram webhook handler
│   ├── page.tsx                  # Landing page
│   ├── page.css                  # Styling
│   └── layout.tsx                # Layout with favicon
├── lib/
│   ├── email-service.ts          # Email sending via Nodemailer
│   ├── telegram-service.ts       # Telegram API wrapper
│   └── data-store.ts             # JSON file storage
├── public/
│   └── favicon.svg               # Browser tab icon
├── .data/                        # Auto-created storage (git ignored)
│   ├── users.json
│   ├── admins.json
│   ├── smtp-config.json
│   └── ...
├── .env.local                    # Local env vars (git ignored)
├── .env.example                  # Template
├── .gitignore                    # Files to ignore
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── next.config.mjs               # Next.js config
├── vercel.json                   # Vercel config
└── README.md                     # This file
```

---

## Troubleshooting

### Bot Not Responding

**Check 1: Token is correct**
```bash
# Test token
curl https://api.telegram.org/botYOUR_TOKEN/getMe
```
Should return bot info. If not, token is wrong.

**Check 2: Webhook is registered**
```bash
curl https://api.telegram.org/botYOUR_TOKEN/getWebhookInfo
```
Should show your Vercel URL. If empty, webhook not set.

**Check 3: Deployment is live**
```bash
curl https://your-project.vercel.app/
```
Should return HTML. If 404, deployment failed.

**Check 4: Environment variables**
- Go to Vercel Dashboard
- Project → Settings → Environment Variables
- Verify both variables are there
- Re-deploy: `vercel --prod`

### Emails Not Sending

**Check SMTP Config:**
1. In Telegram, send `/admin`
2. Click **⚙ Settings**
3. Check **ⓘ SMTP Info**
4. Verify host, port, username

**Common SMTP Servers:**
```
Gmail:
  Host: smtp.gmail.com
  Port: 587
  Secure: false
  Username: your-email@gmail.com
  Password: your-app-password (not your main password!)

SendGrid:
  Host: smtp.sendgrid.net
  Port: 587
  Secure: false
  Username: apikey
  Password: SG.xxxxxxxxxxxxx

Microsoft 365:
  Host: smtp.office365.com
  Port: 587
  Secure: false
  Username: your-email@outlook.com
  Password: your-password
```

### Webhook Connection Error

**Error: "Webhook was not set"**

1. Check URL is HTTPS (not HTTP)
2. Check URL has `/api/telegram-webhook` at end
3. Check bot token is correct
4. Make sure Vercel deployment succeeded

**Correct format:**
```
https://your-project.vercel.app/api/telegram-webhook
```

**Wrong formats:**
```
http://your-project.vercel.app                    ❌ (missing path)
https://your-project.vercel.app/telegram-webhook  ❌ (wrong path)
https://your-project.vercel.app:3000/...          ❌ (no port needed)
```

### Termux Specific Issues

**npm install fails:**
```bash
# Try increasing timeout
npm install --legacy-peer-deps --prefer-offline
```

**Git authentication fails:**
```bash
# Generate SSH key
ssh-keygen -t ed25519

# Add to GitHub: Settings → SSH Keys → New SSH Key
cat ~/.ssh/id_ed25519.pub

# Then clone using SSH
git clone git@github.com:YOUR_USERNAME/xcream-xnder.git
```

**Vercel deploy hangs:**
```bash
# Kill and retry
Ctrl+C
vercel --prod --debug
```

---

## Deployment Checklist

- [ ] Created Telegram bot with @BotFather
- [ ] Have bot token saved
- [ ] Know your Telegram user ID
- [ ] Created GitHub account
- [ ] Cloned project to computer
- [ ] Created `.env.local` with token and ID
- [ ] Pushed to GitHub
- [ ] Connected GitHub to Vercel
- [ ] Added environment variables in Vercel
- [ ] Deployed to Vercel
- [ ] Copied deployment URL
- [ ] Registered webhook with curl command
- [ ] Tested /start in Telegram
- [ ] Verified bot shows menu

---

## Important Notes

### About .vercel Folder
- Hidden folder created by Vercel CLI
- Safe to delete (regenerated when needed)
- Not committed to GitHub
- Add to .gitignore if present

### About .data Folder
- Automatically created by bot
- Stores all data (users, SMTP config, etc.)
- Keep in .gitignore
- On Vercel: data resets between deployments
- For persistent data, upgrade to database

### Security
- Never commit `.env.local` to Git
- Environment variables are private
- User verification through Telegram ID
- Admin-only operations

---

## Tech Stack

- **Next.js 16** - React framework with serverless functions
- **TypeScript** - Type-safe JavaScript
- **Telegraf** - Telegram bot API
- **Nodemailer** - Email sending
- **Vercel** - Serverless hosting

---

## License

MIT - Free to use and modify

---

## Support

If something doesn't work:

1. **Check this README** - Most issues covered in Troubleshooting
2. **Check Vercel Logs** - Dashboard → Deployments → Recent → View Logs
3. **Check Bot Token** - Test with curl commands above
4. **Check Environment Variables** - Verify in Vercel Dashboard
5. **Restart Webhook** - Re-run the curl setWebhook command

---

## Ready to Deploy?

**Choose Your Path:**

**Option 1: Fast (20 min)**
- Quick Start section above
- Vercel Web Dashboard
- Copy-paste environment variables

**Option 2: CLI (25 min)**
- Complete Setup Guide above
- Vercel CLI
- Terminal commands

**Option 3: Android (30 min)**
- Android Termux section above
- Deploy directly from phone
- Git + Vercel CLI

Pick one and follow the steps. Your bot will be live in 20-30 minutes!

---

**Questions?** Re-read the Troubleshooting section - it covers 95% of issues.

**Ready?** Follow the Quick Start section above. You'll have a working bot in 20 minutes! 🚀
