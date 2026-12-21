CREATE TABLE "landmarks" (
	"city_id" text NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "landmarks_city_id_id_pk" PRIMARY KEY("city_id","id")
);
--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "landmark_ids" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "how_to_find" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "maps_link" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "landmarks" ADD CONSTRAINT "landmarks_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
-- Added by hand: famous places to start with. Positions are from OpenStreetMap
-- (© OpenStreetMap contributors). No place mentions one until the team ticks it.
INSERT INTO "landmarks" ("city_id", "id", "name", "lat", "lng") VALUES
  ('hyderabad', 'charminar', 'Charminar', 17.361602, 78.474642),
  ('hyderabad', 'golconda-fort', 'Golconda Fort', 17.383367, 78.401099),
  ('hyderabad', 'birla-mandir', 'Birla Mandir', 17.405698, 78.469259),
  ('hyderabad', 'salar-jung-museum', 'Salar Jung Museum', 17.371392, 78.480150),
  ('hyderabad', 'chowmahalla-palace', 'Chowmahalla Palace', 17.357582, 78.471705),
  ('hyderabad', 'mecca-masjid', 'Mecca Masjid', 17.360660, 78.473606),
  ('hyderabad', 'qutb-shahi-tombs', 'Qutb Shahi Tombs', 17.397371, 78.400162),
  ('hyderabad', 'cyber-towers', 'Cyber Towers', 17.450675, 78.380143),
  ('hyderabad', 'kbr-national-park', 'KBR National Park', 17.420177, 78.420523),
  ('hyderabad', 'nehru-zoological-park', 'Nehru Zoological Park', 17.351442, 78.445560),
  ('hyderabad', 'shilparamam', 'Shilparamam', 17.452938, 78.379494),
  ('hyderabad', 'secunderabad-railway-station', 'Secunderabad Railway Station', 17.433859, 78.502051),
  ('hyderabad', 'nampally-railway-station', 'Nampally Railway Station', 17.392422, 78.467596),
  ('hyderabad', 'moazzam-jahi-market', 'Moazzam Jahi Market', 17.384397, 78.475212),
  ('hyderabad', 'ikea', 'IKEA', 17.438963, 78.375318),
  ('hyderabad', 'lumbini-park', 'Lumbini Park', 17.409714, 78.472823),
  ('hyderabad', 'osmania-arts-college', 'Osmania University Arts College', 17.419140, 78.526358);
