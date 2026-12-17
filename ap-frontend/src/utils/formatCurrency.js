export function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

export function formatNumber(num) {
  return new Intl.NumberFormat('vi-VN').format(num);
}

export function parseNumber(str) {
  return parseInt(str?.replace(/\D/g, ''), 10) || 0;
}
