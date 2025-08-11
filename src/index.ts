import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import stockRoute from './routes/stock.ts'
import invoiceRoute from './routes/invoice.ts'
import metricsRoute from './routes/metrics.ts'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.route('/stock', stockRoute)
app.route('/invoice', invoiceRoute)
app.route('/metrics', metricsRoute)

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})


