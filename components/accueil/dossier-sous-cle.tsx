"use client";
import { useRef, useState } from "react";
import { Picto } from "@/components/pictos";
import { useScene } from "@/components/accueil/regie";
import { eur } from "@/lib/fiscal/formulaire";

// `chiffre` : la ligne chiffrée avant toute modification, vrai résultat d'un AES-256-GCM
const RANGS = [
  { cle: "enfants", libelle: "Enfants à charge", depart: 2, pas: 1, max: 9, chiffre: "uh/o79IDyNxeSGhZJd5NgdBo9VxC8qHGP/tYbwtNigWm4n87KeZrFFcJm8z+xM7c5XTawRRa0pL/u0o51LjPnVzjVueW+u8u4oa6Iad4GB6kqI9eoMJ/6397Xh/xJZwfI55TVznJvQNYprU0hGyhEaDosE+fAmhziXVnQICY0WvmnWJ+os646KtQzPXOLvCsde7beQ6RAccwW8h9r3gy692Wd4c272s=" },
  { cle: "salaires", libelle: "Salaires", depart: 42000, pas: 1000, max: 150000, chiffre: "D9T5QN/+pV5wJb3L+0+ezApo4uqnosmuN24Q8qcLZuCGxpkrpVYiJImmJjRenEU2lvOilGEB1l0l41M208uJSmRBST5NW1FMonha5g2eE6UosXPYYaI/fw2KOctVYW2GHTBaegkgG2xPdIxCkGW/vA99TvNgoTTKE1YsGY4rbNMsgtqDPDKzrX6IHpCstS1JCyeMHm33cgcoPkUTgwYWF8JsEukALQ==" },
  { cle: "garde", libelle: "Frais de garde", depart: 2300, pas: 100, max: 7000, chiffre: "ppYL6tC3sBfDMx2WFaWK+3bzlhm5ziw6Logu0U0FL5GMyue+s/p5GxkP16r8LFQOnIv5/hsdOBxwRB2m9bjx1Q0AFfbgWLqyPAvEsQ9972/k6t7IwSZTvt42NepakfVCLjj9Ix3015Vw1iHdO7H08PbhuFEWyVEsR3MeKuqa2kN6RiRGHyA6GTI1ltGcFZHT6wvWblza3I3r3LeuNex9mHPh6CNRJg==" },
  { cle: "dons", libelle: "Dons", depart: 150, pas: 50, max: 5000, chiffre: "n51SCrYPLp0o0caNQtKC0N39xH6w+fm5LD7/CZ6Ul52iB7ZxMgnza35xK+3i16VETXFsNNS/I+D/DCt7DWrwCZRYrAHJdfHVxnnFQchrdkXBFJ98CLrALY0SVn3P/MkcJ9XBnZhrN7rUJcHknzubMsJTz74zKKBN0XcLTj1wXc+n026B8Q+Mg741oMpL4+KeLHt6VK5kHIAJmUJkdxr/5Zk96N8mAA==" },
];
const DEPART = RANGS.map((r) => r.depart);
const REPOS = 62; // part lisible au repos, en %

// Comme dans l'application : AES-256-GCM dans le navigateur, avec un tirage neuf à chaque enregistrement
let cle: Promise<CryptoKey> | undefined;
async function chiffrer(texte: string) {
  cle ??= crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const bloc = await crypto.subtle.encrypt({ name: "AES-GCM", iv: crypto.getRandomValues(new Uint8Array(12)) }, await cle, new TextEncoder().encode(texte.padEnd(150)));
  return btoa(String.fromCharCode(...new Uint8Array(bloc)));
}

// Un seul dossier, deux côtés : lisible dans le navigateur, chiffré sur le serveur. Le cadenas glisse de l'un à l'autre.
// Chaque valeur modifiée s'enregistre aussitôt, et sa ligne chiffrée change avec elle.
export function DossierSousCle() {
  const zone = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(REPOS);
  const [valeurs, setValeurs] = useState(DEPART);
  const [chiffres, setChiffres] = useState(RANGS.map((r) => r.chiffre));
  const [sauve, setSauve] = useState({ cle: "", fois: 0 });

  const enregistrer = (i: number, v: number) => {
    const { cle, libelle } = RANGS[i];
    setValeurs((l) => l.map((x, j) => (j === i ? v : x)));
    setSauve((s) => ({ cle, fois: s.fois + 1 }));
    chiffrer(`${libelle} : ${v}`).then((c) => setChiffres((l) => l.map((x, j) => (j === i ? c : x))));
  };
  const changer = (i: number, sens: 1 | -1) => {
    const v = Math.min(RANGS[i].max, Math.max(0, valeurs[i] + sens * RANGS[i].pas));
    if (v !== valeurs[i]) enregistrer(i, v);
  };

  const demo = useScene(zone, async (a) => {
    setValeurs(DEPART);
    const bloc = zone.current!;
    // Juste sous le cadenas, qu'elle pousse
    const cadenas = (v: number): [number, number] => {
      const r = bloc.getBoundingClientRect();
      return [r.left + (v / 100) * r.width, r.top + r.height / 2 + 42];
    };
    let ici = part;
    const tirer = async (vers: number, ms: number) => {
      const de = ici;
      await a.glisse(ms, (p) => { const v = de + (vers - de) * p; setPart(v); return cadenas(v); });
      ici = vers;
    };
    if (ici < REPOS) { await a.va(() => cadenas(ici)); await tirer(REPOS, 900); }
    for (const i of [0, 1, 3]) {
      await a.va(`[data-rang="${RANGS[i].cle}"] button:last-of-type`);
      a.appuie();
      enregistrer(i, DEPART[i] + RANGS[i].pas);
      await a.attends(1300);
    }
    await a.va(() => cadenas(ici));
    a.appuie();
    await tirer(0, 1700);
    await a.attends(1600);
    await tirer(100, 2200);
    a.saute();
    await a.attends(1500);
    await tirer(REPOS, 1000);
    a.flane('[data-rang="salaires"]');
    await a.attends(4000);
  });

  return (
    <div className="sous-cle entre" ref={zone} style={{ "--part": part / 100 } as React.CSSProperties}>
      <div className="cote-serveur" aria-hidden>
        <p className="titre">Notre serveur</p>
        {RANGS.map((r, i) => <p key={r.cle}><span key={chiffres[i]}>{chiffres[i]}</span></p>)}
      </div>
      {/* Au clavier, une commande cachée derrière le cadenas le repousse */}
      <div className="cote-navigateur" onFocus={(e) => { if (part < REPOS && e.target.matches(":focus-visible")) setPart(REPOS); }}>
        <p className="titre">Votre navigateur</p>
        {RANGS.map((r, i) => (
          <div key={r.cle} data-rang={r.cle} role="group" aria-label={r.libelle}>
            {/* Nouvelle clé à chaque enregistrement : les animations repartent */}
            {sauve.cle === r.cle && <i key={sauve.fois} className="verdit" />}
            <span key={`l${sauve.cle === r.cle ? sauve.fois : 0}`} className={`libelle${sauve.cle === r.cle ? " cede" : ""}`}>{r.libelle}</span>
            <span className="reglage">
              <button type="button" aria-label="Diminuer" onClick={() => changer(i, -1)}><svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6" /></svg></button>
              <output className="chiffre">{r.cle === "enfants" ? valeurs[i] : eur(valeurs[i])}</output>
              <button type="button" aria-label="Augmenter" onClick={() => changer(i, 1)}><svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6M6 3v6" /></svg></button>
            </span>
            <span className="place-sauve" aria-live={demo ? "off" : "polite"}>
              {sauve.cle === r.cle && <span key={sauve.fois} className="sauve"><svg viewBox="0 0 16 16" aria-hidden><path d="m3.5 8.5 3 3 6-7" /></svg>Enregistré</span>}
            </span>
          </div>
        ))}
      </div>
      <span className="cadenas" aria-hidden><Picto nom="securite" className="size-6" /></span>
      <input type="range" min={0} max={100} value={Math.round(part)} onChange={(e) => setPart(Number(e.target.value))}
        aria-label="Déchiffrer le dossier" aria-valuetext={`${Math.round(part)} % lisible`} />
    </div>
  );
}
