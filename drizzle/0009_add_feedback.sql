CREATE TABLE "feedback" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "feedback_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"user_id" uuid NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"extra" text,
	"status" text DEFAULT 'new' NOT NULL,
	"latest_note" text,
	"browser" text,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feedback_type_check" CHECK ("feedback"."type" in ('bug', 'idea', 'update', 'task')),
	CONSTRAINT "feedback_status_check" CHECK ("feedback"."status" in ('new', 'in-progress', 'deployed', 'closed'))
);
--> statement-breakpoint
CREATE TABLE "feedback_changes" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "feedback_changes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"feedback_id" bigint NOT NULL,
	"user_id" uuid NOT NULL,
	"action" text NOT NULL,
	"from_status" text,
	"to_status" text,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feedback_changes_action_check" CHECK ("feedback_changes"."action" in ('moved', 'hidden', 'shown'))
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "email_feedback_updates" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "feedback_changes" ADD CONSTRAINT "feedback_changes_feedback_id_feedback_id_fk" FOREIGN KEY ("feedback_id") REFERENCES "public"."feedback"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Added by hand, as for profiles: Neon Auth owns the user table. Deleting the account deletes its reports.
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_user_id_neon_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id") ON DELETE cascade;
