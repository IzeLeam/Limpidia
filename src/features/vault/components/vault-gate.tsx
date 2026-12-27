"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { creerCoffre, kitValide, ouvrir, ouvrirAvecKit, reemballer, type Cle } from "@/features/vault/crypto";
import { garder, oublier, reprendre } from "@/features/vault/browser-key-store";
import { NewPasswordField } from "@/features/auth/components/password-field";
import { KitSecours } from "./recovery-kit";

type Contexte = { dek: CryptoKey; userId: string; perdue: () => void };
const ContexteCoffre = createContext<Contexte | null>(null);

export function useCoffre() {
  const c = useContext(ContexteCoffre);
  if (!c) throw new Error("useCoffre hors de <Coffre>");
  return c;
}

// Déchiffre dans le navigateur ce que la page serveur a passé (`source`) ; undefined tant que ce n'est pas fait.
// Un échec veut dire que la clé gardée n'est plus la bonne (repartie de zéro ailleurs) : la garde redemande le secret.
// shortcut: un bloc abîmé déclenche aussi la demande du secret, sans autre message ; à distinguer si ça arrive.
export function useDechiffre<T>(source: unknown, dechiffrer: (dek: CryptoKey, userId: string) => Promise<T>) {
  const { dek, userId, perdue } = useCoffre();
  const [valeur, setValeur] = useState<{ source: unknown; v: T }>();
  useEffect(() => {
    let actif = true;
    dechiffrer(dek, userId).then((v) => actif && setValeur({ source, v }), () => actif && perdue());
    return () => { actif = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `dechiffrer` est recréée à chaque rendu ; `source` dit quand recommencer
  }, [dek, userId, source]);
  return valeur && valeur.source === source ? valeur.v : undefined;
}

async function enregistrerCle(cle: Cle) {
  const rep = await fetch("/api/vault-key", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(cle) });
  if (!rep.ok) throw new Error((await rep.json().catch(() => null))?.erreur ?? "Enregistrement de la clé impossible. Réessayez.");
}

// Juste après une connexion par mot de passe : ouvre la clé avec ce mot de passe, ou la crée au premier passage.
// Rend le kit de secours à montrer s'il vient d'être créé. Un échec est laissé à la garde des pages membres.
export async function ouvrirApresConnexion(motDePasse: string): Promise<string | null> {
  const rep = await fetch("/api/vault-key");
  if (!rep.ok) return null;
  const { userId, cle } = (await rep.json()) as { userId: string; cle: Cle | null };
  if (cle) {
    await garder(userId, await ouvrir(cle, motDePasse));
    return null;
  }
  const cree = await creerCoffre(motDePasse);
  await enregistrerCle(cree.cle);
  await garder(userId, cree.dek);
  return cree.kit;
}

type Vue = "chargement" | "creer" | "ouvrir" | "secours" | "ouvert";

// Entoure le contenu des pages membres : il ne s'affiche qu'une fois la clé de données ouverte dans ce navigateur.
// hasPassword : la clé s'ouvre par le mot de passe de connexion ; sinon (compte Google), par une phrase de chiffrement.
export function Coffre({ userId, cle: cleServeur, hasPassword, children }: {
  userId: string;
  cle: Cle | null;
  hasPassword: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [cle, setCle] = useState(cleServeur);
  const [vue, setVue] = useState<Vue>("chargement");
  const [dek, setDek] = useState<CryptoKey | null>(null);
  const [kit, setKit] = useState("");
  const [erreur, setErreur] = useState("");
  const [pending, setPending] = useState(false);
  const secret = hasPassword ? "mot de passe" : "phrase de chiffrement";

  useEffect(() => {
    reprendre(userId).catch(() => undefined).then((d) => {
      if (d) {
        setDek(d);
        setVue("ouvert");
      } else setVue(cleServeur ? "ouvrir" : "creer");
    });
  }, [userId, cleServeur]);

  async function ouvert(d: CryptoKey) {
    await garder(userId, d).catch(() => undefined); // sans IndexedDB (navigation privée) : redemandé à chaque page
    setDek(d);
    setVue("ouvert");
  }

  async function agir(e: React.FormEvent<HTMLFormElement>, action: (f: FormData) => Promise<void>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true);
    setErreur("");
    try {
      await action(f);
    } catch (err) {
      setErreur(err instanceof Error && err.name !== "OperationError" ? err.message : "Opération impossible. Réessayez.");
    }
    setPending(false);
  }

  // Phrase de chiffrement choisie (compte Google) : mêmes règles qu'un mot de passe, vérifiées ici puisque le serveur ne la voit jamais
  async function nouvellePhrase(f: FormData) {
    const phrase = String(f.get("nouveau"));
    if (phrase !== String(f.get("confirmation"))) throw new Error("Les deux phrases ne correspondent pas.");
    const verif = (await import("@/features/auth/password")).checkPassword(phrase);
    if (!verif.ok) throw new Error(verif.message);
    return phrase;
  }

  // shortcut: le mot de passe saisi ici n'est pas comparé à celui de connexion ; s'il diffère, il sera redemandé à chaque connexion.
  async function creer(f: FormData) {
    const valeur = hasPassword ? String(f.get("secret")) : await nouvellePhrase(f);
    const cree = await creerCoffre(valeur);
    await enregistrerCle(cree.cle);
    await garder(userId, cree.dek).catch(() => undefined);
    setCle(cree.cle);
    setDek(cree.dek);
    setKit(cree.kit);
  }

  async function deverrouiller(f: FormData) {
    const d = await ouvrir(cle!, String(f.get("secret"))).catch(() => {
      throw new Error(hasPassword
        ? "Ce mot de passe n'ouvre pas vos données. Si vous l'avez réinitialisé, utilisez votre kit de secours."
        : "Phrase de chiffrement incorrecte.");
    });
    await ouvert(d);
  }

  // Après un mot de passe oublié : le kit ouvre la clé, qu'on réemballe avec le mot de passe actuel (ou une nouvelle phrase)
  async function secourir(f: FormData) {
    const saisi = String(f.get("kit"));
    if (!kitValide(saisi)) throw new Error("Un kit de secours compte 32 caractères (lettres et chiffres 2 à 7).");
    const d = await ouvrirAvecKit(cle!, saisi).catch(() => { throw new Error("Ce kit de secours n'ouvre pas vos données."); });
    const nouvelle = await reemballer(cle!, { kit: saisi }, hasPassword ? String(f.get("secret")) : await nouvellePhrase(f));
    await enregistrerCle(nouvelle);
    setCle(nouvelle);
    await ouvert(d);
  }

  async function repartirDeZero() {
    if (!confirm("Supprimer définitivement votre dossier et vos comparaisons, illisibles sans votre ancien secret ni votre kit ?")) return;
    const rep = await fetch("/api/vault-key", { method: "DELETE" }).catch(() => null);
    if (!rep?.ok) return setErreur("Suppression impossible. Réessayez.");
    await oublier();
    setCle(null);
    setErreur("");
    setVue("creer");
    router.refresh();
  }

  if (vue === "chargement") return null;
  if (kit && dek) return <KitSecours kit={kit} continuer={() => { setKit(""); setVue("ouvert"); }} />;
  if (vue === "ouvert" && dek) {
    return (
      <ContexteCoffre.Provider value={{ dek, userId, perdue: () => { oublier(); setDek(null); setVue(cle ? "ouvrir" : "creer"); } }}>
        {children}
      </ContexteCoffre.Provider>
    );
  }

  const messageErreur = erreur && <p role="alert" className="text-sm text-danger">{erreur}</p>;
  const champSecret = (label: string) => (
    <div className="space-y-1.5">
      <label htmlFor="secret" className="text-sm font-medium">{label}</label>
      <input id="secret" name="secret" type="password" autoComplete="current-password" required autoFocus className="input" />
    </div>
  );
  const champsNouvellePhrase = (
    <>
      <NewPasswordField id="nouveau" name="nouveau" label="Phrase de chiffrement" />
      <div className="space-y-1.5">
        <label htmlFor="confirmation" className="text-sm font-medium">Confirmer la phrase</label>
        <input id="confirmation" name="confirmation" type="password" autoComplete="new-password" required className="input" />
      </div>
    </>
  );
  const lien = "cursor-pointer text-sm font-medium underline-offset-4 hover:underline";

  return (
    <section className="max-w-md space-y-5" aria-labelledby="coffre-titre">
      {vue === "creer" && (
        <form onSubmit={(e) => agir(e, creer)} className="space-y-3">
          <h2 id="coffre-titre" className="titre text-[22px]">Protégez vos données</h2>
          <p className="text-[15px] text-muted">
            {hasPassword
              ? "Vos données seront chiffrées dans votre navigateur avec votre mot de passe de connexion : personne d'autre ne peut les lire, pas même nous."
              : "Choisissez une phrase de chiffrement : vos données seront chiffrées dans votre navigateur avec elle, et personne d'autre ne peut les lire, pas même nous. Elle vous sera demandée à chaque connexion."}
          </p>
          {hasPassword ? champSecret("Mot de passe de connexion") : champsNouvellePhrase}
          {messageErreur}
          <button className="btn btn-primary" disabled={pending}>{pending ? "Chiffrement…" : "Continuer"}</button>
        </form>
      )}

      {vue === "ouvrir" && (
        <form onSubmit={(e) => agir(e, deverrouiller)} className="space-y-3">
          <h2 id="coffre-titre" className="titre text-[22px]">Déverrouiller vos données</h2>
          <p className="text-[15px] text-muted">Elles sont chiffrées dans votre navigateur : saisissez votre {secret} pour les ouvrir.{hasPassword && " S'il a été réinitialisé après un oubli, il faut votre kit de secours."}</p>
          {champSecret(hasPassword ? "Mot de passe" : "Phrase de chiffrement")}
          {messageErreur}
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn btn-primary" disabled={pending}>{pending ? "Ouverture…" : "Déverrouiller"}</button>
            <button type="button" className={lien} onClick={() => { setErreur(""); setVue("secours"); }}>Utiliser mon kit de secours</button>
          </div>
        </form>
      )}

      {vue === "secours" && (
        <form onSubmit={(e) => agir(e, secourir)} className="space-y-3">
          <h2 id="coffre-titre" className="titre text-[22px]">Kit de secours</h2>
          <p className="text-[15px] text-muted">
            {hasPassword
              ? "Saisissez votre kit de secours et votre mot de passe actuel : vos données seront de nouveau protégées par ce mot de passe."
              : "Saisissez votre kit de secours et choisissez une nouvelle phrase de chiffrement."}
          </p>
          <div className="space-y-1.5">
            <label htmlFor="kit" className="text-sm font-medium">Kit de secours</label>
            <input id="kit" name="kit" required autoComplete="off" spellCheck={false} className="input font-mono" placeholder="ABCD-EFGH-…" />
          </div>
          {hasPassword ? champSecret("Mot de passe actuel") : champsNouvellePhrase}
          {messageErreur}
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn btn-primary" disabled={pending}>{pending ? "Ouverture…" : "Ouvrir mes données"}</button>
            <button type="button" className={lien} onClick={() => { setErreur(""); setVue("ouvrir"); }}>Retour</button>
          </div>
          <p className="border-t border-rule pt-4 text-sm text-muted">
            Ni {secret} ni kit ?{" "}
            <button type="button" className={`${lien} text-danger`} onClick={repartirDeZero}>Repartir de zéro</button>
            {" "}: votre dossier et vos comparaisons seront supprimés.
          </p>
        </form>
      )}
    </section>
  );
}
