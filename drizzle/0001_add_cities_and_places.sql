CREATE TABLE "areas" (
	"city_id" text NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "areas_city_id_id_pk" PRIMARY KEY("city_id","id")
);
--> statement-breakpoint
CREATE TABLE "cities" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"center_lat" double precision NOT NULL,
	"center_lng" double precision NOT NULL,
	"zoom" real NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"position" bigint GENERATED ALWAYS AS IDENTITY (sequence name "cities_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cities_status_check" CHECK ("cities"."status" in ('draft', 'coming-soon', 'live'))
);
--> statement-breakpoint
CREATE TABLE "places" (
	"id" text PRIMARY KEY NOT NULL,
	"city_id" text NOT NULL,
	"area_id" text NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"emoji" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"price_level" smallint NOT NULL,
	"vibes" text[] DEFAULT '{}' NOT NULL,
	"description" text NOT NULL,
	"must_try" text[] DEFAULT '{}' NOT NULL,
	"best_time" text NOT NULL,
	"tip" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"last_checked_at" timestamp with time zone,
	"position" bigint GENERATED ALWAYS AS IDENTITY (sequence name "places_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "places_status_check" CHECK ("places"."status" in ('draft', 'published', 'closed')),
	CONSTRAINT "places_price_level_check" CHECK ("places"."price_level" between 1 and 4)
);
--> statement-breakpoint
ALTER TABLE "areas" ADD CONSTRAINT "areas_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_city_id_area_id_areas_city_id_id_fk" FOREIGN KEY ("city_id","area_id") REFERENCES "public"."areas"("city_id","id") ON DELETE no action ON UPDATE no action;