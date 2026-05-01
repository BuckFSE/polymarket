import { NextRequest, NextResponse } from 'next/server';
import { getDepositsByEmail } from '@/lib/paymentLedger';

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email')?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: 'email query param is required.' }, { status: 400 });
    }

    const deposits = await getDepositsByEmail(email);
    const totalUsd = deposits.reduce((sum, item) => sum + item.amountUsd, 0);

    return NextResponse.json({
      email,
      totalUsd,
      deposits,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to read balance.' },
      { status: 500 },
    );
  }
}
