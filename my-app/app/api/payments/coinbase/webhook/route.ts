import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isProcessedEvent, recordDeposit } from '@/lib/paymentLedger';

interface CoinbaseWebhookPayload {
  id?: string;
  type?: string;
  data?: {
    code?: string;
    pricing?: {
      local?: {
        amount?: string;
        currency?: string;
      };
    };
    metadata?: {
      userEmail?: string;
      source?: string;
    };
  };
}

function verifySignature(rawBody: string, signature: string, sharedSecret: string) {
  const hmac = crypto.createHmac('sha256', sharedSecret);
  hmac.update(rawBody, 'utf8');
  const digest = hmac.digest('hex');
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}

export async function POST(request: NextRequest) {
  try {
    const sharedSecret = process.env.COINBASE_COMMERCE_WEBHOOK_SHARED_SECRET;
    if (!sharedSecret) {
      return NextResponse.json(
        { error: 'Missing COINBASE_COMMERCE_WEBHOOK_SHARED_SECRET.' },
        { status: 500 },
      );
    }

    const signature = request.headers.get('x-cc-webhook-signature');
    if (!signature) {
      return NextResponse.json({ error: 'Missing webhook signature.' }, { status: 401 });
    }

    const rawBody = await request.text();
    if (!verifySignature(rawBody, signature, sharedSecret)) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as CoinbaseWebhookPayload;
    const eventId = payload.id;
    if (!eventId) {
      return NextResponse.json({ error: 'Missing event id.' }, { status: 400 });
    }

    if (await isProcessedEvent(eventId)) {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    if (payload.type !== 'charge:confirmed') {
      return NextResponse.json({ ok: true, ignored: true, reason: 'Unsupported event type' });
    }

    const userEmail = payload.data?.metadata?.userEmail?.trim().toLowerCase();
    const amount = Number(payload.data?.pricing?.local?.amount ?? 0);
    const currency = payload.data?.pricing?.local?.currency ?? 'USD';
    const chargeCode = payload.data?.code ?? '';

    if (!userEmail || !chargeCode || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: 'Webhook payload missing required deposit fields.' },
        { status: 400 },
      );
    }

    await recordDeposit({
      eventId,
      chargeCode,
      email: userEmail,
      amountUsd: amount,
      currency,
      confirmedAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, credited: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Webhook processing failed.' },
      { status: 500 },
    );
  }
}
