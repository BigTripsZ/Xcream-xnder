import { NextRequest, NextResponse } from 'next/server';
import * as dataStore from '@/lib/data-store';

export async function GET(request: NextRequest) {
  try {
    const settings = await dataStore.getBotSettings();

    return NextResponse.json({
      ok: true,
      settings,
    });
  } catch (error) {
    console.error('[Admin] Settings read error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to get settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const settings = await request.json();

    // Validate settings
    if (!settings.welcomeMessage || !settings.buttonText || !settings.buttonLink) {
      return NextResponse.json(
        { ok: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await dataStore.setBotSettings(settings);

    return NextResponse.json({
      ok: true,
      message: 'Settings saved successfully',
      settings,
    });
  } catch (error) {
    console.error('[Admin] Settings error:', error);
    return NextResponse.json({ ok: false, error: 'Processing failed' }, { status: 500 });
  }
}
