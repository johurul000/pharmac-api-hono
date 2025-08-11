import { pgTable, serial, varchar, text, numeric, integer, date, timestamp, decimal } from 'drizzle-orm/pg-core';

export const pharmacyStock = pgTable('pharmacy_stock', {
  id: serial('id').primaryKey(),

  medicineName: varchar('medicine_name', { length: 255 }).notNull(),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }),
  manufacturerName: varchar('manufacturer_name', { length: 255 }),
  medicineType: varchar('medicine_type', { length: 255 }),
  packSizeLabel: varchar('pack_size_label', { length: 255 }),
  shortComposition1: varchar('short_composition1', { length: 255 }),
  shortComposition2: varchar('short_composition2', { length: 255 }),

  quantity: integer('quantity').notNull(),
  threshold: integer('threshold').default(0),
  batchNumber: varchar('batch_number', { length: 255 }),
  expiryDate: date('expiry_date'),

  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});



export const invoices = pgTable('invoices', {
  id: serial('id').primaryKey(),

  invoiceNumber: varchar('invoice_number', { length: 13 }).notNull().unique(),
  date: date('date').defaultNow(),

  customerName: varchar('customer_name', { length: 255 }).notNull(),
  customerEmail: varchar('customer_email', { length: 255 }),
  customerPhone: varchar('customer_phone', { length: 15 }),

  pharmacyName: varchar('pharmacy_name', { length: 255 }).notNull(),
  pharmacyEmail: varchar('pharmacy_email', { length: 255 }),
  pharmacyPhone: varchar('pharmacy_phone', { length: 15 }),

  subtotal: numeric('subtotal', { precision: 10, scale: 2 }),
  discountPercentage: numeric('discount_percentage', { precision: 5, scale: 2 }).default('0.00'),
  taxPercentage: numeric('tax_percentage', { precision: 5, scale: 2 }).default('0.00'),
  total: numeric('total', { precision: 10, scale: 2 }),
});



export const invoiceItems = pgTable('invoice_items', {
  id: serial('id').primaryKey(),

  invoiceId: integer('invoice_id').notNull().references(() => invoices.id, {
    onDelete: 'cascade',
  }),

  medicineName: varchar('medicine_name', { length: 255 }).notNull(),
  quantity: integer('quantity').notNull().default(1),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  total: numeric('total', { precision: 10, scale: 2 }).default('0.00'),
});
