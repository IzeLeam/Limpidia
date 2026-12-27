"use client";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

import { NewPasswordField } from "@/features/auth/components/password-field";
import { storeKey, forgetKeys, loadKey } from "@/features/vault/browser-key-store";
import {
  createVaultKey,
  isRecoveryKit,
  unlockKey,
  unlockWithKit,
  rewrapKey,
  type VaultKey,
} from "@/features/vault/crypto";

import { RecoveryKit } from "./recovery-kit";

type Context = { dek: CryptoKey; userId: string; onKeyLost: () => void };
const VaultContext = createContext<Context | null>(null);

export function useVault() {
  const c = useContext(VaultContext);
  if (!c) throw new Error("useCoffre hors de <Coffre>");
  return c;
}

// Déchiffre dans le navigateur ce que la page serveur a passé (`source`) ; undefined tant que ce n'est pas fait.
// Un échec veut dire que la clé gardée n'est plus la bonne (repartie de zéro ailleurs) : la garde redemande le secret.
// shortcut: un bloc abîmé déclenche aussi la demande du secret, sans autre message ; à distinguer si ça arrive.
export function useDecrypted<T>(
  source: unknown,
  decrypt: (dek: CryptoKey, userId: string) => Promise<T>,
) {
  const { dek, userId, onKeyLost } = useVault();
  const [value, setValeur] = useState<{ source: unknown; v: T }>();
  useEffect(() => {
    let active = true;
    decrypt(dek, userId).then(
      (v) => active && setValeur({ source, v }),
      () => active && onKeyLost(),
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `dechiffrer` est recréée à chaque rendu ; `source` dit quand recommencer
  }, [dek, userId, source]);
  return value && value.source === source ? value.v : undefined;
}

async function saveVaultKey(vaultKey: VaultKey) {
  const rep = await fetch("/api/vault-key", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(vaultKey),
  });
  if (!rep.ok)
    throw new Error(
      (await rep.json().catch(() => null))?.error ??
        "Enregistrement de la clé impossible. Réessayez.",
    );
}

// Juste après une connexion par mot de passe : ouvre la clé avec ce mot de passe, ou la crée au premier passage.
// Rend le kit de secours à montrer s'il vient d'être créé. Un échec est laissé à la garde des pages membres.
export async function unlockAfterSignIn(password: string): Promise<string | null> {
  const rep = await fetch("/api/vault-key");
  if (!rep.ok) return null;
  const { userId, vaultKey } = (await rep.json()) as { userId: string; vaultKey: VaultKey | null };
  if (vaultKey) {
    await storeKey(userId, await unlockKey(vaultKey, password));
    return null;
  }
  const created = await createVaultKey(password);
  await saveVaultKey(created.vaultKey);
  await storeKey(userId, created.dek);
  return created.kit;
}

type View = "chargement" | "creer" | "ouvrir" | "secours" | "ouvert";

// Entoure le contenu des pages membres : il ne s'affiche qu'une fois la clé de données ouverte dans ce navigateur.
// hasPassword : la clé s'ouvre par le mot de passe de connexion ; sinon (compte Google), par une phrase de chiffrement.
export function VaultGate({
  userId,
  vaultKey: serverKey,
  hasPassword,
  children,
}: {
  userId: string;
  vaultKey: VaultKey | null;
  hasPassword: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [vaultKey, setCle] = useState(serverKey);
  const [view, setVue] = useState<View>("chargement");
  const [dek, setDek] = useState<CryptoKey | null>(null);
  const [kit, setKit] = useState("");
  const [error, setErreur] = useState("");
  const [pending, setPending] = useState(false);
  const secret = hasPassword ? "mot de passe" : "phrase de chiffrement";

  useEffect(() => {
    loadKey(userId)
      .catch(() => undefined)
      .then((d) => {
        if (d) {
          setDek(d);
          setVue("ouvert");
        } else setVue(serverKey ? "ouvrir" : "creer");
      });
  }, [userId, serverKey]);

  async function isOpen(d: CryptoKey) {
    await storeKey(userId, d).catch(() => undefined); // sans IndexedDB (navigation privée) : redemandé à chaque page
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
      setErreur(
        err instanceof Error && err.name !== "OperationError"
          ? err.message
          : "Opération impossible. Réessayez.",
      );
    }
    setPending(false);
  }

  // Phrase de chiffrement choisie (compte Google) : mêmes règles qu'un mot de passe, vérifiées ici puisque le serveur ne la voit jamais
  async function readNewPassphrase(f: FormData) {
    const passphrase = String(f.get("nouveau"));
    if (passphrase !== String(f.get("confirmation")))
      throw new Error("Les deux phrases ne correspondent pas.");
    const check = (await import("@/features/auth/password")).checkPassword(passphrase);
    if (!check.ok) throw new Error(check.message);
    return passphrase;
  }

  // shortcut: le mot de passe saisi ici n'est pas comparé à celui de connexion ; s'il diffère, il sera redemandé à chaque connexion.
  async function createVault(f: FormData) {
    const value = hasPassword ? String(f.get("secret")) : await readNewPassphrase(f);
    const created = await createVaultKey(value);
    await saveVaultKey(created.vaultKey);
    await storeKey(userId, created.dek).catch(() => undefined);
    setCle(created.vaultKey);
    setDek(created.dek);
    setKit(created.kit);
  }

  async function unlock(f: FormData) {
    const d = await unlockKey(vaultKey!, String(f.get("secret"))).catch(() => {
      throw new Error(
        hasPassword
          ? "Ce mot de passe n'ouvre pas vos données. Si vous l'avez réinitialisé, utilisez votre kit de secours."
          : "Phrase de chiffrement incorrecte.",
      );
    });
    await isOpen(d);
  }

  // Après un mot de passe oublié : le kit ouvre la clé, qu'on réemballe avec le mot de passe actuel (ou une nouvelle phrase)
  async function recover(f: FormData) {
    const typed = String(f.get("kit"));
    if (!isRecoveryKit(typed))
      throw new Error("Un kit de secours compte 32 caractères (lettres et chiffres 2 à 7).");
    const d = await unlockWithKit(vaultKey!, typed).catch(() => {
      throw new Error("Ce kit de secours n'ouvre pas vos données.");
    });
    const rewrappedKey = await rewrapKey(
      vaultKey!,
      { kit: typed },
      hasPassword ? String(f.get("secret")) : await readNewPassphrase(f),
    );
    await saveVaultKey(rewrappedKey);
    setCle(rewrappedKey);
    await isOpen(d);
  }

  async function startOver() {
    if (
      !confirm(
        "Supprimer définitivement votre dossier et vos comparaisons, illisibles sans votre ancien secret ni votre kit ?",
      )
    )
      return;
    const rep = await fetch("/api/vault-key", { method: "DELETE" }).catch(() => null);
    if (!rep?.ok) return setErreur("Suppression impossible. Réessayez.");
    await forgetKeys();
    setCle(null);
    setErreur("");
    setVue("creer");
    router.refresh();
  }

  if (view === "chargement") return null;
  if (kit && dek)
    return (
      <RecoveryKit
        kit={kit}
        onContinue={() => {
          setKit("");
          setVue("ouvert");
        }}
      />
    );
  if (view === "ouvert" && dek) {
    return (
      <VaultContext.Provider
        value={{
          dek,
          userId,
          onKeyLost: () => {
            forgetKeys();
            setDek(null);
            setVue(vaultKey ? "ouvrir" : "creer");
          },
        }}
      >
        {children}
      </VaultContext.Provider>
    );
  }

  const errorMessage = error && (
    <p role="alert" className="text-sm text-danger">
      {error}
    </p>
  );
  const secretField = (label: string) => (
    <div className="space-y-1.5">
      <label htmlFor="secret" className="text-sm font-medium">
        {label}
      </label>
      <input
        id="secret"
        name="secret"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        className="input"
      />
    </div>
  );
  const newPassphraseFields = (
    <>
      <NewPasswordField id="nouveau" name="nouveau" label="Phrase de chiffrement" />
      <div className="space-y-1.5">
        <label htmlFor="confirmation" className="text-sm font-medium">
          Confirmer la phrase
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
          className="input"
        />
      </div>
    </>
  );
  const link = "cursor-pointer text-sm font-medium underline-offset-4 hover:underline";

  return (
    <section className="max-w-md space-y-5" aria-labelledby="coffre-titre">
      {view === "creer" && (
        <form onSubmit={(e) => agir(e, createVault)} className="space-y-3">
          <h2 id="coffre-titre" className="heading text-[22px]">
            Protégez vos données
          </h2>
          <p className="text-[15px] text-muted">
            {hasPassword
              ? "Vos données seront chiffrées dans votre navigateur avec votre mot de passe de connexion : personne d'autre ne peut les lire, pas même nous."
              : "Choisissez une phrase de chiffrement : vos données seront chiffrées dans votre navigateur avec elle, et personne d'autre ne peut les lire, pas même nous. Elle vous sera demandée à chaque connexion."}
          </p>
          {hasPassword ? secretField("Mot de passe de connexion") : newPassphraseFields}
          {errorMessage}
          <button className="btn btn-primary" disabled={pending}>
            {pending ? "Chiffrement…" : "Continuer"}
          </button>
        </form>
      )}

      {view === "ouvrir" && (
        <form onSubmit={(e) => agir(e, unlock)} className="space-y-3">
          <h2 id="coffre-titre" className="heading text-[22px]">
            Déverrouiller vos données
          </h2>
          <p className="text-[15px] text-muted">
            Elles sont chiffrées dans votre navigateur : saisissez votre {secret} pour les ouvrir.
            {hasPassword &&
              " S'il a été réinitialisé après un oubli, il faut votre kit de secours."}
          </p>
          {secretField(hasPassword ? "Mot de passe" : "Phrase de chiffrement")}
          {errorMessage}
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn btn-primary" disabled={pending}>
              {pending ? "Ouverture…" : "Déverrouiller"}
            </button>
            <button
              type="button"
              className={link}
              onClick={() => {
                setErreur("");
                setVue("secours");
              }}
            >
              Utiliser mon kit de secours
            </button>
          </div>
        </form>
      )}

      {view === "secours" && (
        <form onSubmit={(e) => agir(e, recover)} className="space-y-3">
          <h2 id="coffre-titre" className="heading text-[22px]">
            Kit de secours
          </h2>
          <p className="text-[15px] text-muted">
            {hasPassword
              ? "Saisissez votre kit de secours et votre mot de passe actuel : vos données seront de nouveau protégées par ce mot de passe."
              : "Saisissez votre kit de secours et choisissez une nouvelle phrase de chiffrement."}
          </p>
          <div className="space-y-1.5">
            <label htmlFor="kit" className="text-sm font-medium">
              Kit de secours
            </label>
            <input
              id="kit"
              name="kit"
              required
              autoComplete="off"
              spellCheck={false}
              className="input font-mono"
              placeholder="ABCD-EFGH-…"
            />
          </div>
          {hasPassword ? secretField("Mot de passe actuel") : newPassphraseFields}
          {errorMessage}
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn btn-primary" disabled={pending}>
              {pending ? "Ouverture…" : "Ouvrir mes données"}
            </button>
            <button
              type="button"
              className={link}
              onClick={() => {
                setErreur("");
                setVue("ouvrir");
              }}
            >
              Retour
            </button>
          </div>
          <p className="border-t border-rule pt-4 text-sm text-muted">
            Ni {secret} ni kit ?{" "}
            <button type="button" className={`${link} text-danger`} onClick={startOver}>
              Repartir de zéro
            </button>{" "}
            : votre dossier et vos comparaisons seront supprimés.
          </p>
        </form>
      )}
    </section>
  );
}
