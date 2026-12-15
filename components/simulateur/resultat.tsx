import type { ReactNode } from "react";
import { eur, lire, type Resultat, type Saisie } from "@/lib/fiscal/formulaire";

const fmtPct = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtNum = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
export const pct = (x: number) => `${fmtPct.format(x)} %`;
export const nombre = (x: number) => fmtNum.format(x);

const REDUCTIONS: Record<string, string> = {
  dons75: "Dons aux organismes d'aide aux personnes (75 %)", chambord: "Dons pour le château de Chambord (75 %)",
  locAvantages: "Loc'Avantages", prestationCompensatoire: "Prestation compensatoire",
  hebergement: "Hébergement en établissement pour personnes dépendantes", renteSurvie: "Contrats de rente-survie et d'épargne handicap",
  scolarite: "Enfants scolarisés", dons66: "Dons aux œuvres (66 %)",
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

// Relevé complet d'un calcul, comme dans l'ancienne app
export function Releve({ r, s }: { r: Resultat; s: Saisie }) {
  const prelevements = r.solde !== r.impotNet;
  const pensionsBrut = r.membres.reduce((t, m) => t + m.pensionsBrut, 0);
  const autresRevenus = lire(s.autresRevenus);

  const revenus: Ligne[] = [
    ...r.membres.flatMap((m, i): Ligne[] => (i === 0 || m.salairesBrut > 0 || m.deduction > 0 ? [
      [`Salaires, ${NOMS[i]}`, eur(m.salairesBrut)],
      m.deduction > 0 && [m.fraisReels ? "Frais réels" : "Abattement de 10 %", moins(m.deduction), "detail"],
    ] : [])),
    pensionsBrut > 0 && ["Pensions, retraites", eur(pensionsBrut)],
    r.abattementPensions > 0 && ["Abattement de 10 % sur les pensions", moins(r.abattementPensions), "detail"],
    r.rentes > 0 && ["Rentes viagères, fraction imposable", eur(r.rentes)],
    autresRevenus > 0 && ["Autres revenus", eur(autresRevenus)],
    r.rcmBrutBareme > 0 && [s["2OP"] ? "Capitaux mobiliers au barème" : "Produits d'assurance-vie au barème", eur(r.rcmBrutBareme)],
    r.abattementAVBareme > 0 && ["Abattement assurance-vie", moins(r.abattementAVBareme), "detail"],
    r.abattementDividendes > 0 && ["Abattement de 40 % sur dividendes", moins(r.abattementDividendes), "detail"],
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
    r.reductionOutreMer > 0 && [`Réduction outre-mer (${s.residence === "G" ? "40" : "30"} %)`, moins(r.reductionOutreMer)],
    r.decote > 0 && ["Décote", moins(r.decote)],
    r.reductions > 0 && ["Réductions d'impôt", moins(r.reductions)],
    ...Object.entries(r.detailReductions).map(([k, x]): Ligne => x > 0 && [REDUCTIONS[k], eur(x), "detail"]),
    r.plafonnementNiches > 0 && ["Plafonnement global des avantages fiscaux (10 000 €)", plus(r.plafonnementNiches)],
    r.pfu > 0 && [`Prélèvement forfaitaire unique sur ${eur(r.basePfu)} de capitaux mobiliers et plus-values`, plus(r.pfu)],
    r.prelevementPensionsCapital > 0 && ["Prélèvement de 7,5 % sur pensions en capital", plus(r.prelevementPensionsCapital)],
    r.creditValeursEtrangeres > 0 && ["Crédit d'impôt sur valeurs étrangères", moins(r.creditValeursEtrangeres)],
    r.nonRecouvre && ["Non mis en recouvrement (inférieur à 61 €)", moins(r.impotAvantCreditsBrut)],
    r.credits > 0 && ["Crédits d'impôt", moins(r.credits)],
    ...([
      ["Cotisations syndicales", r.creditSyndicats], ["Emploi d'un salarié à domicile", r.creditEmploi], ["Frais de garde des jeunes enfants", r.creditGarde],
      ["Travaux de prévention des risques technologiques", r.creditPprt], ["Restitution du prélèvement libératoire sur assurance-vie", r.creditAssuranceVie],
      ["Autres crédits", autresCredits],
    ] as [string, number][]).map(([lib, x]): Ligne => x > 0 && [lib, eur(x), "detail"]),
    [r.impotNet < 0 ? "Restitution (crédits supérieurs à l'impôt)" : "Impôt sur le revenu net", eur(Math.abs(r.impotNet)), "total"],
  ];

  const paiement: Ligne[] = [
    lire(s["8HV"]) > 0 && ["Prélèvement à la source déjà payé", moins(lire(s["8HV"]))],
    lire(s["2CK"]) > 0 && ["Acompte de 12,8 % sur capitaux mobiliers", moins(lire(s["2CK"]))],
    lire(s["8EA"]) > 0 && ["Avance de réductions et crédits reçue", plus(lire(s["8EA"]))],
    [r.solde >= 0 ? "Reste à payer" : "Remboursement", eur(Math.abs(r.solde)), "total"],
  ];

  const sociaux: Ligne[] = [
    ["Revenus fonciers nets", eur(r.foncierNet)],
    ["CSG et CRDS (9,7 %)", eur(r.psCsgCrds), "detail"],
    ["Prélèvement de solidarité (7,5 %)", eur(r.psSolidarite), "detail"],
    r.prelevementsSociaux === 0 && ["Non mis en recouvrement (inférieur à 61 €)", moins(r.psCsgCrds + r.psSolidarite)],
    ["Prélèvements sociaux", eur(r.prelevementsSociaux), r.psDejaPayes > 0 ? "sous-total" : "total"],
    r.psDejaPayes > 0 && ["Acomptes déjà payés, nets des régularisations", moins(r.psDejaPayes)],
    r.psDejaPayes > 0 && [r.soldePs >= 0 ? "Reste à payer" : "Remboursement", eur(Math.abs(r.soldePs)), "total"],
  ];

  const autreOption = r.impotAutreOptionRCM ?? r.impotNet;
  const ecartRcm = autreOption - r.impotNet;
  const mentions = [
    r.reductionsCalculees > r.reductions && `Réductions d'impôt non utilisées : ${eur(r.reductionsCalculees - r.reductions)} (elles ne sont pas remboursables).`,
    r.donsReportables > 0 && `Dons reportables sur les cinq années suivantes : ${eur(r.donsReportables)}.`,
    r.deficitRcmReportable > 0 && `Déficit de capitaux mobiliers reportable : ${eur(r.deficitRcmReportable)}.`,
    r.prelevementsSociaux > 0 && `CSG déductible de vos revenus de l'an prochain (case 6DE) : ${eur(r.csgDeductibleSuivante)}.`,
    r.deficitReportable > 0 && `Déficit foncier reportable sur les années suivantes : ${eur(r.deficitReportable)}.`,
    r.optionRcmUtile && `Capitaux mobiliers : ${s["2OP"] ? "au prélèvement forfaitaire" : "avec l'option pour le barème"}, l'impôt serait de ${eur(autreOption)}. `
      + (Math.round(ecartRcm) === 0 ? "Les deux régimes sont équivalents."
        : ecartRcm > 0 ? `Avec ${s["2OP"] ? "l'option pour le barème" : "le prélèvement forfaitaire"}, vous économisez ${eur(ecartRcm)}.`
          : `L'autre régime ferait économiser ${eur(-ecartRcm)}.`),
  ].filter((m): m is string => typeof m === "string");

  return (
    <>
      <div className="chapeau" aria-live="polite">
        <div className="net">{eur(Math.abs(r.impotNet))}</div>
        <div className="etiquette">{r.impotNet < 0 ? "Crédits d'impôt restitués" : `Impôt sur le revenu ${r.millesime}`}</div>
        {prelevements && (
          <div className={`solde${r.solde < 0 ? " rembourse" : ""}`}>
            {r.solde >= 0 ? `Reste à payer : ${eur(r.solde)}` : `Remboursement attendu : ${eur(-r.solde)}`}
          </div>
        )}
      </div>
      <dl className="chiffres">
        <div><dt>Taux moyen</dt><dd>{pct(r.tauxMoyen)}</dd></div>
        <div><dt>Taux marginal</dt><dd>{pct(r.tmi)}</dd></div>
        <div><dt>Parts</dt><dd>{nombre(r.parts)}</dd></div>
        <div><dt>Taux de prélèvement</dt><dd>{pct(r.tauxPAS)}</dd></div>
      </dl>

      <h2>Revenus</h2>
      <Tableau lignes={revenus} />

      <h2>Calcul de l&apos;impôt</h2>
      <Tableau lignes={calcul} />
      {mentions.map((m) => <p key={m} className="mention">{m}</p>)}

      {prelevements && <><h2>Paiement</h2><Tableau lignes={paiement} /></>}
      {(r.foncierNet > 0 || r.psDejaPayes > 0) && <><h2>Prélèvements sociaux</h2><Tableau lignes={sociaux} /></>}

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
        Le taux de prélèvement est celui du foyer, appliqué à partir de septembre {Number(r.millesime)} ; il ignore les réductions et crédits d&apos;impôt.
      </p>
    </>
  );
}

// Chiffres comparés entre le dossier et une comparaison. sens : 1 si une hausse est favorable, -1 si elle coûte.
const total = (r: Resultat) => r.impotNet + r.prelevementsSociaux;
export const INDICATEURS: [string, (r: Resultat) => number, (x: number) => string, -1 | 0 | 1][] = [
  ["Impôt et prélèvements sociaux", total, eur, -1],
  ["Impôt sur le revenu net", (r) => r.impotNet, eur, -1],
  ["Prélèvements sociaux", (r) => r.prelevementsSociaux, eur, -1],
  ["Reste à payer (négatif : remboursement)", (r) => r.solde, eur, -1],
  ["Revenu net imposable", (r) => r.rni, eur, 0],
  ["Revenu fiscal de référence", (r) => r.rfr, eur, 0],
  ["Parts", (r) => r.parts, nombre, 0],
  ["Taux marginal", (r) => r.tmi, pct, 0],
  ["Taux moyen", (r) => r.tauxMoyen, pct, 0],
  ["Taux de prélèvement", (r) => r.tauxPAS, pct, 0],
];

export const ecartTotal = (base: Resultat, variante: Resultat) => total(variante) - total(base);

const signe = (x: number, f: (x: number) => string) => (x > 0 ? `+ ${f(x)}` : x < 0 ? `− ${f(-x)}` : "=");

export function TableauComparaison({ base, variante }: { base: Resultat; variante: Resultat }) {
  return (
    <table>
      <thead><tr><th>Indicateur</th><th className="m">Dossier</th><th className="m">Comparaison</th><th className="m">Écart</th></tr></thead>
      <tbody>
        {INDICATEURS.map(([libelle, valeur, format, sens], i) => {
          const ecart = Math.round((valeur(variante) - valeur(base)) * 100) / 100;
          const classe = !sens || !ecart ? undefined : ecart * sens > 0 ? "favorable" : "defavorable";
          return (
            <tr key={libelle} className={i === 0 ? "sous-total" : undefined}>
              <td>{libelle}</td>
              <td className="m">{format(valeur(base))}</td>
              <td className="m">{format(valeur(variante))}</td>
              <td className={`m ${classe ?? ""}`}>{signe(ecart, format)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// Phrase de synthèse : ce que la comparaison fait gagner ou perdre, impôt et prélèvements sociaux compris
export function Synthese({ base, variante }: { base: Resultat; variante: Resultat }) {
  const ecart = Math.round(ecartTotal(base, variante));
  if (ecart === 0) return <p className="mention">Même montant d&apos;impôt et de prélèvements sociaux que le dossier.</p>;
  return (
    <p className={ecart < 0 ? "favorable" : "defavorable"}>
      {ecart < 0 ? `${eur(-ecart)} de moins que le dossier` : `${eur(ecart)} de plus que le dossier`}, impôt et prélèvements sociaux compris.
    </p>
  );
}
