ALTER TABLE "repair_order" ALTER COLUMN "userId" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "repair_order" ADD COLUMN "trackingCode" text;--> statement-breakpoint
ALTER TABLE "repair_order" ADD CONSTRAINT "repair_order_trackingCode_unique" UNIQUE("trackingCode");