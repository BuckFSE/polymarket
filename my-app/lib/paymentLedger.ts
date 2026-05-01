import { promises as fs } from 'fs';
import path from 'path';

export interface StoredDeposit {
  chargeCode: string;
  eventId: string;
  email: string;
  amountUsd: number;
  currency: string;
  confirmedAt: string;
}

interface PaymentLedger {
  processedEventIds: string[];
  deposits: StoredDeposit[];
}

const LEDGER_DIR = path.join(process.cwd(), 'data');
const LEDGER_FILE = path.join(LEDGER_DIR, 'payment-ledger.json');

async function ensureLedgerFile() {
  await fs.mkdir(LEDGER_DIR, { recursive: true });
  try {
    await fs.access(LEDGER_FILE);
  } catch {
    const initialLedger: PaymentLedger = {
      processedEventIds: [],
      deposits: [],
    };
    await fs.writeFile(LEDGER_FILE, JSON.stringify(initialLedger, null, 2), 'utf8');
  }
}

export async function readLedger(): Promise<PaymentLedger> {
  await ensureLedgerFile();
  const raw = await fs.readFile(LEDGER_FILE, 'utf8');
  return JSON.parse(raw) as PaymentLedger;
}

export async function writeLedger(ledger: PaymentLedger) {
  await ensureLedgerFile();
  await fs.writeFile(LEDGER_FILE, JSON.stringify(ledger, null, 2), 'utf8');
}

export async function isProcessedEvent(eventId: string) {
  const ledger = await readLedger();
  return ledger.processedEventIds.includes(eventId);
}

export async function recordDeposit(deposit: StoredDeposit) {
  const ledger = await readLedger();
  if (!ledger.processedEventIds.includes(deposit.eventId)) {
    ledger.processedEventIds.push(deposit.eventId);
  }
  const alreadyStored = ledger.deposits.some(
    (item) => item.eventId === deposit.eventId || item.chargeCode === deposit.chargeCode,
  );
  if (!alreadyStored) {
    ledger.deposits.push(deposit);
  }
  await writeLedger(ledger);
}

export async function getDepositsByEmail(email: string) {
  const ledger = await readLedger();
  const normalized = email.trim().toLowerCase();
  return ledger.deposits.filter((item) => item.email.toLowerCase() === normalized);
}
