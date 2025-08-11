// routes/invoice.ts
import { Hono } from 'hono';
import { db } from '../db/client.js';
import { invoiceItems, pharmacyStock } from '../db/schema.js';
import { invoices} from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { sql } from 'drizzle-orm';


const invoiceRoute = new Hono();

function generateInvoiceNumber(): string {
    return 'INV' + Date.now().toString().slice(-10);
  }
  
  // Schema (without invoiceNumber)
  const addInvoiceSchema = z.object({
    customerName: z.string().min(1),
    customerEmail: z.string().email().optional(),
    customerPhone: z.string().optional(),
  
    pharmacyName: z.string().min(1),
    pharmacyEmail: z.string().email().optional(),
    pharmacyPhone: z.string().optional(),
  
    subtotal: z.string(), // numeric as string from frontend
    discountPercentage: z.string().optional(),
    taxPercentage: z.string().optional(),
    total: z.string(),
  
    items: z.array(
      z.object({
        medicineName: z.string(),
        quantity: z.number().int().positive(),
        price: z.string(), // numeric as string
        total: z.string(),
      })
    ),
  });
  
  invoiceRoute.post('/', async (c) => {
    const body = await c.req.json();
    const parsed = addInvoiceSchema.safeParse(body);
  
    if (!parsed.success) {
      return c.json({ error: parsed.error.issues }, 400);
    }
  
    const {
      customerName,
      customerEmail,
      customerPhone,
      pharmacyName,
      pharmacyEmail,
      pharmacyPhone,
      subtotal,
      discountPercentage = '0.00',
      taxPercentage = '0.00',
      total,
      items,
    } = parsed.data;
  
    const invoiceNumber = generateInvoiceNumber();
  
    // Check stock availability
    for (const item of items) {
      const stock = await db.query.pharmacyStock.findFirst({
        where: eq(pharmacyStock.medicineName, item.medicineName),
      });
  
      if (!stock) {
        return c.json({ error: `Medicine '${item.medicineName}' not found in stock.` }, 400);
      }
  
      if (stock.quantity < item.quantity) {
        return c.json({
          error: `Not enough stock for '${item.medicineName}'. Available: ${stock.quantity}`,
        }, 400);
      }
    }
  
    // Insert invoice
    const [invoice] = await db.insert(invoices).values({
      invoiceNumber,
      customerName,
      customerEmail,
      customerPhone,
      pharmacyName,
      pharmacyEmail,
      pharmacyPhone,
      subtotal,
      discountPercentage,
      taxPercentage,
      total,
    }).returning();
  
    // Insert items and update stock
    for (const item of items) {
      await db.insert(invoiceItems).values({
        invoiceId: invoice.id,
        medicineName: item.medicineName,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
      });
  
      await db.update(pharmacyStock)
        .set({
          quantity: sql`${pharmacyStock.quantity} - ${item.quantity}`,
        })
        .where(eq(pharmacyStock.medicineName, item.medicineName));
    }
  
    return c.json({
      message: 'Invoice created successfully',
      invoiceId: invoice.id,
      invoiceNumber,
    });
});



// Get all invoices
invoiceRoute.get('/', async (c) => {
  const allInvoices = await db.query.invoices.findMany();
  return c.json({ invoices: allInvoices });
});

// Get invoice by ID
invoiceRoute.get('/:id', async (c) => {
  const id = c.req.param('id');
  const invoice = await db.query.invoices.findFirst({
    where: eq(invoices.id, Number(id)),
    with: {
      items: true,
    },
  });

  if (!invoice) {
    return c.json({ error: 'Invoice not found' }, 404);
  }

  return c.json({ invoice });
});

export default invoiceRoute;
