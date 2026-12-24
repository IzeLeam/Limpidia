CREATE TABLE "commande" (
	"user_id" text NOT NULL,
	"saison" text NOT NULL,
	"id" text NOT NULL,
	"soutien" boolean NOT NULL,
	"expire" timestamp NOT NULL,
	CONSTRAINT "commande_user_id_saison_pk" PRIMARY KEY("user_id","saison")
);
--> statement-breakpoint
ALTER TABLE "achat" ADD COLUMN "soutien" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "achat" ADD COLUMN "retracte_le" timestamp;--> statement-breakpoint
ALTER TABLE "commande" ADD CONSTRAINT "commande_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;