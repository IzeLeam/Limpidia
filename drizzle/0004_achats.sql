CREATE TABLE "achat" (
	"user_id" text NOT NULL,
	"saison" text NOT NULL,
	"paiement" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "achat_user_id_saison_pk" PRIMARY KEY("user_id","saison")
);
--> statement-breakpoint
ALTER TABLE "achat" ADD CONSTRAINT "achat_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;