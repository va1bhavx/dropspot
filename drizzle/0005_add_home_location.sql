ALTER TABLE "profiles" ADD COLUMN "home_lat" double precision;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "home_lng" double precision;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_home_complete" CHECK (("profiles"."home_lat" is null) = ("profiles"."home_lng" is null));