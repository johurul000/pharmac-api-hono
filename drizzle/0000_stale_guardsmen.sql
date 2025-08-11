CREATE TABLE "invoice_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"invoice_id" integer NOT NULL,
	"medicine_name" varchar(255) NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"total" numeric(10, 2) DEFAULT '0.00'
);
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" serial PRIMARY KEY NOT NULL,
	"invoice_number" varchar(13) NOT NULL,
	"date" date DEFAULT now(),
	"customer_name" varchar(255) NOT NULL,
	"customer_email" varchar(255),
	"customer_phone" varchar(15),
	"pharmacy_name" varchar(255) NOT NULL,
	"pharmacy_email" varchar(255),
	"pharmacy_phone" varchar(15),
	"subtotal" numeric(10, 2),
	"discount_percentage" numeric(5, 2) DEFAULT '0.00',
	"tax_percentage" numeric(5, 2) DEFAULT '0.00',
	"total" numeric(10, 2),
	CONSTRAINT "invoices_invoice_number_unique" UNIQUE("invoice_number")
);
--> statement-breakpoint
CREATE TABLE "pharmacy_stock" (
	"id" serial PRIMARY KEY NOT NULL,
	"medicine_name" varchar(255) NOT NULL,
	"description" text,
	"price" numeric(10, 2),
	"manufacturer_name" varchar(255),
	"medicine_type" varchar(255),
	"pack_size_label" varchar(255),
	"short_composition1" varchar(255),
	"short_composition2" varchar(255),
	"quantity" integer NOT NULL,
	"threshold" integer DEFAULT 0,
	"batch_number" varchar(255),
	"expiry_date" date,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE cascade ON UPDATE no action;