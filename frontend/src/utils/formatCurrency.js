
import {
  formatCurrency,
  getCurrency,
} from './currency';

export function formatAmount(amount, currency, rates) {
  return formatCurrency(
    amount,
    currency || getCurrency(),
    rates
  );
}

export function formatCompactAmount(amount, currency, rates) {
  const selectedCurrency = currency || getCurrency();

  const formatted = formatCurrency(
    amount,
    selectedCurrency,
    rates
  );

  return formatted;
}
