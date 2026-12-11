
export function calculateTotalIncome(transactions = []) {
  return transactions
    .filter((item) => item.type?.toLowerCase() === 'income')
    .reduce((total, item) => total + (Number(item.amount) || 0), 0);
}

export function calculateTotalExpenses(transactions = []) {
  return transactions
    .filter((item) => item.type?.toLowerCase() === 'expense')
    .reduce((total, item) => total + (Number(item.amount) || 0), 0);
}
