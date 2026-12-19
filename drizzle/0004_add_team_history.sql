CREATE TABLE "team_changes" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "team_changes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"user_id" uuid NOT NULL,
	"member_email" text NOT NULL,
	"action" text NOT NULL,
	"role" text NOT NULL,
	"previous_role" text,
	"is_email_sent" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "team_changes_action_check" CHECK ("team_changes"."action" in ('invited', 'role-changed', 'removed'))
);
