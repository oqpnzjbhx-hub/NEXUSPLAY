export type Money = { amountMinor: number; currency: string };
export function toMinor(amount: number): number { if (!Number.isFinite(amount) || amount < 0) throw new Error('Invalid amount'); return Math.round(amount * 100); }
export function formatMoney(value: Money, locale='en'): string { return new Intl.NumberFormat(locale,{style:'currency',currency:value.currency}).format(value.amountMinor/100); }
export function addMoney(a:Money,b:Money):Money { if(a.currency!==b.currency) throw new Error('Currency mismatch'); return {currency:a.currency,amountMinor:a.amountMinor+b.amountMinor}; }
