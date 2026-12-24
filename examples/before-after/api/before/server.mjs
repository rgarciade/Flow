import { createServer } from 'node:http'

const order = { id: 42, customer: 'Ada', drink: 'Flat white', total: 3.2 }

createServer((request, response) => {
  const reply = (status, body) => response.writeHead(status).end(JSON.stringify(body))
  if (request.url === '/health') return reply(200, { ok: true })
  if (request.url === '/orders/42') return reply(200, order)
  if (request.method === 'POST') return reply(500, { error: 'Internal error' })
  reply(404, { error: 'Not found' })
}).listen(process.env.PORT)
