import type { ReactNode } from "react";

import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { parseAmount, type Answers } from "@/features/tax-form/answers";
import { cn } from "@/lib/cn";
import { formatEuros, formatNumber, formatPercent } from "@/lib/format";

import { EstimateNotes } from "./estimate-notes";

const REDUCTIONS: Record<string, string> = {
  donations75: "Dons aux organismes d'aide aux personnes (75 %)",
  chambord: "Dons pour le château de Chambord (75 %)",
  rentalScheme: "Loc'Avantages",
  compensatoryAllowance: "Prestation compensatoire",
  nursingHome: "Hébergement en établissement pour personnes dépendantes",
  survivorAnnuity: "Contrats de rente-survie et d'épargne handicap",
  schooling: "Enfants scolarisés",
  donations66: "Dons aux œuvres (66 %)",
  revenusEtrangers: "Crédit égal à l'impôt français sur revenus étrangers",
  others: "Autres réductions",
};
const NAMES = ["déclarant 1", "déclarant 2", "1re personne à charge", "2e personne à charge"];

type Row = [ReactNode, string, ("detail" | "sous-total" | "total")?] | false;

function DataTable({ rows }: { rows: Row[] }) {
  return (
    <table>
      <tbody>
        {rows
          .filter((l): l is Exclude<Row, false> => l !== false)
          .map(([label, amount, classe], i) => (
            <tr key={i} className={classe}>
              <td className={classe === "detail" ? "sous" : undefined}>{label}</td>
              <td className="m">{amount}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

const minus = (x: number) => `− ${formatEuros(x)}`;
const plus = (x: number) => `+ ${formatEuros(x)}`;

// Le détail d'un calcul, ligne par ligne
export function Detail({ r, s }: { r: TaxResult; s: Answers }) {
  const prelevements = r.balance !== r.netTax;
  const grossPensions = r.members.reduce((t, m) => t + m.grossPensions, 0);
  const otherIncome = parseAmount(s.otherIncome);

  const incomeYear: Row[] = [
    ...r.members.flatMap((m, i): Row[] =>
      i === 0 || m.grossWages > 0 || m.deduction > 0
        ? [
            [`Salaires, ${NAMES[i]}`, formatEuros(m.grossWages)],
            m.deduction > 0 && [
              m.actualExpenses ? "Frais réels" : "Abattement de 10 %",
              minus(m.deduction),
              "detail",
            ],
          ]
        : [],
    ),
    grossPensions > 0 && ["Pensions, retraites", formatEuros(grossPensions)],
    r.pensionAllowance > 0 && [
      "Abattement de 10 % sur les pensions",
      minus(r.pensionAllowance),
      "detail",
    ],
    r.annuities > 0 && ["Rentes viagères, fraction imposable", formatEuros(r.annuities)],
    otherIncome > 0 && ["Autres revenus", formatEuros(otherIncome)],
    r.grossInvestmentIncomeAtScale > 0 && [
      s["2OP"] ? "Capitaux mobiliers au barème" : "Produits d'assurance-vie au barème",
      formatEuros(r.grossInvestmentIncomeAtScale),
    ],
    r.lifeInsuranceAllowanceAtScale > 0 && [
      "Abattement assurance-vie",
      minus(r.lifeInsuranceAllowanceAtScale),
      "detail",
    ],
    r.dividendAllowance > 0 && [
      "Abattement de 40 % sur dividendes",
      minus(r.dividendAllowance),
      "detail",
    ],
    r.investmentExpenses > 0 && ["Frais déductibles", minus(r.investmentExpenses), "detail"],
    r.investmentLossUsed > 0 && ["Déficits antérieurs", minus(r.investmentLossUsed), "detail"],
    r.capitalGainsAtScale > 0 && [
      "Plus-values de cession au barème",
      formatEuros(r.capitalGainsAtScale),
    ],
    r.netRentalIncome > 0 && ["Revenus fonciers nets", formatEuros(r.netRentalIncome)],
    r.deductibleRentalLoss > 0 && ["Déficit foncier imputé", minus(r.deductibleRentalLoss)],
    r.deductibleCsg > 0 && ["CSG déductible", minus(r.deductibleCsg)],
    r.alimonyPaid > 0 && ["Pensions alimentaires versées", minus(r.alimonyPaid)],
    r.otherDeductions > 0 && ["Déductions diverses", minus(r.otherDeductions)],
    r.retirementSavings > 0 && ["Épargne retraite", minus(r.retirementSavings)],
    r.seniorAllowance > 0 && ["Abattement personnes âgées ou invalides", minus(r.seniorAllowance)],
    r.marriedChildrenAllowance > 0 && [
      "Abattement pour enfants mariés rattachés",
      minus(r.marriedChildrenAllowance),
    ],
    ["Revenu net imposable", formatEuros(r.taxableIncome), "sous-total"],
    parseAmount(s["0XX"]) > 0 && [
      "Revenus exceptionnels imposés au quotient",
      formatEuros(parseAmount(s["0XX"])),
    ],
    r.exemptIncomeForRate > 0 && [
      "Revenus exonérés retenus pour le taux effectif",
      formatEuros(r.exemptIncomeForRate),
    ],
    ["Revenu fiscal de référence", formatEuros(r.referenceIncome)],
  ];

  const otherCredits =
    r.credits -
    r.unionDuesCredit -
    r.homeHelpCredit -
    r.childcareCredit -
    r.riskPreventionCredit -
    r.lifeInsuranceCredit;
  const calcul: Row[] = [
    [
      `Quotient familial (${formatNumber(r.shares)} part${r.shares > 1 ? "s" : ""})`,
      formatEuros(r.incomePerShare),
    ],
    ["Impôt résultant du barème", formatEuros(r.scaleTax)],
    r.capEffect > 0 && [
      `Plafonnement du quotient familial (plafond ${formatEuros(r.cap)})`,
      plus(r.capEffect),
    ],
    r.exceptionalIncomeTax > 0 && [
      "Impôt sur les revenus exceptionnels (quotient 4)",
      plus(r.exceptionalIncomeTax),
    ],
    r.effectiveRateEffect > 0 && ["Application du taux effectif", minus(r.effectiveRateEffect)],
    ["Impôt brut", formatEuros(r.grossTax), "sous-total"],
    r.overseasReduction > 0 && [
      `Réduction outre-mer (${s.residence === "G" ? "40" : "30"} %)`,
      minus(r.overseasReduction),
    ],
    r.lowIncomeDiscount > 0 && ["Décote", minus(r.lowIncomeDiscount)],
    r.reductions > 0 && ["Réductions d'impôt", minus(r.reductions)],
    ...Object.entries(r.reductionBreakdown).map(
      ([k, x]): Row => x > 0 && [REDUCTIONS[k], formatEuros(x), "detail"],
    ),
    r.taxBreaksClawback > 0 && [
      "Plafonnement global des avantages fiscaux (10 000 €)",
      plus(r.taxBreaksClawback),
    ],
    r.flatTax > 0 && [
      `Prélèvement forfaitaire unique sur ${formatEuros(r.flatTaxBase)} de capitaux mobiliers et plus-values`,
      plus(r.flatTax),
    ],
    r.lumpSumPensionTax > 0 && [
      "Prélèvement de 7,5 % sur pensions en capital",
      plus(r.lumpSumPensionTax),
    ],
    r.cehr > 0 && ["Contribution exceptionnelle sur les hauts revenus", plus(r.cehr)],
    r.cdhr > 0 && ["Contribution différentielle sur les hauts revenus", plus(r.cdhr)],
    parseAmount(s["8TF"]) > 0 && [
      "Reprise de réductions ou de crédits d'impôt",
      plus(parseAmount(s["8TF"])),
    ],
    r.foreignSecuritiesCredit > 0 && [
      "Crédit d'impôt sur valeurs étrangères",
      minus(r.foreignSecuritiesCredit),
    ],
    r.highIncomeCredit > 0 && [
      "Crédit de contributions sur revenus étrangers",
      minus(r.highIncomeCredit),
    ],
    r.credits > 0 && ["Crédits d'impôt", minus(r.credits)],
    ...(
      [
        ["Cotisations syndicales", r.unionDuesCredit],
        ["Emploi d'un salarié à domicile", r.homeHelpCredit],
        ["Frais de garde des jeunes enfants", r.childcareCredit],
        ["Travaux de prévention des risques technologiques", r.riskPreventionCredit],
        ["Restitution du prélèvement libératoire sur assurance-vie", r.lifeInsuranceCredit],
        ["Autres crédits", otherCredits],
      ] as [string, number][]
    ).map(([lib, x]): Row => x > 0 && [lib, formatEuros(x), "detail"]),
    r.uncollectedTax > 0 && ["Trop faible pour être réclamé", minus(r.uncollectedTax)],
    [
      r.netTax < 0 ? "Restitution (crédits supérieurs à l'impôt)" : "Impôt sur le revenu net",
      formatEuros(Math.abs(r.netTax)),
      "total",
    ],
  ];

  const paymentId: Row[] = [
    r.withheldTax > 0 && ["Prélèvement à la source déjà payé", minus(r.withheldTax)],
    r.instalmentsPaid > 0 && ["Acomptes déjà payés", minus(r.instalmentsPaid)],
    r.refundsReceived > 0 && ["Impôt déjà rendu", plus(r.refundsReceived)],
    parseAmount(s["2CK"]) > 0 && [
      "Acompte de 12,8 % sur capitaux mobiliers",
      minus(parseAmount(s["2CK"])),
    ],
    parseAmount(s["8EA"]) > 0 && [
      "Avance de réductions et crédits reçue",
      plus(parseAmount(s["8EA"])),
    ],
    [r.balance >= 0 ? "Reste à payer" : "Remboursement", formatEuros(Math.abs(r.balance)), "total"],
  ];

  const sociaux: Row[] = [
    r.netRentalIncome > 0 && ["Revenus fonciers nets", formatEuros(r.netRentalIncome)],
    r.investmentLevyBase > r.unwithheldInvestmentIncome && [
      "Plus-values et rentes viagères",
      formatEuros(r.investmentLevyBase - r.unwithheldInvestmentIncome),
    ],
    r.unwithheldInvestmentIncome > 0 && [
      "Placements non prélevés par la banque",
      formatEuros(r.unwithheldInvestmentIncome),
    ],
    parseAmount(s["2DI"]) > 0 && [
      "Revenus à soumettre à la CSG et à la CRDS (2DI)",
      formatEuros(parseAmount(s["2DI"])),
    ],
    r.rentalCsgCrds > 0 && ["CSG et CRDS (9,7 %)", formatEuros(r.rentalCsgCrds), "detail"],
    r.investmentCsgCrdsDue > 0 && [
      "CSG et CRDS (11,1 %)",
      formatEuros(r.investmentCsgCrdsDue),
      "detail",
    ],
    ["Prélèvement de solidarité (7,5 %)", formatEuros(r.solidarityLevy), "detail"],
    r.foreignLevyCredit > 0 && [
      "Crédit d'impôt sur vos loyers étrangers",
      minus(r.foreignLevyCredit),
      "detail",
    ],
    r.socialLevies === 0 &&
      r.totalLevies > 0 && ["Non mis en recouvrement (inférieur à 61 €)", minus(r.totalLevies)],
    [
      "Prélèvements sociaux",
      formatEuros(r.socialLevies),
      r.leviesAlreadyPaid > 0 ? "sous-total" : "total",
    ],
    r.leviesAlreadyPaid > 0 && [
      "Acomptes déjà payés, nets des régularisations",
      minus(r.leviesAlreadyPaid),
    ],
    r.leviesAlreadyPaid > 0 && [
      r.leviesBalance >= 0 ? "Reste à payer" : "Remboursement",
      formatEuros(Math.abs(r.leviesBalance)),
      "total",
    ],
  ];

  const autreOption = r.taxWithOtherOption ?? r.netTax;
  const ecartRcm = autreOption - r.netTax;
  const mentions = [
    r.computedReductions > r.reductions &&
      `Réductions d'impôt non utilisées : ${formatEuros(r.computedReductions - r.reductions)} (elles ne sont pas remboursables).`,
    r.donationsCarriedForward > 0 &&
      `Dons reportables sur les cinq années suivantes : ${formatEuros(r.donationsCarriedForward)}.`,
    r.investmentLossCarriedForward > 0 &&
      `Déficit de capitaux mobiliers reportable : ${formatEuros(r.investmentLossCarriedForward)}.`,
    r.nextYearDeductibleCsg > 0 &&
      `CSG déductible de vos revenus de l'an prochain (case 6DE) : ${formatEuros(r.nextYearDeductibleCsg)}.`,
    r.rentalLossCarriedForward > 0 &&
      `Déficit foncier reportable sur les années suivantes : ${formatEuros(r.rentalLossCarriedForward)}.`,
    r.members.some((m) => m.grossWages > 0) &&
      `Épargne retraite : vos revenus de ${r.incomeYear} ouvrent un nouveau plafond de déduction de ${formatEuros(r.nextRetirementCaps[0])}` +
        (r.couple
          ? ` pour vous et de ${formatEuros(r.nextRetirementCaps[1])} pour votre conjoint.`
          : "."),
    r.investmentOptionRelevant &&
      `Capitaux mobiliers : ${s["2OP"] ? "au prélèvement forfaitaire" : "avec l'option pour le barème"}, l'impôt serait de ${formatEuros(autreOption)}. ` +
        (Math.round(ecartRcm) === 0
          ? "Les deux régimes sont équivalents."
          : ecartRcm > 0
            ? `Avec ${s["2OP"] ? "l'option pour le barème" : "le prélèvement forfaitaire"}, vous économisez ${formatEuros(ecartRcm)}.`
            : `L'autre régime ferait économiser ${formatEuros(-ecartRcm)}.`),
  ].filter((m): m is string => typeof m === "string");

  return (
    <>
      <h2>Revenus</h2>
      <DataTable rows={incomeYear} />

      <h2>Calcul de l&apos;impôt</h2>
      <DataTable rows={calcul} />
      {mentions.map((m) => (
        <p key={m} className="mention">
          {m}
        </p>
      ))}

      {prelevements && (
        <>
          <h2>Paiement</h2>
          <DataTable rows={paymentId} />
        </>
      )}
      {(r.totalLevies > 0 || r.leviesAlreadyPaid > 0) && (
        <>
          <h2>Prélèvements sociaux</h2>
          <DataTable rows={sociaux} />
        </>
      )}

      <h2>Barème appliqué à une part</h2>
      {r.taxBands.length ? (
        <table>
          <thead>
            <tr>
              <th>Tranche</th>
              <th className="m">Taux</th>
              <th className="m">Base</th>
              <th className="m">Impôt</th>
            </tr>
          </thead>
          <tbody>
            {r.taxBands.map(
              (t: { lower: number; upper: number; rate: number; amount: number; tax: number }) => (
                <tr key={t.lower}>
                  <td>
                    {formatEuros(t.lower)} à {t.upper === Infinity ? "…" : formatEuros(t.upper)}
                  </td>
                  <td className="m">{formatPercent(t.rate * 100)}</td>
                  <td className="m">{formatEuros(t.amount)}</td>
                  <td className="m">{formatEuros(t.tax)}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      ) : (
        <p className="mention">Le quotient familial est nul.</p>
      )}
      <p className="mention">
        Le taux de prélèvement est celui du foyer, appliqué à partir de septembre{" "}
        {Number(r.taxYear)} ; il ignore les réductions et crédits d&apos;impôt.
      </p>
    </>
  );
}

// Relevé du dossier : l'impôt et ses chiffres clés, le détail à la demande
export function Statement({ r, s }: { r: TaxResult; s: Answers }) {
  const prelevements = r.balance !== r.netTax;
  return (
    <>
      <div className="chapeau" aria-live="polite">
        <div className="net">{formatEuros(Math.abs(r.netTax))}</div>
        <div className="etiquette">
          {r.netTax < 0 ? "Crédits d'impôt restitués" : `Impôt sur le revenu ${r.taxYear}`}
        </div>
        {prelevements && (
          <div className={cn("solde", r.balance < 0 && "rembourse")}>
            {r.balance >= 0
              ? `Reste à payer : ${formatEuros(r.balance)}`
              : `Remboursement attendu : ${formatEuros(-r.balance)}`}
          </div>
        )}
      </div>
      <dl className="chiffres">
        <div>
          <dt>Taux moyen</dt>
          <dd>{formatPercent(r.averageRate)}</dd>
        </div>
        <div>
          <dt>Taux marginal</dt>
          <dd>{formatPercent(r.marginalRate)}</dd>
        </div>
        <div>
          <dt>Parts</dt>
          <dd>{formatNumber(r.shares)}</dd>
        </div>
        <div>
          <dt>Taux de prélèvement</dt>
          <dd>{formatPercent(r.withholdingRate)}</dd>
        </div>
      </dl>
      <EstimateNotes r={r} className="mention" />
      <details className="releve-complet">
        <summary>Détail du calcul</summary>
        <Detail r={r} s={s} />
      </details>
    </>
  );
}

const total = (r: TaxResult) => r.netTax + r.socialLevies;
export const totalDifference = (base: TaxResult, variant: TaxResult) =>
  total(variant) - total(base);
export const formatSigned = (x: number) =>
  Math.round(x) === 0 ? "=" : x > 0 ? plus(x) : minus(-x);

// Ce qui change entre le dossier et une comparaison ; une ligne identique des deux côtés n'apprend rien
const INDICATEURS: [string, (r: TaxResult) => string][] = [
  ["Impôt sur le revenu", (r) => formatEuros(r.netTax)],
  ["Prélèvements sociaux", (r) => formatEuros(r.socialLevies)],
  ["Revenu imposable", (r) => formatEuros(r.taxableIncome)],
  ["Parts", (r) => formatNumber(r.shares)],
  ["Taux marginal", (r) => formatPercent(r.marginalRate)],
];

export function ScenarioTable({ base, variant }: { base: TaxResult; variant: TaxResult }) {
  const rows = INDICATEURS.filter(([, value]) => value(base) !== value(variant));
  if (!rows.length) return null;
  return (
    <>
      <h2>Ce qui change</h2>
      <table>
        <thead>
          <tr>
            <th aria-label="Chiffre" />
            <th className="m">Dossier</th>
            <th className="m">Comparaison</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td>{label}</td>
              <td className="m">{value(base)}</td>
              <td className="m">{value(variant)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
