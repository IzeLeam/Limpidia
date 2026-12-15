// Au démarrage du serveur : range dans leur saison les dossiers enregistrés avant les saisons (lib/dossiers.ts).
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { rangerSansSaison } = await import("@/lib/dossiers");
  // Un échec n'empêche pas le démarrage : les lignes concernées restent en base, intactes, jusqu'au suivant.
  await rangerSansSaison().catch((e) => console.error("Saisons : anciens dossiers non rangés", e));
}
