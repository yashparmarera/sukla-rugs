/**
 * Formats a Shopify money amount using the currency code returned by the
 * Storefront API, instead of assuming USD.
 */
export function formatMoney(amount: string | number, currencyCode: string = 'USD'): string {
  const value = typeof amount === 'number' ? amount : parseFloat(amount);

  if (Number.isNaN(value)) {
    return '';
  }

  try {
    // Drop decimals for currencies that use whole units (INR, JPY, etc.);
    // keep up to 2 decimal places for currencies like USD that need them.
    const fractionDigits = new Intl.NumberFormat('en-IN', { style: 'currency', currency: currencyCode })
      .formatToParts(1.1)
      .some((p) => p.type === 'decimal') ? undefined : 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: fractionDigits ?? 0,
      maximumFractionDigits: fractionDigits ?? 2
    }).format(value);
  } catch {
    // Unknown currency code: fall back to a plain, honest whole-unit amount.
    return `${currencyCode} ${Math.round(value)}`;
  }
}
