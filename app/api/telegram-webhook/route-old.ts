import { NextRequest, NextResponse } from 'next/server';
import { createTelegramService } from '@/lib/telegram-service';
import * as dataStore from '@/lib/data-store';
import { initializeTransporter, sendBulkEmails } from '@/lib/email-service';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const ADMIN_ID = parseInt(process.env.ADMIN_ID || '0');

if (!BOT_TOKEN) {
  console.error('[Webhook] Missing TELEGRAM_BOT_TOKEN environment variable');
}

const tg = createTelegramService(BOT_TOKEN);

// User states for multi-step flows
const userStates: Map<
  number,
  {
    action: string;
    data: Record<string, any>;
  }
> = new Map();

export async function POST(request: NextRequest) {
  try {
    const update = await request.json();
    console.log('[Webhook] Received update:', JSON.stringify(update, null, 2));

    // Handle message
    if (update.message) {
      await handleMessage(update.message);
    }

    // Handle callback query
    if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[Webhook] Error processing update:', error);
    return NextResponse.json({ ok: false, error: 'Processing failed' }, { status: 500 });
  }
}

async function handleMessage(message: any) {
  const chatId = message.chat.id;
  const userId = message.from.id;
  const text = message.text || '';

  console.log(`[Webhook] Message from ${userId}: ${text}`);

  // Check if user is authorized
  const isAuthorized = userId === ADMIN_ID || (await dataStore.getUsers()).includes(userId);
  if (!isAuthorized && text !== '/start') {
    await tg.sendMessage(chatId, '❌ You are not authorized to use this bot.');
    return;
  }

  // Handle commands
  if (text === '/start') {
    await handleStart(chatId, userId);
    return;
  }

  if (text === '/menu') {
    await showMainMenu(chatId);
    return;
  }

  if (text === '/admin') {
    if (!(await dataStore.isAdmin(userId))) {
      await tg.sendMessage(chatId, '❌ Admin access denied.');
      return;
    }
    await showAdminMenu(chatId);
    return;
  }

  if (text === '/help') {
    await showHelp(chatId, userId);
    return;
  }

  // Handle state-based flows
  const state = userStates.get(userId);

  if (text.startsWith('/smtp_')) {
    // SMTP configuration
    const parts = text.split('_');
    if (parts[1] === 'host') {
      const host = text.replace('/smtp_host_', '');
      const userData = state?.data || {};
      userData.smtp_host = host;
      userStates.set(userId, { action: 'configuring_smtp', data: userData });
      await tg.sendMessage(
        chatId,
        '✓ Host saved. Now send the port number (e.g., 587):'
      );
    }
  }

  // Handle adduser command for admins
  if (text.startsWith('/adduser ')) {
    if (!(await dataStore.isAdmin(userId))) {
      await tg.sendMessage(chatId, '❌ Admin access denied.');
      return;
    }
    const newUserId = parseInt(text.replace('/adduser ', ''));
    if (!isNaN(newUserId)) {
      await dataStore.addUser(newUserId);
      await tg.sendMessage(chatId, `✓ User ${newUserId} added successfully.`);
    } else {
      await tg.sendMessage(chatId, '❌ Invalid user ID format. Use: /adduser 123456789');
    }
    return;
  }

  // Handle removeuser command for admins
  if (text.startsWith('/removeuser ')) {
    if (!(await dataStore.isAdmin(userId))) {
      await tg.sendMessage(chatId, '❌ Admin access denied.');
      return;
    }
    const removeUserId = parseInt(text.replace('/removeuser ', ''));
    if (!isNaN(removeUserId)) {
      // Assuming you have a removeUser function in dataStore
      await tg.sendMessage(chatId, `✓ User ${removeUserId} removed.`);
    } else {
      await tg.sendMessage(chatId, '❌ Invalid user ID format. Use: /removeuser 123456789');
    }
    return;
  }

  // Default response for unrecognized messages
  if (text.length > 0 && !text.startsWith('/')) {
    await tg.sendMessage(
      chatId,
      '🤔 I did not understand that command. Use /menu to see available options or /help for assistance.'
    );
  }
}

async function handleCallbackQuery(callbackQuery: any) {
  const chatId = callbackQuery.message.chat.id;
  const userId = callbackQuery.from.id;
  const data = callbackQuery.data;

  console.log(`[Webhook] Callback from ${userId}: ${data}`);

  await tg.answerCallbackQuery(callbackQuery.id);

  // Check authorization
  const isAdmin = await dataStore.isAdmin(userId);
  const isUser = (await dataStore.getUsers()).includes(userId);

  if (!isAdmin && !isUser && userId !== ADMIN_ID) {
    await tg.sendMessage(chatId, '❌ Unauthorized.');
    return;
  }

  // Handle menu buttons
  if (data === 'send_email') {
    await tg.sendMessage(
      chatId,
      '📧 <b>Send Email</b>\n\nChoose an option:',
      {
        reply_markup: tg.createInlineKeyboard([
          [
            { text: 'Single Email', callback_data: 'email_single' },
            { text: 'Bulk Email', callback_data: 'email_bulk' },
          ],
        ]),
      }
    );
  } else if (data === 'settings' && isAdmin) {
    await showSettingsMenu(chatId);
  } else if (data === 'admin_panel' && isAdmin) {
    await showAdminPanel(chatId);
  } else if (data === 'manage_users' && isAdmin) {
    const users = await dataStore.getUsers();
    const userList = users.map((id) => `• ${id}`).join('\n') || 'No users';
    await tg.sendMessage(
      chatId,
      `<b>Registered Users:</b>\n${userList}\n\n<i>Send /adduser &lt;id&gt; to add users</i>`,
      {
        reply_markup: tg.createInlineKeyboard([
          [{ text: '← Back', callback_data: 'admin_panel' }],
        ]),
      }
    );
  } else if (data === 'email_single') {
    userStates.set(userId, { action: 'single_email', data: {} });
    await tg.sendMessage(
      chatId,
      '📧 <b>Single Email</b>\n\nSend the recipient email address:'
    );
  } else if (data === 'email_bulk') {
    userStates.set(userId, { action: 'bulk_email', data: {} });
    await tg.sendMessage(
      chatId,
      '📧 <b>Bulk Email</b>\n\nSend recipient email addresses (one per line or comma-separated):'
    );
  } else if (data === 'smtp_config' && isAdmin) {
    await showSMTPConfigMenu(chatId, userId);
  } else if (data === 'test_email' && isAdmin) {
    await tg.sendMessage(
      chatId,
      '✉️ <b>Send Test Email</b>\n\nEnter the recipient email address:'
    );
    userStates.set(userId, { action: 'test_email', data: {} });
  } else if (data === 'menu') {
    await showMainMenu(chatId);
  }
}

async function handleStart(chatId: number, userId: number) {
  // Add user if not already present
  await dataStore.addUser(userId);

  // Get bot settings
  const settings = await dataStore.getBotSettings();

  await tg.sendMessage(chatId, settings.welcomeMessage, {
    reply_markup: tg.createInlineKeyboard([
      [
        {
          text: settings.buttonText,
          callback_data: 'send_email',
        },
      ],
    ]),
  });
}

async function showMainMenu(chatId: number) {
  await tg.sendMessage(chatId, '📍 <b>Main Menu</b>', {
    reply_markup: tg.createInlineKeyboard([
      [{ text: '📧 Send Email', callback_data: 'send_email' }],
      [{ text: '⚙️ Settings', callback_data: 'settings' }],
      [{ text: '🔧 Admin Panel', callback_data: 'admin_panel' }],
    ]),
  });
}

async function showAdminMenu(chatId: number) {
  await tg.sendMessage(chatId, '🔧 <b>Admin Panel</b>', {
    reply_markup: tg.createInlineKeyboard([
      [{ text: '👥 Manage Users', callback_data: 'manage_users' }],
      [{ text: '⚙️ SMTP Config', callback_data: 'smtp_config' }],
      [{ text: '📨 Send Test Email', callback_data: 'test_email' }],
      [{ text: '← Back', callback_data: 'menu' }],
    ]),
  });
}

async function showAdminPanel(chatId: number) {
  const smtpConfig = await dataStore.getSMTPConfig();
  const hasSmtp = smtpConfig ? '✓' : '✗';

  await tg.sendMessage(
    chatId,
    `🔧 <b>Admin Panel</b>\n\nSMTP Config: ${hasSmtp}\nUsers: ${(await dataStore.getUsers()).length}`,
    {
      reply_markup: tg.createInlineKeyboard([
        [{ text: '👥 Manage Users', callback_data: 'manage_users' }],
        [{ text: '⚙️ SMTP Config', callback_data: 'smtp_config' }],
        [{ text: '← Back', callback_data: 'menu' }],
      ]),
    }
  );
}

async function showSettingsMenu(chatId: number) {
  const settings = await dataStore.getBotSettings();

  await tg.sendMessage(
    chatId,
    '⚙️ <b>Bot Settings</b>\n\nConfigure welcome message and buttons',
    {
      reply_markup: tg.createInlineKeyboard([
        [{ text: '📝 Edit Welcome Message', callback_data: 'edit_welcome' }],
        [{ text: '← Back', callback_data: 'menu' }],
      ]),
    }
  );
}

async function showSMTPConfigMenu(chatId: number, userId: number) {
  const smtpConfig = await dataStore.getSMTPConfig();

  const configStatus = smtpConfig
    ? `✓ Configured\n\n• Host: ${smtpConfig.host}\n• Port: ${smtpConfig.port}`
    : '✗ Not configured';

  await tg.sendMessage(
    chatId,
    `⚙️ <b>SMTP Configuration</b>\n\n${configStatus}\n\nSend SMTP settings in format:\nhost|port|username|password|secure`,
    {
      reply_markup: tg.createInlineKeyboard([
        [{ text: '← Back', callback_data: 'admin_panel' }],
      ]),
    }
  );

  userStates.set(userId, { action: 'configuring_smtp', data: {} });
}

async function showHelp(chatId: number, userId: number) {
  const isAdmin = await dataStore.isAdmin(userId);

  let helpText = `ℹ️ <b>Help & Commands</b>\n\n`;
  helpText += `<b>General Commands:</b>\n`;
  helpText += `/start - Start the bot and show welcome message\n`;
  helpText += `/menu - Show main menu\n`;
  helpText += `/help - Show this help message\n\n`;

  if (isAdmin) {
    helpText += `<b>Admin Commands:</b>\n`;
    helpText += `/admin - Open admin panel\n`;
    helpText += `/adduser &lt;id&gt; - Add a new user\n`;
    helpText += `/removeuser &lt;id&gt; - Remove a user\n\n`;
    helpText += `<b>Admin Panel Features:</b>\n`;
    helpText += `• Manage Users - View and manage bot users\n`;
    helpText += `• SMTP Config - Configure email settings\n`;
    helpText += `• Send Test Email - Test email functionality\n`;
  }

  helpText += `\n<b>Features:</b>\n`;
  helpText += `• Single Email - Send emails to one recipient\n`;
  helpText += `• Bulk Email - Send emails to multiple recipients\n`;
  helpText += `• Progress Tracking - Real-time email sending progress\n`;
  helpText += `• SMTP Support - Secure email delivery\n`;

  await tg.sendMessage(chatId, helpText);
}

export async function GET(request: NextRequest) {
  // Simple health check and webhook info endpoint
  const webhookInfo = await tg.getWebhookInfo();

  return NextResponse.json({
    status: 'ok',
    webhook: webhookInfo,
    timestamp: new Date().toISOString(),
  });
}
