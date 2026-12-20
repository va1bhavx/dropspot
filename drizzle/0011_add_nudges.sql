CREATE TABLE "nudge_changes" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "nudge_changes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"action" text NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "nudge_changes_action_check" CHECK ("nudge_changes"."action" in ('paused', 'resumed'))
);
--> statement-breakpoint
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_kind_check";--> statement-breakpoint
ALTER TABLE "notifications" ADD COLUMN "nudge_id" text;--> statement-breakpoint
ALTER TABLE "notifications" ADD COLUMN "nudge_date" date;--> statement-breakpoint
ALTER TABLE "push_devices" ADD COLUMN "wants_nudges" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_nudge_date_unique" UNIQUE("nudge_date");--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_kind_check" CHECK ("notifications"."kind" in ('new-place', 'message', 'nudge'));