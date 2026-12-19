CREATE TABLE "my_places" (
	"user_id" uuid NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"area" text,
	"link" text,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "my_places_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
ALTER TABLE "my_places" ADD CONSTRAINT "my_places_user_id_id_spots_user_id_place_id_fk" FOREIGN KEY ("user_id","id") REFERENCES "public"."spots"("user_id","place_id") ON DELETE cascade ON UPDATE no action;