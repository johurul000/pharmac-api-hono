import { Hono } from 'hono';
import { z } from 'zod';
import { pharmacyStock } from '../db/schema.js';
import { db } from '../db/client.js';
import { eq } from 'drizzle-orm';

const stockRoute = new Hono();

const stockSchema = z.object({
  medicineName: z.string(),
  description: z.string().optional(),
  price: z.string().optional(), 
  manufacturerName: z.string().optional(),
  medicineType: z.string().optional(),
  packSizeLabel: z.string().optional(),
  shortComposition1: z.string().optional(),
  shortComposition2: z.string().optional(),
  quantity: z.number().int(),
  threshold: z.number().int().optional(),
  batchNumber: z.string().optional(),
  expiryDate: z.string().optional(),
});

stockRoute.post('/', async (c) => {
  const body = await c.req.json();

  const parsed = stockSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues }, 400);
  }

  const data = parsed.data;

  const result = await db
    .insert(pharmacyStock)
    .values({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  return c.json({ message: 'Stock added', stock: result[0] });
});

stockRoute.get('/', async (c) => {
    const allStocks = await db.select().from(pharmacyStock)
    return c.json(allStocks)
})

stockRoute.get('/:id', async (c) => {
    const id = Number(c.req.param('id'))
    const item = await db.query.pharmacyStock.findFirst({
      where: (fields, { eq }) => eq(fields.id, id),
    })
  
    if (!item) return c.notFound()
    return c.json(item)
})

stockRoute.patch('/:id', async (c) => {
    const id = Number(c.req.param('id'))
    const body = await c.req.json()
  
    const updated = await db
        .update(pharmacyStock)
        .set(body)
        .where(eq(pharmacyStock.id, id))
        .returning();
  
    return c.json({ updated: updated[0] })
})

stockRoute.delete('/:id', async (c) => {
    const id = Number(c.req.param('id'))
  
    const deleted = await db
        .delete(pharmacyStock)
        .where(eq(pharmacyStock.id, id))
        .returning();
  
    return c.json({ deleted: deleted[0] })
})

export default stockRoute;
