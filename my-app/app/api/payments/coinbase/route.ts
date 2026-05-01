import { NextRequest, NextResponse } from 'next/server';

const COINBASE_COMMERCE_API_URL = 'https://api.commerce.coinbase.com/charges';

interface CoinbaseChargeResponse {
  data?: {
    hosted_url?: string;
    code?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.COINBASE_COMMERCE_API_KEY;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing COINBASE_COMMERCE_API_KEY in environment.' },
        { status: 500 },
      );
    }

    const body = (await request.json()) as {
      amountUsd?: number | string;
      name?: string;
      description?: string;
      userEmail?: string;
    };

    const parsedAmount = Number(body.amountUsd);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json(
        { error: 'amountUsd must be a number greater than 0.' },
        { status: 400 },
      );
    }

    const amountUsd = parsedAmount.toFixed(2);
    const userEmail = body.userEmail?.trim().toLowerCase();

    const coinbasePayload = {
      name: body.name?.trim() || 'HoopBet Wallet Top Up',
      description:
        body.description?.trim() ||
        'Buy crypto with USD and fund your HoopBet account.',
      pricing_type: 'fixed_price',
      local_price: {
        amount: amountUsd,
        currency: 'USD',
      },
      metadata: {
        source: 'hoopbet_web',
        ...(userEmail ? { userEmail } : {}),
      },
      redirect_url: `${appUrl}/buy-crypto?status=success`,
      cancel_url: `${appUrl}/buy-crypto?status=cancelled`,
    };

    const response = await fetch(COINBASE_COMMERCE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CC-Api-Key': apiKey,
        'X-CC-Version': '2018-03-22',
      },
      body: JSON.stringify(coinbasePayload),
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Coinbase Commerce error: ${errorText}` },
        { status: response.status },
      );
    }

    const data = (await response.json()) as CoinbaseChargeResponse;
    const checkoutUrl = data.data?.hosted_url;

    if (!checkoutUrl) {
      return NextResponse.json(
        { error: 'Coinbase Commerce did not return a hosted checkout URL.' },
        { status: 502 },
      );
    }

    return NextResponse.json({
      checkoutUrl,
      chargeCode: data.data?.code,
      amountUsd,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unexpected error creating charge.',
      },
      { status: 500 },
    );
  }
}
