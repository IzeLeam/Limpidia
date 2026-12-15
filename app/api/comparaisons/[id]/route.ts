import { lireRequete, reponse } from "@/lib/api";
import { modifierComparaison, supprimerComparaison } from "@/lib/dossiers";
import { nettoyerPartiel } from "@/lib/fiscal/formulaire";

export async function PATCH(req: Request, ctx: RouteContext<"/api/comparaisons/[id]">) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  const { nom, modifications } = r.corps;
  const trouvee = await modifierComparaison(r.userId, id, {
    nom: typeof nom === "string" ? nom : undefined,
    modifications: modifications === undefined ? undefined : nettoyerPartiel(modifications),
  });
  return trouvee ? reponse(204) : reponse(404, "Comparaison introuvable.");
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/comparaisons/[id]">) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  return (await supprimerComparaison(r.userId, id)) ? reponse(204) : reponse(404, "Comparaison introuvable.");
}
