import { NextRequest, NextResponse } from 'next/server';
import { createTelegramService } from '@/lib/telegram-service';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const tg = createTelegramService(BOT_TOKEN);

export async function GET(request: NextRequest) {
  try {
    const webhookInfo = await tg.getWebhookInfo();

    return NextResponse.json({
      ok: true,
      webhook: webhookInfo,
    });
  } catch (error) {
    console.error('[Admin] Webhook info error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to get webhook info' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, url } = await request.json();

    if (action === 'set' && url) {
      const success = await tg.setWebhook(url);
      if (success) {
        return NextResponse.json({ ok: true, message: 'Webhook set successfully' });
      } else {
        return NextResponse.json({ ok: false, error: 'Failed to set webhook' }, { status: 500 });
      }
    }

    if (action === 'delete') {
      const success = await tg.deleteWebhook();
      if (success) {
        return NextResponse.json({ ok: true, message: 'Webhook deleted' });
      } else {
        return NextResponse.json({ ok: false, error: 'Failed to delete webhook' }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('[Admin] Webhook error:', error);
    return NextResponse.json({ ok: false, error: 'Processing failed' }, { status: 500 });
  }
}
