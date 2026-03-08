import axios from 'axios';

const TELEGRAM_API = 'https://api.telegram.org';

export interface TelegramMessage {
  message_id: number;
  chat: { id: number };
  text?: string;
}

export interface TelegramUser {
  id: number;
  first_name: string;
  is_bot: boolean;
}

export interface InlineButton {
  text: string;
  callback_data: string;
}

export interface ReplyMarkup {
  inline_keyboard?: InlineButton[][];
  keyboard?: string[][];
  remove_keyboard?: boolean;
  one_time_keyboard?: boolean;
}

export class TelegramService {
  private botToken: string;

  constructor(botToken: string) {
    this.botToken = botToken;
  }

  private getUrl(method: string): string {
    return `${TELEGRAM_API}/bot${this.botToken}/${method}`;
  }

  async sendMessage(
    chatId: number,
    text: string,
    options?: {
      parse_mode?: 'HTML' | 'Markdown';
      reply_markup?: ReplyMarkup;
    }
  ): Promise<TelegramMessage | null> {
    try {
      const response = await axios.post(this.getUrl('sendMessage'), {
        chat_id: chatId,
        text,
        parse_mode: options?.parse_mode || 'HTML',
        reply_markup: options?.reply_markup,
      });
      return response.data.result;
    } catch (error) {
      console.error('[TelegramService] Failed to send message:', error);
      return null;
    }
  }

  async editMessage(
    chatId: number,
    messageId: number,
    text: string,
    options?: {
      parse_mode?: 'HTML' | 'Markdown';
      reply_markup?: ReplyMarkup;
    }
  ): Promise<boolean> {
    try {
      await axios.post(this.getUrl('editMessageText'), {
        chat_id: chatId,
        message_id: messageId,
        text,
        parse_mode: options?.parse_mode || 'HTML',
        reply_markup: options?.reply_markup,
      });
      return true;
    } catch (error) {
      console.error('[TelegramService] Failed to edit message:', error);
      return false;
    }
  }

  async deleteMessage(chatId: number, messageId: number): Promise<boolean> {
    try {
      await axios.post(this.getUrl('deleteMessage'), {
        chat_id: chatId,
        message_id: messageId,
      });
      return true;
    } catch (error) {
      console.error('[TelegramService] Failed to delete message:', error);
      return false;
    }
  }

  async answerCallbackQuery(
    callbackQueryId: string,
    options?: {
      text?: string;
      show_alert?: boolean;
    }
  ): Promise<boolean> {
    try {
      await axios.post(this.getUrl('answerCallbackQuery'), {
        callback_query_id: callbackQueryId,
        text: options?.text,
        show_alert: options?.show_alert,
      });
      return true;
    } catch (error) {
      console.error('[TelegramService] Failed to answer callback:', error);
      return false;
    }
  }

  async setWebhook(webhookUrl: string): Promise<boolean> {
    try {
      await axios.post(this.getUrl('setWebhook'), {
        url: webhookUrl,
      });
      console.log('[TelegramService] Webhook set to:', webhookUrl);
      return true;
    } catch (error) {
      console.error('[TelegramService] Failed to set webhook:', error);
      return false;
    }
  }

  async deleteWebhook(): Promise<boolean> {
    try {
      await axios.post(this.getUrl('deleteWebhook'), {});
      console.log('[TelegramService] Webhook deleted');
      return true;
    } catch (error) {
      console.error('[TelegramService] Failed to delete webhook:', error);
      return false;
    }
  }

  async getWebhookInfo(): Promise<any> {
    try {
      const response = await axios.get(this.getUrl('getWebhookInfo'));
      return response.data.result;
    } catch (error) {
      console.error('[TelegramService] Failed to get webhook info:', error);
      return null;
    }
  }

  async getMe(): Promise<TelegramUser | null> {
    try {
      const response = await axios.get(this.getUrl('getMe'));
      return response.data.result;
    } catch (error) {
      console.error('[TelegramService] Failed to get bot info:', error);
      return null;
    }
  }

  createInlineKeyboard(buttons: InlineButton[][]): ReplyMarkup {
    return {
      inline_keyboard: buttons,
    };
  }

  createProgressBar(current: number, total: number, width: number = 20): string {
    const percentage = Math.floor((current / total) * 100);
    const filledBlocks = Math.floor((current / total) * width);
    const emptyBlocks = width - filledBlocks;

    const filled = '█'.repeat(filledBlocks);
    const empty = '░'.repeat(emptyBlocks);

    return `${filled}${empty} ${percentage}%`;
  }
}

export function createTelegramService(botToken: string): TelegramService {
  return new TelegramService(botToken);
}

// Helper to add axios to dependencies if needed
// Add to package.json: "axios": "^1.7.7"
