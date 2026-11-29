//


export const ORDER_STATUSES = [
  'draft',
  'pending_payment',
  'paid',
  'expired',
  'failed',
  'refunded',
  'partially_refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];


export const PAYMENT_STATUSES = [
  'initiated',
  'pending',
  'completed',
  'declined',
  'refunded',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_PROVIDERS = [
  'paystack',
  'flutterwave',
] as const;

export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const FEE_POLICIES = [
  'organizer_absorbs',
  'pass_to_customer',
] as const;

export type FeePolicy = (typeof FEE_POLICIES)[number];


export const CURRENCIES = [
  'NGN',
  'USD',
  'EUR',
  'GBP',
  'EGP',
  'GHS',
  'GNF',
  'KES',
  'MAD',
  'MWK',
  'RWF',
  'SLL',
  'STD',
  'TZS',
  'UGX',
  'XAF',
  'XOF',
  'ZAR',
  'ZMW',
] as const;

export type Currency = (typeof CURRENCIES)[number];

// NGN routes to Paystack; USD and all other currencies route to Flutterwave.
// Flutterwave accepts the listed African currencies for card payments.
// Minor units live in constants/currency-rates.ts.
//
// Using `satisfies Record<Currency, PaymentProvider>` means adding a new
// currency to CURRENCIES will fail type-checking until a mapping is added.

export const CURRENCY_PROVIDER_MAP = {
  NGN: 'paystack',
  USD: 'flutterwave',
  EUR: 'flutterwave',
  GBP: 'flutterwave',
  EGP: 'flutterwave',
  GHS: 'flutterwave',
  GNF: 'flutterwave',
  KES: 'flutterwave',
  MAD: 'flutterwave',
  MWK: 'flutterwave',
  RWF: 'flutterwave',
  SLL: 'flutterwave',
  STD: 'flutterwave',
  TZS: 'flutterwave',
  UGX: 'flutterwave',
  XAF: 'flutterwave',
  XOF: 'flutterwave',
  ZAR: 'flutterwave',
  ZMW: 'flutterwave',
} as const satisfies Record<Currency, PaymentProvider>;

/** Throws on unsupported currencies, including untrusted request input. */
export function providerForCurrency(currency: string): PaymentProvider {
  if (!(currency in CURRENCY_PROVIDER_MAP)) {
    throw new Error(`Unsupported currency: ${currency}`);
  }
  return CURRENCY_PROVIDER_MAP[currency as Currency];
}

/** Guards payment-initiation payloads. */
export function isProviderValidForCurrency(
  provider: string,
  currency: string,
): boolean {
  if (!(currency in CURRENCY_PROVIDER_MAP)) return false;
  return CURRENCY_PROVIDER_MAP[currency as Currency] === provider;
}


export const ATTENDANCE_MODES = [
  'physically',
  'online',
  'not_sure',
] as const;

export type AttendanceMode = (typeof ATTENDANCE_MODES)[number];

export const GENDERS = [
  'male',
  'female',
] as const;

export type Gender = (typeof GENDERS)[number];

export const PARTICIPANT_STATUSES = [
  'unconfirmed',
  'confirmed',
  'checked_in',
] as const;

export type ParticipantStatus = (typeof PARTICIPANT_STATUSES)[number];


export const SCAN_TYPES = [
  'arrival',
  'daily_attendance',
  'custom',
] as const;

export type ScanType = (typeof SCAN_TYPES)[number];

export const SCAN_RESULTS = [
  'valid',
  'already_checked_in',
  'invalid_signature',
  'forged',
  'conflict',
] as const;

export type ScanResult = (typeof SCAN_RESULTS)[number];


export const STAFF_ROLES = ['staff', 'admin'] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];
