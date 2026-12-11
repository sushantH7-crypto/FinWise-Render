
const CURRENCY_LOCALES = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

const CACHE_KEY = 'finwise-exchange-rates';

const FALLBACK_RATES = {
  INR: 1,
};

export function getCurrency() {
  try {
    const settings = JSON.parse(
      localStorage.getItem('finwise-settings') || '{}'
    );

    return CURRENCY_LOCALES[settings.currency]
      ? settings.currency
      : 'INR';
  } catch {
    return 'INR';
  }
}

export async function getExchangeRates() {
  try {
    const cached = JSON.parse(
      localStorage.getItem(CACHE_KEY) || 'null'
    );

    // Reuse cached rates for 12 hours
    if (
      cached?.rates &&
      cached?.timestamp &&
      Date.now() - cached.timestamp < 12 * 60 * 60 * 1000
    ) {
      return cached.rates;
    }

    const response = await fetch(
      'https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,EUR,GBP'
    );

    if (!response.ok) {
      throw new Error('Unable to fetch exchange rates');
    }

    const data = await response.json();

    const rates = {
      INR: 1,
      USD: data.rates.USD,
      EUR: data.rates.EUR,
      GBP: data.rates.GBP,
    };

    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        rates,
        timestamp: Date.now(),
        date: data.date,
      })
    );

    return rates;
  } catch (error) {
    console.error('Exchange rate error:', error);

    // Use the last saved rates if the internet is unavailable
    try {
      const cached = JSON.parse(
        localStorage.getItem(CACHE_KEY) || 'null'
      );

      if (cached?.rates) {
        return cached.rates;
      }
    } catch {
      // Ignore invalid cache
    }

    return FALLBACK_RATES;
  }
}

export function formatCurrency(
  amount,
  currency = getCurrency(),
  rates = FALLBACK_RATES
) {
  const selectedCurrency = CURRENCY_LOCALES[currency]
    ? currency
    : 'INR';

  const numericAmount = Number(amount) || 0;
  const rate = Number(rates[selectedCurrency]) || 0;

  const convertedAmount =
    selectedCurrency === 'INR'
      ? numericAmount
      : rate > 0
        ? numericAmount * rate
        : numericAmount;

  return new Intl.NumberFormat(
    CURRENCY_LOCALES[selectedCurrency],
    {
      style: 'currency',
      currency: selectedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(convertedAmount);
}
