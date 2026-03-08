import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), '.data');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    console.error('[DataStore] Failed to create data directory:', error);
  }
}

async function readJSON(filename: string) {
  try {
    await ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return null;
  }
}

async function writeJSON(filename: string, data: any) {
  try {
    await ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error(`[DataStore] Failed to write ${filename}:`, error);
    return false;
  }
}

// USERS
export async function getUsers(): Promise<number[]> {
  const data = await readJSON('users.json');
  return data || [];
}

export async function addUser(telegramId: number): Promise<void> {
  const users = await getUsers();
  if (!users.includes(telegramId)) {
    users.push(telegramId);
    await writeJSON('users.json', users);
  }
}

export async function removeUser(telegramId: number): Promise<void> {
  const users = await getUsers();
  const filtered = users.filter((id) => id !== telegramId);
  await writeJSON('users.json', filtered);
}

export async function getUserCount(): Promise<number> {
  const users = await getUsers();
  return users.length;
}

// ADMINS
export async function getAdmins(): Promise<number[]> {
  const data = await readJSON('admins.json');
  return data || [];
}

export async function isAdmin(telegramId: number): Promise<boolean> {
  const admins = await getAdmins();
  return admins.includes(telegramId);
}

export async function addAdmin(telegramId: number): Promise<void> {
  const admins = await getAdmins();
  if (!admins.includes(telegramId)) {
    admins.push(telegramId);
    await writeJSON('admins.json', admins);
  }
}

export async function removeAdmin(telegramId: number): Promise<void> {
  const admins = await getAdmins();
  const filtered = admins.filter((id) => id !== telegramId);
  await writeJSON('admins.json', filtered);
}

// SMTP CONFIG
export interface SMTPConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  secure: boolean;
}

export async function getSMTPConfig(): Promise<SMTPConfig | null> {
  return await readJSON('smtp-config.json');
}

export async function setSMTPConfig(config: SMTPConfig): Promise<void> {
  await writeJSON('smtp-config.json', config);
}

// BOT SETTINGS
export interface BotSettings {
  welcomeMessage: string;
  buttonText: string;
  buttonLink: string;
}

const defaultSettings: BotSettings = {
  welcomeMessage: `Welcome to Xcream Xnder! ✘

I'm your personal bulk email assistant. I can help you send single or bulk emails via SMTP.

Use the menu below to get started!`,
  buttonText: 'Start Sending Emails',
  buttonLink: 'https://t.me/XcreamXnder_bot?start=welcome',
};

export async function getBotSettings(): Promise<BotSettings> {
  const data = await readJSON('bot-settings.json');
  return data || defaultSettings;
}

export async function setBotSettings(settings: BotSettings): Promise<void> {
  await writeJSON('bot-settings.json', settings);
}

// MESSAGE TRACKING (for edit/delete)
export interface TrackedMessage {
  messageId: number;
  chatId: number;
  content: string;
  timestamp: number;
}

export async function saveMessage(msg: TrackedMessage): Promise<void> {
  const messages = (await readJSON('messages.json')) || [];
  messages.push(msg);
  await writeJSON('messages.json', messages);
}

export async function getMessage(messageId: number): Promise<TrackedMessage | null> {
  const messages = (await readJSON('messages.json')) || [];
  return messages.find((m: TrackedMessage) => m.messageId === messageId) || null;
}

export async function deleteMessage(messageId: number): Promise<void> {
  const messages = (await readJSON('messages.json')) || [];
  const filtered = messages.filter((m: TrackedMessage) => m.messageId !== messageId);
  await writeJSON('messages.json', filtered);
}

// BULK JOBS (track ongoing campaigns)
export interface BulkJob {
  id: string;
  userId: number;
  recipients: string[];
  subject: string;
  htmlContent: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  sent: number;
  total: number;
  messageId?: number;
  createdAt: number;
}

export async function createBulkJob(job: Omit<BulkJob, 'id' | 'createdAt'>): Promise<string> {
  const jobs = (await readJSON('bulk-jobs.json')) || [];
  const id = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const fullJob: BulkJob = {
    ...job,
    id,
    createdAt: Date.now(),
  };
  jobs.push(fullJob);
  await writeJSON('bulk-jobs.json', jobs);
  return id;
}

export async function getBulkJob(id: string): Promise<BulkJob | null> {
  const jobs = (await readJSON('bulk-jobs.json')) || [];
  return jobs.find((j: BulkJob) => j.id === id) || null;
}

export async function updateBulkJob(id: string, updates: Partial<BulkJob>): Promise<void> {
  const jobs = (await readJSON('bulk-jobs.json')) || [];
  const index = jobs.findIndex((j: BulkJob) => j.id === id);
  if (index !== -1) {
    jobs[index] = { ...jobs[index], ...updates };
    await writeJSON('bulk-jobs.json', jobs);
  }
}

export async function getUserBulkJobs(userId: number): Promise<BulkJob[]> {
  const jobs = (await readJSON('bulk-jobs.json')) || [];
  return jobs.filter((j: BulkJob) => j.userId === userId);
}
