import { Hono } from 'hono';
import { db } from '../db/client.js';
import { pharmacyStock, invoices } from '../db/schema.js';
import { count, eq, gt, lte, or, isNull, sum, and } from 'drizzle-orm';

const metricsRoute = new Hono();

metricsRoute.get('/', async (c) => {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  
      const [{ count: totalMedicines }] = await db
        .select({ count: count() })
        .from(pharmacyStock);
  
      const [{ count: lowStockMedicines }] = await db
        .select({ count: count() })
        .from(pharmacyStock)
        .where(lte(pharmacyStock.quantity, pharmacyStock.threshold));
  
      const [{ count: invoiceCount }] = await db
        .select({ count: count() })
        .from(invoices);
  
      const [{ sum: totalRevenue }] = await db
        .select({ sum: sum(invoices.total) })
        .from(invoices);
  
      const [{ count: todaysInvoices }] = await db
        .select({ count: count() })
        .from(invoices)
        .where(eq(invoices.date, today));
  
      const [{ sum: todaysRevenue }] = await db
        .select({ sum: sum(invoices.total) })
        .from(invoices)
        .where(eq(invoices.date, today));
  
      const [{ count: expiredMedicines }] = await db
        .select({ count: count() })
        .from(pharmacyStock)
        .where(lte(pharmacyStock.expiryDate, today));
  
      const [{ count: availableMedicines }] = await db
        .select({ count: count() })
        .from(pharmacyStock)
        .where(
          and(
            gt(pharmacyStock.quantity, 0),
            or(
              isNull(pharmacyStock.expiryDate),
              gt(pharmacyStock.expiryDate, today)
            )
          )
        );
  
      return c.json({
        totalMedicines,
        lowStockMedicines,
        expiredMedicines,
        availableMedicines,
        totalInvoices: invoiceCount,
        totalRevenue: totalRevenue || '0.00',
        todaysInvoices,
        todaysRevenue: todaysRevenue || '0.00',
      });
    } catch (error) {
      console.error(error);
      return c.json({ error: 'Failed to fetch dashboard metrics' }, 500);
    }
  });

export default metricsRoute;
