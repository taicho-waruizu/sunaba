ALTER TABLE "ai_replies" ADD COLUMN "related_message_ids" bigint[] DEFAULT '{}'::bigint[] NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_reply_messages" ADD COLUMN "embedding" vector(1536);--> statement-breakpoint
ALTER TABLE "ai_reply_messages" ADD COLUMN "related_message_ids" bigint[] DEFAULT '{}'::bigint[] NOT NULL;