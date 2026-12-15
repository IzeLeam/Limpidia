-- Un dossier par saison (millésime). Les lignes existantes reçoivent une saison vide : au démarrage,
-- l'application la remplace par l'année choisie dans leur formulaire chiffré (rangerSansSaison, lib/dossiers.ts).
ALTER TABLE "dossier" DROP CONSTRAINT "dossier_pkey";--> statement-breakpoint
ALTER TABLE "dossier" ADD COLUMN "annee" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "dossier" ALTER COLUMN "annee" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "dossier" ADD CONSTRAINT "dossier_user_id_annee_pk" PRIMARY KEY("user_id","annee");--> statement-breakpoint
ALTER TABLE "comparaison" ADD COLUMN "annee" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "comparaison" ALTER COLUMN "annee" DROP DEFAULT;
