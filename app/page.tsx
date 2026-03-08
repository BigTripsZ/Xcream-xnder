'use client';

import { useEffect, useState } from 'react';
import './page.css';

export default function Home() {
  const [currentSection, setCurrentSection] = useState('home');
  const [isConnected, setIsConnected] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [deployUrl, setDeployUrl] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [pending, setPending] = useState(0);
  const [status, setStatus] = useState('Checking...');
  const [showSaveToast, setShowSaveToast] = useState(false);

  const [settings, setSettings] = useState({
    welcomeMessage: `Welcome to Xcream Xnder! ✘

I'm your personal bulk email assistant. I can help you send single or bulk emails via SMTP.

Use the menu below to get started!`,
    buttonText: '📧 Start Sending Emails',
    buttonLink: 'https://t.me/XcreamXnder_bot?start=welcome',
  });

  // Load settings on mount
  useEffect(() => {
    const saved = localStorage.getItem('xcreamSettings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  }, []);

  // Initialize border-sweep animation triggers and block right-click/long-press
  useEffect(() => {
    const initializeAnimations = () => {
      document.querySelectorAll('.sweep-trigger').forEach((btn) => {
        btn.addEventListener('mousedown', function () {
          this.classList.remove('sweep-active');
          void (this as HTMLElement).offsetWidth; // Force reflow
          this.classList.add('sweep-active');
          setTimeout(() => {
            this.classList.remove('sweep-active');
          }, 600);
        });
      });
    };

    // Block right-click (context menu)
    const blockRightClick = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Block long press on touch devices
    let touchTimer: NodeJS.Timeout;
    const blockLongPress = (e: TouchEvent) => {
      touchTimer = setTimeout(() => {
        e.preventDefault();
      }, 500); // 500ms = long press
    };

    const cancelLongPress = () => {
      clearTimeout(touchTimer);
    };

    document.addEventListener('contextmenu', blockRightClick);
    document.addEventListener('touchstart', blockLongPress);
    document.addEventListener('touchend', cancelLongPress);

    initializeAnimations();

    return () => {
      // Cleanup event listeners when component unmounts
      document.removeEventListener('contextmenu', blockRightClick);
      document.removeEventListener('touchstart', blockLongPress);
      document.removeEventListener('touchend', cancelLongPress);
      document.querySelectorAll('.sweep-trigger').forEach((btn) => {
        btn.removeEventListener('mousedown', () => {});
      });
    };
  }, [currentSection]); // Re-initialize when section changes since DOM updates

  const generateUrl = () => {
    if (!deployUrl) return '';
    const base = deployUrl.endsWith('/') ? deployUrl.slice(0, -1) : deployUrl;
    const full = base + '/api/telegram-webhook';
    setGeneratedUrl(full);
    return full;
  };

  const updateWebhook = async () => {
    const url = generateUrl();
    if (!url) {
      alert('Please enter a deployment URL');
      return;
    }

    try {
      const response = await fetch('/api/admin/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set', url }),
      });

      if (response.ok) {
        refreshStatus();
      }
    } catch (error) {
      console.error('Failed to update webhook:', error);
    }
  };

  const refreshStatus = async () => {
    try {
      const response = await fetch('/api/admin/webhook');
      const data = await response.json();

      if (data.ok && data.webhook) {
        setIsConnected(true);
        setWebhookUrl(data.webhook.url || 'Configured');
        setPending(data.webhook.pending_update_count || 0);
        setStatus('● Connected');
      } else {
        setIsConnected(false);
        setStatus('Disconnected');
      }
    } catch (error) {
      console.error('Failed to refresh status:', error);
      setIsConnected(false);
      setStatus('Connection Error');
    }
  };

  const deleteWebhook = async () => {
    if (!confirm('Are you sure you want to disconnect the webhook?')) return;

    try {
      const response = await fetch('/api/admin/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete' }),
      });

      if (response.ok) {
        setIsConnected(false);
        setStatus('Disconnected');
        setWebhookUrl('None');
      }
    } catch (error) {
      console.error('Failed to delete webhook:', error);
    }
  };

  const saveSettings = async () => {
    localStorage.setItem('xcreamSettings', JSON.stringify(settings));

    try {
      await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
    }

    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2000);
  };

  const resetSettings = () => {
    if (confirm('Reset all settings to default?')) {
      const defaults = {
        welcomeMessage: `Welcome to Xcream Xnder! ✘

I'm your personal bulk email assistant. I can help you send single or bulk emails via SMTP.

Use the menu below to get started!`,
        buttonText: '📧 Start Sending Emails',
        buttonLink: 'https://t.me/XcreamXnder_bot?start=welcome',
      };
      setSettings(defaults);
      localStorage.setItem('xcreamSettings', JSON.stringify(defaults));
      saveSettings();
    }
  };

  const renderSection = () => {
    const sections: Record<string, JSX.Element> = {
      home: (
        <div id="home" className="section active">
          <div className="title">Xcream Xnder</div>
          <div className="subtitle">Telegram Bulk Email Sender Bot</div>

          <div className="card sweep-trigger">
            <h3>⌬ Launch Bot</h3>
            <p>Click below to open Telegram and start interacting with your bot instantly.</p>
            <a
              href="https://t.me/XcreamXnder_bot?start=admin"
              target="_blank"
              rel="noopener noreferrer"
              className="button tg-button sweep-trigger"
            >
              Open in Telegram
            </a>
          </div>

          <div className="card sweep-trigger">
            <h3>Welcome</h3>
            <p>
              Xcream Xnder is a Telegram bot designed to send single or bulk emails using SMTP
              servers. The system operates fully inside Telegram and provides animated progress
              bars, SMTP configuration, and user access management.
            </p>
            <button className="menuBtn sweep-trigger" onClick={() => setCurrentSection('how')}>
              How The Bot Works
            </button>
            <button className="menuBtn sweep-trigger" onClick={() => setCurrentSection('setup')}>
              Setup Guide
            </button>
            <button className="menuBtn sweep-trigger" onClick={() => setCurrentSection('admin')}>
              Bot Admin Panel
            </button>
            <button className="menuBtn sweep-trigger" onClick={() => setCurrentSection('settings')}>
              ⚙ Bot Settings
            </button>
          </div>
        </div>
      ),

      how: (
        <div id="how" className="section active">
          <div className="title">How It Works</div>

          <div className="card sweep-trigger">
            <h3>System Overview</h3>
            <p>
              The bot connects to Telegram through a webhook endpoint. All commands and
              operations are processed through your server.
            </p>
            <p>Users interact with the bot through menus which guide them through email sending steps.</p>
          </div>

          <div className="card sweep-trigger">
            <h3>Email Sending Flow</h3>
            <p>1. User selects Single Email or Bulk Email.</p>
            <p>2. The bot collects required fields:</p>
            <p>
              • Recipient emails
              <br />
              • Sender name
              <br />
              • Subject
              <br />
              • Sender address
              <br />
              • Message content
              <br />
              • Attachments (optional)
            </p>
            <p>3. The bot connects to the configured SMTP server.</p>
            <p>4. Emails are sent sequentially while showing progress bars.</p>
          </div>

          <div className="card sweep-trigger">
            <h3>Security</h3>
            <p>
              Only approved Telegram IDs can access the bot. Administrators can add or remove
              users directly from Telegram.
            </p>
          </div>
        </div>
      ),

      setup: (
        <div id="setup" className="section active">
          <div className="title">Setup Guide</div>

          <div className="card sweep-trigger">
            <h3>Step 1 — Create Telegram Bot</h3>
            <p>Open Telegram and start a chat with @BotFather.</p>
            <p>
              Use the command: <b>/newbot</b>
            </p>
            <p>Follow the prompts to generate your bot token.</p>
          </div>

          <div className="card sweep-trigger">
            <h3>Step 2 — Deploy Server</h3>
            <p>Upload the project to GitHub and connect the repository to Vercel.</p>
            <p>
              Once deployed you will receive a public domain such as:
              <br />
              https://yourproject.vercel.app
            </p>
          </div>

          <div className="card sweep-trigger">
            <h3>Step 3 — Configure Webhook</h3>
            <p>The webhook allows Telegram to send updates to your server.</p>
            <p>Use the Admin Panel to register the webhook automatically.</p>
          </div>

          <div className="card sweep-trigger">
            <h3>Step 4 — Configure SMTP</h3>
            <p>Inside Telegram open the Settings menu.</p>
            <p>Enter: Host, Port, Username, Password, Secure (true/false)</p>
          </div>
        </div>
      ),

      admin: (
        <div id="admin" className="section active">
          <div className="title">Bot Admin</div>
          <div className="subtitle">Configure your Telegram webhook</div>

          <div className="card sweep-trigger">
            <h3>Webhook Status</h3>
            <div className="status-box">
              <div>Status</div>
              <div className={`connected ${isConnected ? '' : 'disconnected'}`} id="status">
                {status}
              </div>
            </div>
            <div className="status-box">
              <div>Webhook URL</div>
            </div>
            <div className="input" id="webhookUrl" style={{ wordBreak: 'break-all', padding: '16px' }}>
              {webhookUrl || 'Loading...'}
            </div>
            <div className="status-box">
              <div>Pending Updates</div>
              <div className="pending" id="pending">
                {pending}
              </div>
            </div>
          </div>

          <div className="card sweep-trigger">
            <h3>Your Webhook URL</h3>
            <input
              className="input"
              id="deployUrl"
              placeholder="https://yourproject.vercel.app"
              value={deployUrl}
              onChange={(e) => setDeployUrl(e.target.value)}
            />
            <div className="input" id="generatedUrl" style={{ color: '#666', fontSize: '0.9em', marginTop: '10px' }}>
              {generatedUrl || 'Generated webhook appears here'}
            </div>
          </div>

          <button className="button primary sweep-trigger" onClick={updateWebhook}>
            ⎌ Update Webhook
          </button>
          <button className="button sweep-trigger" onClick={refreshStatus}>
            ⟲ Refresh Status
          </button>
          <button className="button danger sweep-trigger" onClick={deleteWebhook}>
            ⎋ Disconnect Webhook
          </button>
        </div>
      ),

      settings: (
        <div id="settings" className="section active">
          <div className="title">Bot Settings</div>
          <div className="subtitle">Customize welcome message & buttons</div>

          <div className="card sweep-trigger">
            <h3>Welcome Message</h3>
            <p>This message is sent when a user starts the bot or types /start.</p>
            <textarea
              className="textarea"
              value={settings.welcomeMessage}
              onChange={(e) => setSettings({ ...settings, welcomeMessage: e.target.value })}
              placeholder="Enter welcome message..."
            />
          </div>

          <div className="card sweep-trigger">
            <h3>Welcome Button</h3>
            <p>Configure the main call-to-action button shown below the welcome message.</p>

            <label style={{ color: '#999', fontSize: '0.85rem', marginTop: '15px', display: 'block' }}>
              Button Text
            </label>
            <input
              className="input"
              value={settings.buttonText}
              onChange={(e) => setSettings({ ...settings, buttonText: e.target.value })}
              placeholder="e.g. Get Started"
            />

            <label style={{ color: '#999', fontSize: '0.85rem', marginTop: '15px', display: 'block' }}>
              Button Link (URL)
            </label>
            <input
              className="input"
              value={settings.buttonLink}
              onChange={(e) => setSettings({ ...settings, buttonLink: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <button className="button success sweep-trigger" onClick={saveSettings}>
            ☑ Save Settings
          </button>
          <button className="button sweep-trigger" onClick={resetSettings}>
            ↺ Reset to Default
          </button>
        </div>
      ),
    };

    return sections[currentSection] || sections.home;
  };

  return (
    <div className="container">
      {/* DYNAMIC HEADER */}
      <div className="header">
        <div id="headerLeft">
          {currentSection === 'home' ? (
            <div className="logo-container sweep-trigger" title="Home" onClick={() => setCurrentSection('home')}>
              <svg className="x-logo" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#e0e0e0' }} />
                    <stop offset="30%" style={{ stopColor: '#ffffff' }} />
                    <stop offset="50%" style={{ stopColor: '#909090' }} />
                    <stop offset="70%" style={{ stopColor: '#ffffff' }} />
                    <stop offset="100%" style={{ stopColor: '#b0b0b0' }} />
                  </linearGradient>
                  <filter id="goo">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
                    <feColorMatrix
                      in="blur"
                      mode="matrix"
                      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
                      result="goo"
                    />
                    <feComposite in="SourceGraphic" in2="goo" operator="atop" />
                  </filter>
                </defs>
                <g filter="url(#goo)">
                  {/* X Shape */}
                  <path
                    d="M20 20 L45 50 L20 80 L35 80 L55 55 L75 80 L90 80 L65 50 L90 20 L75 20 L55 45 L35 20 Z"
                    fill="url(#silverGrad)"
                    stroke="#000"
                    strokeWidth="2"
                  />
                  {/* Left Drip */}
                  <circle cx="35" cy="80" r="5" fill="url(#silverGrad)">
                    <animate attributeName="cy" values="80;95;80" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="r" values="5;3;5" dur="3s" repeatCount="indefinite" />
                  </circle>
                  {/* Right Drip */}
                  <circle cx="75" cy="80" r="5" fill="url(#silverGrad)">
                    <animate attributeName="cy" values="80;98;80" dur="4s" begin="1s" repeatCount="indefinite" />
                    <animate attributeName="r" values="5;4;5" dur="4s" begin="1s" repeatCount="indefinite" />
                  </circle>
                  {/* Top Drip */}
                  <circle cx="55" cy="45" r="3" fill="url(#silverGrad)">
                    <animate attributeName="cy" values="45;20;45" dur="5s" repeatCount="indefinite" />
                  </circle>
                </g>
              </svg>
            </div>
          ) : (
            <span className="back-btn sweep-trigger" onClick={() => setCurrentSection('home')}>
              ☜ Back
            </span>
          )}
        </div>

        <div id="headerRight">
          {currentSection === 'home' ? (
            <div className="conn-status-display">
              <div className={`status-dot ${isConnected ? 'pulse' : 'disconnected'}`} />
              <span>{isConnected ? 'Online' : 'Offline'}</span>
            </div>
          ) : (
            <div className="header-title">Xcream Xnder™</div>
          )}
        </div>
      </div>

      {/* CONTENT WRAPPER */}
      <div className="content-wrapper">{renderSection()}</div>

      {/* SOCIAL ICONS BAR */}
      <div className="social-bar">
        <div
          className="social-icon x sweep-trigger"
          onClick={() => window.open('https://x.com/XcreamXnder', '_blank')}
          title="Follow on X"
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>

        <div
          className="social-icon gh sweep-trigger"
          onClick={() => window.open('https://github.com/XcreamXnder', '_blank')}
          title="View on GitHub"
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
          </svg>
        </div>

        <div
          className="social-icon tg sweep-trigger"
          onClick={() => window.open('https://t.me/XcreamXnder_bot', '_blank')}
          title="Open in Telegram"
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
          </svg>
        </div>
      </div>

      {/* FOOTER */}
      <div className="footer">© 2026 Xcream Xnder™</div>

      {/* SAVE NOTIFICATION */}
      {showSaveToast && <div className="save-toast show">✓ Settings Saved!</div>}
    </div>
  );
}
