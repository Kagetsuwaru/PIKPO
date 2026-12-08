export function calculate(product) {
  const expenses = product.expenses ?? []
  const total = expenses.reduce((sum, item) => sum + Number(item.amount), 0)
  const commission = Number(product.commissionPercent ?? 0)
  const target = Number(product.desiredMargin ?? 20)
  const price = Number(product.price)
  const empty = { total, breakEvenPrice: null, recommendedPrice: null, margin: null, profit: null }
  if (!expenses.length || !Number.isFinite(total) || total < 0 || !Number.isFinite(commission) || commission < 0 || commission >= 100) return empty
  const round = x => Math.round(x * 100) / 100
  const ceil = x => Math.ceil(x * 100 - 1e-8) / 100
  const profit = price * (1 - commission / 100) - total
  return { total, breakEvenPrice: ceil(total / (1 - commission / 100)), recommendedPrice: Number.isFinite(target) && target >= 0 && commission + target < 100 ? ceil(total / (1 - (commission + target) / 100)) : null, margin: price > 0 ? round(profit / price * 100) : null, profit: price > 0 ? round(profit) : null }
}
