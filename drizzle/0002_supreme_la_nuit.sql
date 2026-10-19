ALTER TABLE "repair_order" ADD COLUMN "payment_status" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "repair_order" ADD COLUMN "paid_at" timestamp;