export const requests = [
  { path: '/orders/42' },
  { name: 'POST /orders with no items', method: 'POST', path: '/orders', body: { items: [] } },
  { path: '/orders/42/receipt', only: 'after' },
  { path: '/health' },
]
