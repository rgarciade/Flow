import { createServer } from 'node:http'

const order = {
  id: 42,
  customer: 'Ada',
  items: [{ drink: 'Flat white', quantity: 1 }],
  total: { amount: 3.2, currency: 'EUR' },
}

createServer((request, response) => {
  const reply = (status, body) => response.writeHead(status).end(JSON.stringify(body))
  if (request.url === '/health') return reply(200, { ok: true })
  if (request.url === '/orders/42') return reply(200, order)
  if (request.url === '/orders/42/receipt') return reply(200, { order: 42, paid: true })
  if (request.method === 'POST') return reply(422, { error: 'An order needs at least one item', field: 'items' })
  reply(404, { error: 'Not found' })
}).listen(process.env.PORT)
