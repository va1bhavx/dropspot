CREATE TABLE "collection_spots" (
	"user_id" uuid NOT NULL,
	"collection_id" text NOT NULL,
	"place_id" text NOT NULL,
	"position" bigint GENERATED ALWAYS AS IDENTITY (sequence name "collection_spots_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	CONSTRAINT "collection_spots_user_id_collection_id_place_id_pk" PRIMARY KEY("user_id","collection_id","place_id")
);
--> statement-breakpoint
CREATE TABLE "collections" (
	"user_id" uuid NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	"position" bigint GENERATED ALWAYS AS IDENTITY (sequence name "collections_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "collections_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"favourite_vibes" text[] DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "spots" (
	"user_id" uuid NOT NULL,
	"place_id" text NOT NULL,
	"status" text NOT NULL,
	"position" bigint GENERATED ALWAYS AS IDENTITY (sequence name "spots_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "spots_user_id_place_id_pk" PRIMARY KEY("user_id","place_id"),
	CONSTRAINT "spots_status_check" CHECK ("spots"."status" in ('want-to-go', 'visited'))
);
--> statement-breakpoint
ALTER TABLE "collection_spots" ADD CONSTRAINT "collection_spots_user_id_collection_id_collections_user_id_id_fk" FOREIGN KEY ("user_id","collection_id") REFERENCES "public"."collections"("user_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collection_spots" ADD CONSTRAINT "collection_spots_user_id_place_id_spots_user_id_place_id_fk" FOREIGN KEY ("user_id","place_id") REFERENCES "public"."spots"("user_id","place_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collections" ADD CONSTRAINT "collections_user_id_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spots" ADD CONSTRAINT "spots_user_id_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Added by hand, because Neon Auth owns the user table and Drizzle must not manage it
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_neon_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id") ON DELETE cascade;
