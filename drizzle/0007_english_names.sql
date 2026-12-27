ALTER TABLE "dossier" RENAME TO "tax_file";--> statement-breakpoint
ALTER TABLE "tax_file" RENAME COLUMN "donnees" TO "ciphertext";--> statement-breakpoint
ALTER TABLE "tax_file" RENAME CONSTRAINT "dossier_user_id_user_id_fk" TO "tax_file_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "tax_file" RENAME CONSTRAINT "dossier_pkey" TO "tax_file_pkey";--> statement-breakpoint
ALTER TABLE "comparaison" RENAME TO "scenario";--> statement-breakpoint
ALTER TABLE "scenario" RENAME COLUMN "donnees" TO "ciphertext";--> statement-breakpoint
ALTER TABLE "scenario" RENAME CONSTRAINT "comparaison_user_id_user_id_fk" TO "scenario_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "scenario" RENAME CONSTRAINT "comparaison_pkey" TO "scenario_pkey";--> statement-breakpoint
ALTER TABLE "cle" RENAME TO "vault_key";--> statement-breakpoint
ALTER TABLE "vault_key" RENAME COLUMN "sel" TO "salt";--> statement-breakpoint
ALTER TABLE "vault_key" RENAME COLUMN "enveloppe" TO "wrapped_key";--> statement-breakpoint
ALTER TABLE "vault_key" RENAME COLUMN "enveloppe_secours" TO "recovery_wrapped_key";--> statement-breakpoint
ALTER TABLE "vault_key" RENAME CONSTRAINT "cle_user_id_user_id_fk" TO "vault_key_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "vault_key" RENAME CONSTRAINT "cle_pkey" TO "vault_key_pkey";--> statement-breakpoint
ALTER TABLE "achat" RENAME TO "purchase";--> statement-breakpoint
ALTER TABLE "purchase" RENAME COLUMN "saison" TO "season";--> statement-breakpoint
ALTER TABLE "purchase" RENAME COLUMN "paiement" TO "payment_id";--> statement-breakpoint
ALTER TABLE "purchase" RENAME COLUMN "soutien" TO "early_supporter";--> statement-breakpoint
ALTER TABLE "purchase" RENAME COLUMN "retracte_le" TO "withdrawn_at";--> statement-breakpoint
ALTER TABLE "purchase" RENAME CONSTRAINT "achat_user_id_user_id_fk" TO "purchase_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "purchase" RENAME CONSTRAINT "achat_user_id_saison_pk" TO "purchase_user_id_season_pk";--> statement-breakpoint
ALTER TABLE "commande" RENAME TO "checkout_order";--> statement-breakpoint
ALTER TABLE "checkout_order" RENAME COLUMN "saison" TO "season";--> statement-breakpoint
ALTER TABLE "checkout_order" RENAME COLUMN "soutien" TO "early_supporter";--> statement-breakpoint
ALTER TABLE "checkout_order" RENAME COLUMN "expire" TO "expires_at";--> statement-breakpoint
ALTER TABLE "checkout_order" RENAME CONSTRAINT "commande_user_id_user_id_fk" TO "checkout_order_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "checkout_order" RENAME CONSTRAINT "commande_user_id_saison_pk" TO "checkout_order_user_id_season_pk";--> statement-breakpoint
ALTER INDEX "comparaison_user_id_idx" RENAME TO "scenario_user_id_idx";
