-- Names typed per place replace the shared list from 0014, which no place used.
ALTER TABLE "places" ADD COLUMN "nearby_places" text[] DEFAULT '{}' NOT NULL;
--> statement-breakpoint
DROP TABLE "landmarks" CASCADE;--> statement-breakpoint
ALTER TABLE "places" DROP COLUMN "landmark_ids";
