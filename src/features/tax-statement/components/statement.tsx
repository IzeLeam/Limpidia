import type { ReactNode } from "react";
import { Reperes } from "./estimate-notes";
import { eur, lire, type Resultat, type Saisie } from "@/features/tax-form/model";

const fmtPct = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtNum = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
export const pct = (x: number) => `${fmtPct.format(x)} %`;
export const nombre = (x: number) => fmtNum.format(x);

const REDUCTIONS: Record<string, string> = {
  dons75: "Dons aux organismes d'aide aux personnes (75 %)", chambord: "Dons pour le château de Chambord (75 %)",
  locAvantages: "Loc'Avantages", prestationCompensatoire: "Prestation compensatoire",
  hebergement: "Hébergement en établissement pour personnes dépendantes", renteSurvie: "Contrats de rente-survie et d'épargne handicap",
  scolarite: "Enfants scolarisés", dons66: "Dons aux œuvres (66 %)",
  revenusEtrangers: "Crédit égal à l'impôt français sur revenus étrangers", autres: "Autres réductions",
};
const NOMS = ["déclarant 1", "déclarant 2", "1re personne à charge", "2e personne à charge"];

type Ligne = [ReactNode, string, ("detail" | "sous-total" | "total")?] | false;

function Tableau({ lignes }: { lignes: Ligne[] }) {
  return (
    <table>
      <tbody>
        {lignes.filter((l): l is Exclude<Ligne, false> => l !== false).map(([libelle, montant, classe], i) => (
          <tr key={i} className={classe}>
            <td className={classe === "detail" ? "sous" : undefined}>{libelle}</td>
            <td className="m">{montant}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const moins = (x: number) => `− ${eur(x)}`;
const plus = (x: number) => `+ ${eur(x)}`;

// Le détail d'un calcul, ligne par ligne
export function Detail({ r, s }: { r: Resultat; s: Saisie }) {
  const prelevements = r.solde !== r.impotNet;
  const pensionsBrut = r.membres.reduce((t, m) => t + m.pensionsBrut, 0);
  const autresRevenus = lire(s.autresRevenus);

  const revenus: Ligne[] = [
    ...r.membres.flatMap((m, i): Ligne[] => (i === 0 || m.salairesBrut > 0 || m.deduction > 0 ? [
      [`Salaires, ${NOMS[i]}`, eur(m.salairesBrut)],
      m.deduction > 0 && [m.fraisReels ? "Frais réels" : "Abattement de 10 %", moins(m.deduction), "detail"],
    ] : [])),
    pensionsBrut > 0 && ["Pensions, retraites", eur(pensionsBrut)],
    r.abattementPensions > 0 && ["Abattement de 10 % sur les pensions", moins(r.abattementPensions), "detail"],
    r.rentes > 0 && ["Rentes viagères, fraction imposable", eur(r.rentes)],
    autresRevenus > 0 && ["Autres revenus", eur(autresRevenus)],
    r.rcmBrutBareme > 0 && [s["2OP"] ? "Capitaux mobiliers au barème" : "Produits d'assurance-vie au barème", eur(r.rcmBrutBareme)],
    r.abattementAVBareme > 0 && ["Abattement assurance-vie", moins(r.abattementAVBareme), "detail"],
    r.abattementDividendes > 0 && ["Abattement de 40 % sur dividendes", moins(r.abattementDividendes), "detail"],
    r.fraisRcm > 0 && ["Frais déductibles", moins(r.fraisRcm), "detail"],
    r.deficitRcmImpute > 0 && ["Déficits antérieurs", moins(r.deficitRcmImpute), "detail"],
    r.plusValuesBareme > 0 && ["Plus-values de cession au barème", eur(r.plusValuesBareme)],
    r.foncierNet > 0 && ["Revenus fonciers nets", eur(r.foncierNet)],
    r.deficitImputable > 0 && ["Déficit foncier imputé", moins(r.deficitImputable)],
    r.csgDeductible > 0 && ["CSG déductible", moins(r.csgDeductible)],
    r.pensionsAlimentaires > 0 && ["Pensions alimentaires versées", moins(r.pensionsAlimentaires)],
    r.deductionsDiverses > 0 && ["Déductions diverses", moins(r.deductionsDiverses)],
    r.epargneRetraite > 0 && ["Épargne retraite", moins(r.epargneRetraite)],
    r.abattementPersonnesAgees > 0 && ["Abattement personnes âgées ou invalides", moins(r.abattementPersonnesAgees)],
    r.abattementEnfantsMaries > 0 && ["Abattement pour enfants mariés rattachés", moins(r.abattementEnfantsMaries)],
    ["Revenu net imposable", eur(r.rni), "sous-total"],
    lire(s["0XX"]) > 0 && ["Revenus exceptionnels imposés au quotient", eur(lire(s["0XX"]))],
    r.exoneresTauxEffectif > 0 && ["Revenus exonérés retenus pour le taux effectif", eur(r.exoneresTauxEffectif)],
    ["Revenu fiscal de référence", eur(r.rfr)],
  ];

  const autresCredits = r.credits - r.creditSyndicats - r.creditEmploi - r.creditGarde - r.creditPprt - r.creditAssuranceVie;
  const calcul: Ligne[] = [
    [`Quotient familial (${nombre(r.parts)} part${r.parts > 1 ? "s" : ""})`, eur(r.qf)],
    ["Impôt résultant du barème", eur(r.impotBareme)],
    r.effetPlafonnement > 0 && [`Plafonnement du quotient familial (plafond ${eur(r.plafond)})`, plus(r.effetPlafonnement)],
    r.impotQuotient > 0 && ["Impôt sur les revenus exceptionnels (quotient 4)", plus(r.impotQuotient)],
    r.effetTauxEffectif > 0 && ["Application du taux effectif", moins(r.effetTauxEffectif)],
    ["Impôt brut", eur(r.impotBrut), "sous-total"],
    r.reductionOutreMer > 0 && [`Réduction outre-mer (${s.residence === "G" ? "40" : "30"} %)`, moins(r.reductionOutreMer)],
    r.decote > 0 && ["Décote", moins(r.decote)],
    r.reductions > 0 && ["Réductions d'impôt", moins(r.reductions)],
    ...Object.entries(r.detailReductions).map(([k, x]): Ligne => x > 0 && [REDUCTIONS[k], eur(x), "detail"]),
    r.plafonnementNiches > 0 && ["Plafonnement global des avantages fiscaux (10 000 €)", plus(r.plafonnementNiches)],
    r.pfu > 0 && [`Prélèvement forfaitaire unique sur ${eur(r.basePfu)} de capitaux mobiliers et plus-values`, plus(r.pfu)],
    r.prelevementPensionsCapital > 0 && ["Prélèvement de 7,5 % sur pensions en capital", plus(r.prelevementPensionsCapital)],
    r.cehr > 0 && ["Contribution exceptionnelle sur les hauts revenus", plus(r.cehr)],
    r.cdhr > 0 && ["Contribution différentielle sur les hauts revenus", plus(r.cdhr)],
    lire(s["8TF"]) > 0 && ["Reprise de réductions ou de crédits d'impôt", plus(lire(s["8TF"]))],
    r.creditValeursEtrangeres > 0 && ["Crédit d'impôt sur valeurs étrangères", moins(r.creditValeursEtrangeres)],
    r.creditHautsRevenus > 0 && ["Crédit de contributions sur revenus étrangers", moins(r.creditHautsRevenus)],
    r.credits > 0 && ["Crédits d'impôt", moins(r.credits)],
    ...([
      ["Cotisations syndicales", r.creditSyndicats], ["Emploi d'un salarié à domicile", r.creditEmploi], ["Frais de garde des jeunes enfants", r.creditGarde],
      ["Travaux de prévention des risques technologiques", r.creditPprt], ["Restitution du prélèvement libératoire sur assurance-vie", r.creditAssuranceVie],
      ["Autres crédits", autresCredits],
    ] as [string, number][]).map(([lib, x]): Ligne => x > 0 && [lib, eur(x), "detail"]),
    r.nonRecouvre > 0 && ["Trop faible pour être réclamé", moins(r.nonRecouvre)],
    [r.impotNet < 0 ? "Restitution (crédits supérieurs à l'impôt)" : "Impôt sur le revenu net", eur(Math.abs(r.impotNet)), "total"],
  ];

  const paiement: Ligne[] = [
    r.retenues > 0 && ["Prélèvement à la source déjà payé", moins(r.retenues)],
    r.acomptes > 0 && ["Acomptes déjà payés", moins(r.acomptes)],
    r.regularisations > 0 && ["Impôt déjà rendu", plus(r.regularisations)],
    lire(s["2CK"]) > 0 && ["Acompte de 12,8 % sur capitaux mobiliers", moins(lire(s["2CK"]))],
    lire(s["8EA"]) > 0 && ["Avance de réductions et crédits reçue", plus(lire(s["8EA"]))],
    [r.solde >= 0 ? "Reste à payer" : "Remboursement", eur(Math.abs(r.solde)), "total"],
  ];

  const sociaux: Ligne[] = [
    r.foncierNet > 0 && ["Revenus fonciers nets", eur(r.foncierNet)],
    r.psBaseMobiliers > r.psBaseRcm && ["Plus-values et rentes viagères", eur(r.psBaseMobiliers - r.psBaseRcm)],
    r.psBaseRcm > 0 && ["Placements non prélevés par la banque", eur(r.psBaseRcm)],
    lire(s["2DI"]) > 0 && ["Revenus à soumettre à la CSG et à la CRDS (2DI)", eur(lire(s["2DI"]))],
    r.psCsgCrds > 0 && ["CSG et CRDS (9,7 %)", eur(r.psCsgCrds), "detail"],
    r.psCsgCrdsMobiliers > 0 && ["CSG et CRDS (11,1 %)", eur(r.psCsgCrdsMobiliers), "detail"],
    ["Prélèvement de solidarité (7,5 %)", eur(r.psSolidarite), "detail"],
    r.psCreditEtranger > 0 && ["Crédit d'impôt sur vos loyers étrangers", moins(r.psCreditEtranger), "detail"],
    r.prelevementsSociaux === 0 && r.psTotal > 0 && ["Non mis en recouvrement (inférieur à 61 €)", moins(r.psTotal)],
    ["Prélèvements sociaux", eur(r.prelevementsSociaux), r.psDejaPayes > 0 ? "sous-total" : "total"],
    r.psDejaPayes > 0 && ["Acomptes déjà payés, nets des régularisations", moins(r.psDejaPayes)],
    r.psDejaPayes > 0 && [r.soldePs >= 0 ? "Reste à payer" : "Remboursement", eur(Math.abs(r.soldePs)), "total"],
  ];

  const autreOption = r.impotAutreOptionRCM ?? r.impotNet;
  const ecartRcm = autreOption - r.impotNet;
  const mentions = [
    r.reductionsCalculees > r.reductions && `Réductions d'impôt non utilisées : ${eur(r.reductionsCalculees - r.reductions)} (elles ne sont pas remboursables).`,
    r.donsReportables > 0 && `Dons reportables sur les cinq années suivantes : ${eur(r.donsReportables)}.`,
    r.deficitRcmReportable > 0 && `Déficit de capitaux mobiliers reportable : ${eur(r.deficitRcmReportable)}.`,
    r.csgDeductibleSuivante > 0 && `CSG déductible de vos revenus de l'an prochain (case 6DE) : ${eur(r.csgDeductibleSuivante)}.`,
    r.deficitReportable > 0 && `Déficit foncier reportable sur les années suivantes : ${eur(r.deficitReportable)}.`,
    r.membres.some((m) => m.salairesBrut > 0) && `Épargne retraite : vos revenus de ${r.revenus} ouvrent un nouveau plafond de déduction de ${eur(r.nouveauxPlafondsPer[0])}`
      + (r.couple ? ` pour vous et de ${eur(r.nouveauxPlafondsPer[1])} pour votre conjoint.` : "."),
    r.optionRcmUtile && `Capitaux mobiliers : ${s["2OP"] ? "au prélèvement forfaitaire" : "avec l'option pour le barème"}, l'impôt serait de ${eur(autreOption)}. `
      + (Math.round(ecartRcm) === 0 ? "Les deux régimes sont équivalents."
        : ecartRcm > 0 ? `Avec ${s["2OP"] ? "l'option pour le barème" : "le prélèvement forfaitaire"}, vous économisez ${eur(ecartRcm)}.`
          : `L'autre régime ferait économiser ${eur(-ecartRcm)}.`),
  ].filter((m): m is string => typeof m === "string");

  return (
    <>
      <h2>Revenus</h2>
      <Tableau lignes={revenus} />

      <h2>Calcul de l&apos;impôt</h2>
      <Tableau lignes={calcul} />
      {mentions.map((m) => <p key={m} className="mention">{m}</p>)}

      {prelevements && <><h2>Paiement</h2><Tableau lignes={paiement} /></>}
      {(r.psTotal > 0 || r.psDejaPayes > 0) && <><h2>Prélèvements sociaux</h2><Tableau lignes={sociaux} /></>}

      <h2>Barème appliqué à une part</h2>
      {r.tranches.length ? (
        <table>
          <thead><tr><th>Tranche</th><th className="m">Taux</th><th className="m">Base</th><th className="m">Impôt</th></tr></thead>
          <tbody>
            {r.tranches.map((t: { bas: number; haut: number; taux: number; montant: number; impot: number }) => (
              <tr key={t.bas}>
                <td>{eur(t.bas)} à {t.haut === Infinity ? "…" : eur(t.haut)}</td>
                <td className="m">{pct(t.taux * 100)}</td>
                <td className="m">{eur(t.montant)}</td>
                <td className="m">{eur(t.impot)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="mention">Le quotient familial est nul.</p>}
      <p className="mention">
        Le taux de prélèvement est celui du foyer, appliqué à partir de septembre {Number(r.millesime)} ; il ignore les réductions et crédits d&apos;impôt.
      </p>
    </>
  );
}

// Relevé du dossier : l'impôt et ses chiffres clés, le détail à la demande
export function Releve({ r, s }: { r: Resultat; s: Saisie }) {
  const prelevements = r.solde !== r.impotNet;
  return (
    <>
      <div className="chapeau" aria-live="polite">
        <div className="net">{eur(Math.abs(r.impotNet))}</div>
        <div className="etiquette">{r.impotNet < 0 ? "Crédits d'impôt restitués" : `Impôt sur le revenu ${r.millesime}`}</div>
        {prelevements && (
          <div className={`solde${r.solde < 0 ? " rembourse" : ""}`}>
            {r.solde >= 0 ? `Reste à payer : ${eur(r.solde)}` : `Remboursement attendu : ${eur(-r.solde)}`}
          </div>
        )}
      </div>
      <dl className="chiffres">
        <div><dt>Taux moyen</dt><dd>{pct(r.tauxMoyen)}</dd></div>
        <div><dt>Taux marginal</dt><dd>{pct(r.tmi)}</dd></div>
        <div><dt>Parts</dt><dd>{nombre(r.parts)}</dd></div>
        <div><dt>Taux de prélèvement</dt><dd>{pct(r.tauxPAS)}</dd></div>
      </dl>
      <Reperes r={r} className="mention" />
      <details className="releve-complet">
        <summary>Détail du calcul</summary>
        <Detail r={r} s={s} />
      </details>
    </>
  );
}

const total = (r: Resultat) => r.impotNet + r.prelevementsSociaux;
export const ecartTotal = (base: Resultat, variante: Resultat) => total(variante) - total(base);
export const signe = (x: number) => (Math.round(x) === 0 ? "=" : x > 0 ? plus(x) : moins(-x));

// Ce qui change entre le dossier et une comparaison ; une ligne identique des deux côtés n'apprend rien
const INDICATEURS: [string, (r: Resultat) => string][] = [
  ["Impôt sur le revenu", (r) => eur(r.impotNet)],
  ["Prélèvements sociaux", (r) => eur(r.prelevementsSociaux)],
  ["Revenu imposable", (r) => eur(r.rni)],
  ["Parts", (r) => nombre(r.parts)],
  ["Taux marginal", (r) => pct(r.tmi)],
];

export function TableauComparaison({ base, variante }: { base: Resultat; variante: Resultat }) {
  const lignes = INDICATEURS.filter(([, valeur]) => valeur(base) !== valeur(variante));
  if (!lignes.length) return null;
  return (
    <>
      <h2>Ce qui change</h2>
      <table>
        <thead><tr><th aria-label="Chiffre" /><th className="m">Dossier</th><th className="m">Comparaison</th></tr></thead>
        <tbody>
          {lignes.map(([libelle, valeur]) => (
            <tr key={libelle}><td>{libelle}</td><td className="m">{valeur(base)}</td><td className="m">{valeur(variante)}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
