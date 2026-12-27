"use client";
import { useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

import { useScene } from "./mascot-director";

// `chiffre` : la ligne chiffrée avant toute modification, vrai résultat d'un AES-256-GCM
const ORDINALS = [
  {
    vaultKey: "enfants",
    label: "Enfants à charge",
    startAmount: 2,
    pas: 1,
    max: 9,
    digit:
      "uh/o79IDyNxeSGhZJd5NgdBo9VxC8qHGP/tYbwtNigWm4n87KeZrFFcJm8z+xM7c5XTawRRa0pL/u0o51LjPnVzjVueW+u8u4oa6Iad4GB6kqI9eoMJ/6397Xh/xJZwfI55TVznJvQNYprU0hGyhEaDosE+fAmhziXVnQICY0WvmnWJ+os646KtQzPXOLvCsde7beQ6RAccwW8h9r3gy692Wd4c272s=",
  },
  {
    vaultKey: "salaires",
    label: "Salaires",
    startAmount: 42000,
    pas: 1000,
    max: 150000,
    digit:
      "D9T5QN/+pV5wJb3L+0+ezApo4uqnosmuN24Q8qcLZuCGxpkrpVYiJImmJjRenEU2lvOilGEB1l0l41M208uJSmRBST5NW1FMonha5g2eE6UosXPYYaI/fw2KOctVYW2GHTBaegkgG2xPdIxCkGW/vA99TvNgoTTKE1YsGY4rbNMsgtqDPDKzrX6IHpCstS1JCyeMHm33cgcoPkUTgwYWF8JsEukALQ==",
  },
  {
    vaultKey: "garde",
    label: "Frais de garde",
    startAmount: 2300,
    pas: 100,
    max: 7000,
    digit:
      "ppYL6tC3sBfDMx2WFaWK+3bzlhm5ziw6Logu0U0FL5GMyue+s/p5GxkP16r8LFQOnIv5/hsdOBxwRB2m9bjx1Q0AFfbgWLqyPAvEsQ9972/k6t7IwSZTvt42NepakfVCLjj9Ix3015Vw1iHdO7H08PbhuFEWyVEsR3MeKuqa2kN6RiRGHyA6GTI1ltGcFZHT6wvWblza3I3r3LeuNex9mHPh6CNRJg==",
  },
  {
    vaultKey: "dons",
    label: "Dons",
    startAmount: 150,
    pas: 50,
    max: 5000,
    digit:
      "n51SCrYPLp0o0caNQtKC0N39xH6w+fm5LD7/CZ6Ul52iB7ZxMgnza35xK+3i16VETXFsNNS/I+D/DCt7DWrwCZRYrAHJdfHVxnnFQchrdkXBFJ98CLrALY0SVn3P/MkcJ9XBnZhrN7rUJcHknzubMsJTz74zKKBN0XcLTj1wXc+n026B8Q+Mg741oMpL4+KeLHt6VK5kHIAJmUJkdxr/5Zk96N8mAA==",
  },
];
const DEPART = ORDINALS.map((r) => r.startAmount);
const REST_DELAY_MS = 62; // part lisible au repos, en %

// Comme dans l'application : AES-256-GCM dans le navigateur, avec un tirage neuf à chaque enregistrement
let vaultKey: Promise<CryptoKey> | undefined;
async function encrypt(text: string) {
  vaultKey ??= crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const block = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: crypto.getRandomValues(new Uint8Array(12)) },
    await vaultKey,
    new TextEncoder().encode(text.padEnd(150)),
  );
  return btoa(String.fromCharCode(...new Uint8Array(block)));
}

// Un seul dossier, deux côtés : lisible dans le navigateur, chiffré sur le serveur. Le cadenas glisse de l'un à l'autre.
// Chaque valeur modifiée s'enregistre aussitôt, et sa ligne chiffrée change avec elle.
export function EncryptionDemo() {
  const zone = useRef<HTMLDivElement>(null);
  const [share, setPart] = useState(REST_DELAY_MS);
  const [values, setValeurs] = useState(DEPART);
  const [figures, setChiffres] = useState(ORDINALS.map((r) => r.digit));
  const [sauve, setSauve] = useState({ vaultKey: "", fois: 0 });

  const save = (i: number, v: number) => {
    const { vaultKey, label } = ORDINALS[i];
    setValeurs((l) => l.map((x, j) => (j === i ? v : x)));
    setSauve((s) => ({ vaultKey, fois: s.fois + 1 }));
    encrypt(`${label} : ${v}`).then((c) => setChiffres((l) => l.map((x, j) => (j === i ? c : x))));
  };
  const onChange = (i: number, sens: 1 | -1) => {
    const v = Math.min(ORDINALS[i].max, Math.max(0, values[i] + sens * ORDINALS[i].pas));
    if (v !== values[i]) save(i, v);
  };

  const demo = useScene(zone, async (a) => {
    setValeurs(DEPART);
    const block = zone.current!;
    // Juste sous le cadenas, qu'elle pousse
    const padlock = (v: number): [number, number] => {
      const r = block.getBoundingClientRect();
      return [r.left + (v / 100) * r.width, r.top + r.height / 2 + 42];
    };
    let stepId = share;
    const drag = async (vers: number, ms: number) => {
      const de = stepId;
      await a.follow(ms, (p) => {
        const v = de + (vers - de) * p;
        setPart(v);
        return padlock(v);
      });
      stepId = vers;
    };
    if (stepId < REST_DELAY_MS) {
      await a.goTo(() => padlock(stepId));
      await drag(REST_DELAY_MS, 900);
    }
    for (const i of [0, 1, 3]) {
      await a.goTo(`[data-rang="${ORDINALS[i].vaultKey}"] button:last-of-type`);
      a.press();
      save(i, DEPART[i] + ORDINALS[i].pas);
      await a.wait(1300);
    }
    await a.goTo(() => padlock(stepId));
    a.press();
    await drag(0, 1700);
    await a.wait(1600);
    await drag(100, 2200);
    a.hop();
    await a.wait(1500);
    await drag(REST_DELAY_MS, 1000);
    a.stroll('[data-rang="salaires"]');
    await a.wait(4000);
  });

  return (
    <div
      className="sous-cle entre"
      ref={zone}
      style={{ "--part": share / 100 } as React.CSSProperties}
    >
      <div className="cote-serveur" aria-hidden>
        <p className="heading">Notre serveur</p>
        {ORDINALS.map((r, i) => (
          <p key={r.vaultKey}>
            <span key={figures[i]}>{figures[i]}</span>
          </p>
        ))}
      </div>
      {/* Au clavier, une commande cachée derrière le cadenas le repousse */}
      <div
        className="cote-navigateur"
        onFocus={(e) => {
          if (share < REST_DELAY_MS && e.target.matches(":focus-visible")) setPart(REST_DELAY_MS);
        }}
      >
        <p className="heading">Votre navigateur</p>
        {ORDINALS.map((r, i) => (
          <div key={r.vaultKey} data-rang={r.vaultKey} role="group" aria-label={r.label}>
            {/* Nouvelle clé à chaque enregistrement : les animations repartent */}
            {sauve.vaultKey === r.vaultKey && <i key={sauve.fois} className="verdit" />}
            <span
              key={`l${sauve.vaultKey === r.vaultKey ? sauve.fois : 0}`}
              className={cn("libelle", sauve.vaultKey === r.vaultKey && "cede")}
            >
              {r.label}
            </span>
            <span className="reglage">
              <button type="button" aria-label="Diminuer" onClick={() => onChange(i, -1)}>
                <svg viewBox="0 0 12 12" aria-hidden>
                  <path d="M3 6h6" />
                </svg>
              </button>
              <output className="numeral">
                {r.vaultKey === "enfants" ? values[i] : formatEuros(values[i])}
              </output>
              <button type="button" aria-label="Augmenter" onClick={() => onChange(i, 1)}>
                <svg viewBox="0 0 12 12" aria-hidden>
                  <path d="M3 6h6M6 3v6" />
                </svg>
              </button>
            </span>
            <span className="place-sauve" aria-live={demo ? "off" : "polite"}>
              {sauve.vaultKey === r.vaultKey && (
                <span key={sauve.fois} className="sauve">
                  <svg viewBox="0 0 16 16" aria-hidden>
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                  Enregistré
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
      <span className="cadenas" aria-hidden>
        <Icon name="security" className="size-6" />
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(share)}
        onChange={(e) => setPart(Number(e.target.value))}
        aria-label="Déchiffrer le dossier"
        aria-valuetext={`${Math.round(share)} % lisible`}
      />
    </div>
  );
}
