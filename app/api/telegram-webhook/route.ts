import { NextRequest, NextResponse } from 'next/server';
import { createTelegramService } from '@/lib/telegram-service';
import * as dataStore from '@/lib/data-store';
import { initializeTransporter, sendBulkEmails } from '@/lib/email-service';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const ADMIN_ID = parseInt(process.env.ADMIN_ID || '8630420663');

// Default valid users
const DEFAULT_VALID_USERS = [8630420663, 8550696261, 6780655879];

// Icon system (specification)
const ICONS = {
  SINGLE_EMAIL: '@',
  SETTINGS: '⚙',
  BACK: '☚',
  FORWARD: '☛',
  SEND_SINGLE: '⫸',
  SEND_BULK: '⎆⫸',
  SMTP_INFO: 'ⓘ',
  BULK_EMAIL: '☠',
  MESSAGE: '⌨',
  FILE: '⎙',
  SEND: '➢',
  SUCCESS: '☻',
  FAILED: '☹︎',
  LOADING: '⫘',
};

// Animation helper
function getLoadingAnimation(): string {
  return `${ICONS.LOADING}${ICONS.LOADING}${ICONS.LOADING}${ICONS.LOADING}${ICONS.LOADING}${ICONS.LOADING}`;
}

// Progress bar helper
function getProgressBar(current: number, total: number): string {
  const percentage = Math.round((current / total) * 100);
  const filled = Math.ceil((current / total) * 8);
  const empty = 8 - filled;
  const bar = '▰'.repeat(filled) + '▱'.repeat(empty);
  return `${bar} ${percentage}%\n\n${ICONS.SUCCESS} ${current} | ${ICONS.FAILED} 0 / ${total}`;
}

if (!BOT_TOKEN) {
  console.error('[Webhook] Missing TELEGRAM_BOT_TOKEN environment variable');
}

const tg = createTelegramService(BOT_TOKEN);

// User states for multi-step flows
interface UserState {
  action: string;
  step: number;
  data: {
    recipients?: string[];
    senderName?: string;
    senderEmail?: string;
    subject?: string;
    message?: string;
    isHtml?: boolean;
    messageId?: number; // For progress updates
    bulkJobId?: string;
  };
}

const userStates: Map<number, UserState> = new Map();

// Initialize default users
async function initializeDefaultUsers() {
  const users = await dataStore.getUsers();
  const adminList = await dataStore.getAdmins();

  // Add default users if not present
  for (const userId of DEFAULT_VALID_USERS) {
    if (!users.includes(userId)) {
      await dataStore.addUser(userId);
    }
  }

  // Add first admin if no admins exist
  if (adminList.length === 0) {
    await dataStore.addAdmin(ADMIN_ID);
  }
}

export async function POST(request: NextRequest) {
  try {
    const update = await request.json();
    console.log('[Webhook] Received update');

    // Initialize on first run
    await initializeDefaultUsers();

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

async function isValidUser(userId: number): Promise<boolean> {
  const users = await dataStore.getUsers();
  const admins = await dataStore.getAdmins();
  return users.includes(userId) || admins.includes(userId) || userId === ADMIN_ID;
}

async function handleMessage(message: any) {
  const chatId = message.chat.id;
  const userId = message.from.id;
  const firstName = message.from.first_name || 'User';
  const text = message.text || '';

  console.log(`[Webhook] Message from ${userId}: ${text}`);

  // Handle /start
  if (text === '/start') {
    await handleStart(chatId, userId, firstName);
    return;
  }

  // Check authorization for other commands
  const isValid = await isValidUser(userId);
  if (!isValid) {
    await tg.sendMessage(
      chatId,
      `${ICONS.FAILED} Invalid User (${firstName}) ⍥\n\nYou are not authorized to use this bot.`
    );
    return;
  }

  // Handle menu command
  if (text === '/menu') {
    await showMainMenu(chatId, userId);
    return;
  }

  // Handle state-based messages
  const state = userStates.get(userId);

  if (!state) {
    // No active state, show menu
    if (text.length > 0) {
      await tg.sendMessage(chatId, `${ICONS.MESSAGE} Use /menu to see available options.`);
    }
    return;
  }

  // Handle email flow messages
  if (state.action === 'single_email') {
    await handleSingleEmailFlow(chatId, userId, text, state);
    return;
  }

  if (state.action === 'bulk_email') {
    await handleBulkEmailFlow(chatId, userId, text, state);
    return;
  }

  if (state.action === 'smtp_config') {
    await handleSMTPConfig(chatId, userId, text, state);
    return;
  }
}

async function handleStart(chatId: number, userId: number, firstName: string) {
  // Show loading animation
  const loadingMsg = await tg.sendMessage(
    chatId,
    `Initializing...\n\n${getLoadingAnimation()}`
  );

  // Simulate initialization
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Delete loading message
  if (loadingMsg) {
    await tg.deleteMessage(chatId, loadingMsg.message_id);
  }

  // Check if user is in default list
  const isValidUser = DEFAULT_VALID_USERS.includes(userId);

  if (isValidUser) {
    // Add to users list
    await dataStore.addUser(userId);

    // Show success and menu
    await tg.sendMessage(chatId, `${ICONS.SUCCESS} Valid User (${firstName}) ⍜`);

    // Show main menu
    await showMainMenu(chatId, userId);
  } else {
    // Ask for Telegram ID
    await tg.sendMessage(
      chatId,
      `${ICONS.FAILED} User Not Authorized\n\n` +
        `Please enter your Telegram ID to verify access.\n\n` +
        `How to get your Telegram ID:\n` +
        `1. Open @userinfobot in Telegram\n` +
        `2. Click "Check ID"\n` +
        `3. Copy the number that appears\n\n` +
        `⚠️ <b>Warning:</b>\n` +
        `Use a Telegram account that is NOT personal.\n` +
        `Bulk sending may trigger spam detection.\n\n` +
        `Send your ID to verify:`
    );

    // Set state to wait for ID verification
    userStates.set(userId, {
      action: 'verify_id',
      step: 1,
      data: {},
    });
  }
}

async function showMainMenu(chatId: number, userId: number) {
  const isAdmin = await dataStore.isAdmin(userId);

  await tg.sendMessage(
    chatId,
    `${ICONS.MESSAGE} <b>Main Menu</b>`,
    {
      reply_markup: tg.createInlineKeyboard([
        [
          {
            text: `${ICONS.SINGLE_EMAIL} Single eMail`,
            callback_data: 'email_single',
          },
        ],
        [
          {
            text: `${ICONS.BULK_EMAIL} Bulk eMail`,
            callback_data: 'email_bulk',
          },
        ],
        [
          {
            text: `${ICONS.SETTINGS} Settings`,
            callback_data: isAdmin ? 'admin_settings' : 'user_settings',
          },
        ],
      ]),
    }
  );
}

async function handleCallbackQuery(callbackQuery: any) {
  const chatId = callbackQuery.message.chat.id;
  const userId = callbackQuery.from.id;
  const messageId = callbackQuery.message.message_id;
  const data = callbackQuery.data;

  console.log(`[Webhook] Callback from ${userId}: ${data}`);

  await tg.answerCallbackQuery(callbackQuery.id);

  const isAdmin = await dataStore.isAdmin(userId);
  const isValid = await isValidUser(userId);

  if (!isValid) {
    await tg.sendMessage(chatId, `${ICONS.FAILED} Unauthorized access.`);
    return;
  }

  // Handle callbacks
  if (data === 'email_single') {
    userStates.set(userId, {
      action: 'single_email',
      step: 1,
      data: {},
    });
    await tg.sendMessage(chatId, `@ <b>Single Email</b>\n\nEnter recipient email address:`);
    return;
  }

  if (data === 'email_bulk') {
    userStates.set(userId, {
      action: 'bulk_email',
      step: 1,
      data: {},
    });
    await tg.sendMessage(
      chatId,
      `${ICONS.BULK_EMAIL} <b>Bulk Email</b>\n\nEnter recipient email addresses (one per line):`
    );
    return;
  }

  if (data === 'admin_settings' && isAdmin) {
    await showAdminSettings(chatId, userId);
    return;
  }

  if (data === 'user_settings') {
    await showUserSettings(chatId);
    return;
  }

  if (data === 'smtp_config' && isAdmin) {
    userStates.set(userId, {
      action: 'smtp_config',
      step: 1,
      data: {},
    });
    await showSMTPConfigPrompt(chatId);
    return;
  }

  if (data === 'smtp_info' && isAdmin) {
    await showSMTPInfo(chatId);
    return;
  }

  if (data === 'manage_users' && isAdmin) {
    await showManageUsers(chatId, userId);
    return;
  }

  if (data === 'back_to_menu') {
    userStates.delete(userId);
    await showMainMenu(chatId, userId);
    return;
  }
}

async function handleSingleEmailFlow(chatId: number, userId: number, text: string, state: UserState) {
  // Step 1: Recipient email
  if (state.step === 1) {
    if (!text.includes('@')) {
      await tg.sendMessage(chatId, `${ICONS.FAILED} Invalid email format. Try again:`);
      return;
    }
    state.data.recipients = [text];
    state.step = 2;
    await tg.sendMessage(chatId, `Your name (sender name):`);
    return;
  }

  // Step 2: Sender name
  if (state.step === 2) {
    state.data.senderName = text;
    state.step = 3;
    await tg.sendMessage(chatId, `Email subject:`);
    return;
  }

  // Step 3: Subject
  if (state.step === 3) {
    state.data.subject = text;
    state.step = 4;
    const smtpConfig = await dataStore.getSMTPConfig();
    if (smtpConfig) {
      await tg.sendMessage(chatId, `Sender email address (or skip to use SMTP default):`);
    } else {
      state.step = 5;
      await askMessageContent(chatId);
    }
    return;
  }

  // Step 4: Sender email (optional)
  if (state.step === 4) {
    if (text.toLowerCase() !== 'skip') {
      state.data.senderEmail = text;
    }
    state.step = 5;
    await askMessageContent(chatId);
    return;
  }

  // Step 5: Message content
  if (state.step === 5) {
    state.data.message = text;
    state.data.isHtml = false;
    state.step = 6;
    await tg.sendMessage(
      chatId,
      `${ICONS.FILE} Attachments (optional):\n\nSend files or type "skip" to send:`
    );
    return;
  }

  // Step 6: Attachments
  if (state.step === 6) {
    if (text.toLowerCase() !== 'skip') {
      // Handle attachment
    }
    // Show send button
    await tg.sendMessage(
      chatId,
      `<b>Ready to send?</b>\n\nTo: ${state.data.recipients?.[0]}\nSubject: ${state.data.subject}`,
      {
        reply_markup: tg.createInlineKeyboard([
          [{ text: `${ICONS.SEND_SINGLE} Send`, callback_data: 'confirm_send_single' }],
          [{ text: `${ICONS.BACK} Back`, callback_data: 'back_to_menu' }],
        ]),
      }
    );
    state.step = 7;
    return;
  }
}

async function handleBulkEmailFlow(chatId: number, userId: number, text: string, state: UserState) {
  // Step 1: Recipients
  if (state.step === 1) {
    const recipients = text.split('\n').filter((e) => e.includes('@'));
    if (recipients.length === 0) {
      await tg.sendMessage(chatId, `${ICONS.FAILED} No valid emails found. Try again:`);
      return;
    }
    state.data.recipients = recipients;
    state.step = 2;
    await tg.sendMessage(chatId, `Your name (sender name):`);
    return;
  }

  // Step 2: Sender name
  if (state.step === 2) {
    state.data.senderName = text;
    state.step = 3;
    await tg.sendMessage(chatId, `Email subject:`);
    return;
  }

  // Step 3: Subject
  if (state.step === 3) {
    state.data.subject = text;
    state.step = 4;
    await askMessageContent(chatId);
    return;
  }

  // Step 4: Message content
  if (state.step === 4) {
    state.data.message = text;
    state.data.isHtml = false;
    state.step = 5;
    // Show send button for bulk
    const recipientCount = state.data.recipients?.length || 0;
    await tg.sendMessage(
      chatId,
      `<b>Ready to send to ${recipientCount} recipients?</b>\n\nSubject: ${state.data.subject}`,
      {
        reply_markup: tg.createInlineKeyboard([
          [{ text: `${ICONS.SEND_BULK} Send`, callback_data: 'confirm_send_bulk' }],
          [{ text: `${ICONS.BACK} Back`, callback_data: 'back_to_menu' }],
        ]),
      }
    );
    return;
  }
}

async function handleSMTPConfig(chatId: number, userId: number, text: string, state: UserState) {
  // Parse SMTP config format: host|port|username|password|secure
  const parts = text.split('|');
  if (parts.length !== 5) {
    await tg.sendMessage(
      chatId,
      `${ICONS.FAILED} Invalid format.\n\nUse: host|port|username|password|secure\n\nExample: smtp.gmail.com|587|user@gmail.com|password|false`
    );
    return;
  }

  const config = {
    host: parts[0].trim(),
    port: parseInt(parts[1].trim()),
    username: parts[2].trim(),
    password: parts[3].trim(),
    secure: parts[4].trim().toLowerCase() === 'true',
  };

  try {
    await dataStore.setSMTPConfig(config);
    await tg.sendMessage(chatId, `${ICONS.SUCCESS} SMTP configuration saved successfully!`);
    userStates.delete(userId);
    await showAdminSettings(chatId, userId);
  } catch (error) {
    await tg.sendMessage(chatId, `${ICONS.FAILED} Failed to save SMTP configuration.`);
  }
}

async function askMessageContent(chatId: number) {
  await tg.sendMessage(
    chatId,
    `${ICONS.MESSAGE} How to send message?\n\n[Plain Text]\n[HTML Code]\n[${ICONS.FILE} Upload .html file]\n\nSend message content:`
  );
}

async function showAdminSettings(chatId: number, userId: number) {
  const smtpConfig = await dataStore.getSMTPConfig();
  const hasSMTP = smtpConfig ? '✓' : '✗';

  await tg.sendMessage(
    chatId,
    `${ICONS.SETTINGS} <b>Admin Settings</b>\n\nSMTP: ${hasSMTP}`,
    {
      reply_markup: tg.createInlineKeyboard([
        [{ text: `${ICONS.SETTINGS} SMTP Config`, callback_data: 'smtp_config' }],
        [{ text: `${ICONS.SMTP_INFO} SMTP Info`, callback_data: 'smtp_info' }],
        [{ text: '👥 Manage Users', callback_data: 'manage_users' }],
        [{ text: `${ICONS.BACK} Back`, callback_data: 'back_to_menu' }],
      ]),
    }
  );
}

async function showUserSettings(chatId: number) {
  await tg.sendMessage(chatId, `${ICONS.SETTINGS} <b>Settings</b>\n\nNo user settings available.`, {
    reply_markup: tg.createInlineKeyboard([
      [{ text: `${ICONS.BACK} Back`, callback_data: 'back_to_menu' }],
    ]),
  });
}

async function showSMTPConfigPrompt(chatId: number) {
  await tg.sendMessage(
    chatId,
    `${ICONS.SETTINGS} <b>Configure SMTP</b>\n\nFormat:\nhost|port|username|password|secure\n\nExample:\nsmtp.gmail.com|587|user@gmail.com|apppassword|false\n\nSend configuration:`
  );
}

async function showSMTPInfo(chatId: number) {
  const config = await dataStore.getSMTPConfig();

  if (!config) {
    await tg.sendMessage(chatId, `${ICONS.FAILED} SMTP not configured yet.`);
    return;
  }

  const info = `${ICONS.SMTP_INFO} <b>SMTP Information</b>\n\nHost: ${config.host}\nPort: ${config.port}\nUsername: ${config.username}\nSecure: ${config.secure ? 'Yes' : 'No'}\n\n<i>Password is hidden for security</i>`;

  await tg.sendMessage(chatId, info, {
    reply_markup: tg.createInlineKeyboard([[{ text: `${ICONS.BACK} Back`, callback_data: 'admin_settings' }]]),
  });
}

async function showManageUsers(chatId: number, userId: number) {
  const users = await dataStore.getUsers();
  const userList = users.length > 0 ? users.map((id) => `• ${id}`).join('\n') : 'No users';

  await tg.sendMessage(
    chatId,
    `👥 <b>Manage Users</b>\n\n${userList}\n\nUse:\n/adduser 123456789\n/removeuser 123456789`,
    {
      reply_markup: tg.createInlineKeyboard([[{ text: `${ICONS.BACK} Back`, callback_data: 'admin_settings' }]]),
    }
  );
}

export async function GET(request: NextRequest) {
  // Health check and webhook info
  const webhookInfo = await tg.getWebhookInfo();

  return NextResponse.json({
    status: 'ok',
    webhook: webhookInfo,
    timestamp: new Date().toISOString(),
  });
}
