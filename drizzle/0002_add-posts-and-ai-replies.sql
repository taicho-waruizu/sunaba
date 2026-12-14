CREATE TABLE "ai_replies" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ai_replies_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"post_id" bigint NOT NULL,
	"character" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"content" text,
	"related_post_ids" bigint[] DEFAULT '{}'::bigint[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_replies_post_id_character_unique" UNIQUE("post_id","character"),
	CONSTRAINT "ai_replies_status_valid" CHECK ("ai_replies"."status" in ('pending', 'done', 'failed')),
	CONSTRAINT "ai_replies_done_has_content" CHECK ("ai_replies"."status" <> 'done' or "ai_replies"."content" is not null)
);
--> statement-breakpoint
CREATE TABLE "ai_reply_messages" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ai_reply_messages_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"ai_reply_id" bigint NOT NULL,
	"role" text NOT NULL,
	"user_id" text,
	"reply_to_id" bigint,
	"status" text DEFAULT 'pending' NOT NULL,
	"content" text,
	"related_post_ids" bigint[] DEFAULT '{}'::bigint[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_reply_messages_role_valid" CHECK ("ai_reply_messages"."role" in ('user', 'ai')),
	CONSTRAINT "ai_reply_messages_status_valid" CHECK ("ai_reply_messages"."status" in ('pending', 'done', 'failed')),
	CONSTRAINT "ai_reply_messages_user_row" CHECK ("ai_reply_messages"."role" <> 'user' or (
        "ai_reply_messages"."user_id" is not null
        and "ai_reply_messages"."reply_to_id" is null
        and "ai_reply_messages"."status" = 'done'
        and "ai_reply_messages"."content" is not null
        and (
  char_length("ai_reply_messages"."content") between 1 and 280
  and btrim("ai_reply_messages"."content", ' ' || chr(9) || chr(10) || chr(13) || chr(12288)) <> ''
)
      )),
	CONSTRAINT "ai_reply_messages_ai_row" CHECK ("ai_reply_messages"."role" <> 'ai' or (
        "ai_reply_messages"."reply_to_id" is not null
        and "ai_reply_messages"."user_id" is null
        and ("ai_reply_messages"."status" <> 'done' or "ai_reply_messages"."content" is not null)
      ))
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "posts_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"content" text NOT NULL,
	"embedding" vector(1536),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "posts_content_valid" CHECK ((
  char_length("posts"."content") between 1 and 280
  and btrim("posts"."content", ' ' || chr(9) || chr(10) || chr(13) || chr(12288)) <> ''
))
);
--> statement-breakpoint
ALTER TABLE "ai_replies" ADD CONSTRAINT "ai_replies_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_reply_messages" ADD CONSTRAINT "ai_reply_messages_ai_reply_id_ai_replies_id_fk" FOREIGN KEY ("ai_reply_id") REFERENCES "public"."ai_replies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_reply_messages" ADD CONSTRAINT "ai_reply_messages_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_reply_messages" ADD CONSTRAINT "ai_reply_messages_reply_to_id_ai_reply_messages_id_fk" FOREIGN KEY ("reply_to_id") REFERENCES "public"."ai_reply_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_reply_messages_ai_reply_id_id_idx" ON "ai_reply_messages" USING btree ("ai_reply_id","id");--> statement-breakpoint
CREATE INDEX "ai_reply_messages_user_id_ai_reply_id_idx" ON "ai_reply_messages" USING btree ("user_id","ai_reply_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ai_reply_messages_reply_to_id_idx" ON "ai_reply_messages" USING btree ("reply_to_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ai_reply_messages_one_pending_idx" ON "ai_reply_messages" USING btree ("ai_reply_id") WHERE "ai_reply_messages"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "posts_user_id_created_at_idx" ON "posts" USING btree ("user_id","created_at" DESC NULLS LAST);