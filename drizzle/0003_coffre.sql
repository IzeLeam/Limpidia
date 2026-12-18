CREATE TABLE "cle" (
	"user_id" text PRIMARY KEY NOT NULL,
	"sel" text NOT NULL,
	"kdf" jsonb NOT NULL,
	"enveloppe" text NOT NULL,
	"enveloppe_secours" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cle" ADD CONSTRAINT "cle_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;