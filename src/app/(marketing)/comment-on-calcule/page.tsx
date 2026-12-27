import type { Metadata } from "next";
import { Fragment } from "react";

import { seller } from "@/config/seller";
import { LegalPage } from "@/features/legal/components/legal-page";
import { ARTICLES, SOURCES } from "@/features/methodology/sources";
import { TAX_PARAMETERS } from "@/features/tax-engine/parameters";
import { blankAnswers, type Answers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { formatEuros } from "@/lib/format";

export const metadata: Metadata = {
  title: "Comment on calcule",
  description:
    "Les règles suivies par Limpidia, leurs sources officielles, et pourquoi le simulateur des impôts peut afficher un autre montant.",
};

const LAST_UPDATED = "27 décembre 2026";

const before = TAX_PARAMETERS[2026],
  p = TAX_PARAMETERS[2027];
const rate = (x: number) => `${(x * 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`;
const deux = (a: number, b: number) => `${formatEuros(a)} / ${formatEuros(b)}`;

// Calculés par le moteur à l'affichage : ils ne peuvent pas être en retard sur lui
const tax = (s: Answers, taxYear: string) =>
  formatEuros(validateAnswers({ ...blankAnswers(), ...s, taxYear }).result?.netTax ?? 0);
const EXAMPLES: [string, Answers][] = [
  [`Personne seule, salaire de ${formatEuros(42000)}`, { "0DA": "1985", "1AJ": "42000" }],
  [
    `Couple, deux enfants, salaires de ${formatEuros(35000)} et ${formatEuros(25000)}`,
    { familyStatus: "M", "0DA": "1985", "0DB": "1985", "0CF": "2", "1AJ": "35000", "1BJ": "25000" },
  ],
  [
    `Personne seule de 71 ans, retraite de ${formatEuros(30000)}`,
    { "0DA": "1955", "1AS": "30000" },
  ],
];

// Libellé, 2026, 2027, source du montant 2027, déduit par nous faute de chiffre dans la loi
const AMOUNT_BOXES: [string, string, string, string, boolean?][] = [
  ...p.brackets
    .slice(1)
    .map(([lower, , t], i): [string, string, string, string] => [
      `Début de la tranche à ${rate(t)}`,
      formatEuros(before.brackets[i + 1][0]),
      formatEuros(lower),
      "Loi 2027, art. 2",
    ]),
  [
    "Avantage maximal par demi-part",
    formatEuros(before.halfShareCap),
    formatEuros(p.halfShareCap),
    "Loi 2027, art. 2",
  ],
  [
    "Avantage maximal du parent isolé, premier enfant",
    formatEuros(before.singleParentCap),
    formatEuros(p.singleParentCap),
    "Loi 2027, art. 2",
  ],
  [
    "Décote, personne seule / couple",
    deux(before.lowIncomeDiscount.single, before.lowIncomeDiscount.couple),
    deux(p.lowIncomeDiscount.single, p.lowIncomeDiscount.couple),
    "Loi 2027, art. 2",
  ],
  [
    "Abattement de 10 % sur les salaires, minimum / maximum",
    deux(before.allowance.min, before.allowance.max),
    deux(p.allowance.min, p.allowance.max),
    "Indexé comme la première tranche",
    true,
  ],
  [
    "Abattement de 10 % sur les pensions, minimum / maximum",
    deux(before.pensions.min, before.pensions.cap),
    deux(p.pensions.min, p.pensions.cap),
    "Indexé comme la première tranche",
    true,
  ],
  [
    "Dont maximum pour les pensions de retraite",
    "Aucun",
    formatEuros(p.pensions.retirementPensionCap),
    "Loi 2027, art. 7, selon notre lecture",
    true,
  ],
  [
    "Abattement des plus de 65 ans ou invalides",
    formatEuros(before.seniorAllowance.amount),
    formatEuros(p.seniorAllowance.amount),
    "Indexé comme la première tranche",
    true,
  ],
  [
    "Déduction maximale par enfant majeur aidé ou marié",
    formatEuros(before.marriedChildAllowance),
    formatEuros(p.marriedChildAllowance),
    "Loi 2027, art. 2",
  ],
  [
    "Nouveau plafond d’épargne retraite, minimum / maximum",
    deux(before.retirementSavings.min, before.retirementSavings.max),
    deux(p.retirementSavings.min, p.retirementSavings.max),
    "10 % du plafond de la Sécurité sociale 2026",
  ],
  [
    "Dons à 75 %, montant maximal",
    `${formatEuros(before.donations75.cap)}, puis ${formatEuros(before.donations75.yearEndCap)} en fin d’année`,
    formatEuros(p.donations75.cap),
    "Loi de finances pour 2026, art. 28",
  ],
  [
    "Enfant au collège / au lycée / dans le supérieur",
    [
      before.reductions.schooling.middleSchool,
      before.reductions.schooling.highSchool,
      before.reductions.schooling.higherEducation,
    ]
      .map(formatEuros)
      .join(" / "),
    "Supprimé",
    "Loi 2027, art. 3",
  ],
];

// bofip : commentaires de l'administration sur ces règles, [sujet, numéro de page au Bulletin officiel]
function LearnMore({
  sur,
  bofip,
  children,
}: {
  sur: string;
  bofip?: [string, number][];
  children: React.ReactNode;
}) {
  return (
    <details className="precisions">
      <summary>En savoir plus sur {sur}</summary>
      {children}
      {bofip && (
        <p>
          Commentaires de l’administration :{" "}
          {bofip.map(([topic, page], i) => (
            <Fragment key={page}>
              {i > 0 && ", "}
              <a
                href={`https://bofip.impots.gouv.fr/bofip/${page}-PGP.html`}
                target="_blank"
                rel="noreferrer"
              >
                {topic}
              </a>
            </Fragment>
          ))}
          .
        </p>
      )}
    </details>
  );
}

// « 158-5 » (paragraphe 5) mène à l'article 158, « 200-0 A » est un article à part entière
function Cgi({ art }: { art: string }) {
  return (
    <>
      CGI, art. 
      {art.split(/(, | et )/).map((a, i) =>
        i % 2 ? (
          a
        ) : (
          <a
            key={a}
            href={`https://www.legifrance.gouv.fr/codes/article_lc/${ARTICLES[a] ?? ARTICLES[a.replace(/-\d$/, "")]}`}
            target="_blank"
            rel="noreferrer"
          >
            {a.replaceAll(" ", " ")}
          </a>
        ),
      )}
    </>
  );
}

function SourceLink({ vers, children }: { vers: keyof typeof SOURCES; children: React.ReactNode }) {
  return (
    <a href={SOURCES[vers]} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export default function MethodologyPage() {
  const { contact } = seller;
  const {
    credits: cr,
    reductions: re,
    socialLevies: ps,
    investmentIncome,
    rental,
    highIncome: hr,
  } = p;
  return (
    <LegalPage title="Comment on calcule">
      <p className="chapo">
        Limpidia estime votre impôt {p.incomeYear + 1}, celui de vos revenus {p.incomeYear}, à
        partir de ce que vous saisissez et des textes officiels. Cette page dit quelles règles nous
        suivons, d’où viennent les chiffres et ce que le calcul ne couvre pas.
      </p>
      <p className="date">Mise à jour le {LAST_UPDATED}</p>

      <section id="valeur">
        <h2>Ce que vaut le résultat</h2>
        <p>
          C’est une estimation. Seule l’administration fixe le montant que vous devez, dans votre
          avis d’impôt. Limpidia n’a aucun lien avec elle et ne donne pas de conseil fiscal
          personnalisé.
        </p>
        <p>
          Le résultat dépend aussi de vos réponses : un montant oublié ou mis dans la mauvaise case
          change l’impôt. Relisez toujours votre déclaration avant de la signer.
        </p>
      </section>

      {p.officialSiteBehind && (
        <section id="simulateur-officiel">
          <h2>Pourquoi le simulateur des impôts affiche un autre montant</h2>
          <p>
            Le <SourceLink vers="simulator">simulateur officiel 2027</SourceLink> est en ligne, mais
            il calcule encore avec les règles de 2026. L’administration l’a ouvert en avance pour
            les très hauts revenus, et annonce qu’il pourra changer après le vote de la loi de
            finances. Limpidia applique déjà la loi votée le 18 décembre 2026.
          </p>
          <div className="tableau">
            <table>
              <caption>Impôt sur le revenu, pour les mêmes réponses</caption>
              <thead>
                <tr>
                  <th scope="col">Situation</th>
                  <th scope="col">Règles de 2026</th>
                  <th scope="col">Règles de 2027</th>
                </tr>
              </thead>
              <tbody>
                {EXAMPLES.map(([name, s]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{tax(s, "2026")}</td>
                    <td>{tax(s, "2027")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Les salariés paient souvent un peu moins, car les tranches montent. Beaucoup de
            retraités paient plus, car leur abattement de 10 % baisse.
          </p>
          <LearnMore sur="les autres écarts possibles">
            <p>
              <strong>Dividendes, intérêts et assurance-vie.</strong> Le simulateur officiel ajoute{" "}
              {rate(ps.investmentCsgCrds + ps.solidarity)} de prélèvements sociaux tant que les
              cases 2BH et 2CG restent vides. En général, votre banque les a déjà retenus : nous ne
              les comptons donc pas. Vous pouvez aussi remplir ces cases dans votre dossier : les
              deux soldes concordent alors.
            </p>
            <p>
              <strong>Impôt net.</strong> Le simulateur officiel retire l’acompte de 12,8 % déjà
              payé sur vos placements (case 2CK) avant d’afficher l’impôt net. Nous le retirons
              après, dans le reste à payer.
            </p>
            <p>
              <strong>Revenus étrangers.</strong> Il refuse les salaires, pensions ou loyers
              étrangers ouvrant droit à un crédit d’impôt tant que leur total n’est pas inscrit en
              8TK. Limpidia reporte ce total pour vous.
            </p>
          </LearnMore>
        </section>
      )}

      <section id="etapes">
        <h2>Les étapes du calcul</h2>

        <h3>1. Vos revenus</h3>
        <p>
          On additionne les revenus du foyer. Les salaires sont réduits de 10 % pour les frais
          professionnels, ou de vos frais réels s’ils sont plus élevés. Les pensions ont aussi un
          abattement de 10 %, avec un maximum plus bas pour les retraites à partir de 2027.
        </p>
        <LearnMore
          sur="les revenus"
          bofip={[
            ["salaires", 2382],
            ["pensions", 7458],
            ["rentes viagères", 369],
            ["micro-foncier", 3973],
            ["placements", 11224],
          ]}
        >
          <ul>
            <li>
              <strong>Salaires :</strong> abattement par personne, entre{" "}
              {formatEuros(p.allowance.min)} et {formatEuros(p.allowance.max)}. Les heures
              supplémentaires sont exonérées jusqu’à {formatEuros(p.wages.exemptOvertime)}, la prime
              de partage de la valeur jusqu’à {formatEuros(p.wages.exemptValueSharingBonus)} ou{" "}
              {formatEuros(p.wages.exemptValueSharingBonus * 2)}. <Cgi art="81, 81 quater et 83" />.
            </li>
            <li>
              <strong>Pensions :</strong> au moins {formatEuros(p.pensions.min)} par pensionné, au
              plus {formatEuros(p.pensions.cap)} par foyer, réparti entre pensionnés.{" "}
              <Cgi art="158-5" />.
            </li>
            <li>
              <strong>Rentes viagères à titre onéreux :</strong> part imposable de 70, 50, 40 ou
              30 % selon l’âge au premier versement. <Cgi art="158-6" />.
            </li>
            <li>
              <strong>Loyers :</strong> micro-foncier jusqu’à {formatEuros(rental.microCap)}, avec{" "}
              {rate(rental.microAllowance)} d’abattement. Au réel, le déficit reporté sur les autres
              revenus est celui de votre déclaration 2044 (4BC). <Cgi art="32 et 156" />.
            </li>
            <li>
              <strong>Placements et plus-values mobilières :</strong>{" "}
              {rate(investmentIncome.flatTax)} par défaut,{" "}
              {rate(investmentIncome.lifeInsuranceFlatTax)} pour certaines assurances-vie. Avec la
              case 2OP, tout le foyer passe au barème et les dividendes ont{" "}
              {rate(investmentIncome.dividendAllowance)} d’abattement.{" "}
              <Cgi art="125-0 A, 158 et 200 A" />.
            </li>
          </ul>
        </LearnMore>

        <h3>2. Ce qui se déduit du revenu</h3>
        <p>
          On retire ensuite les pensions alimentaires versées, l’épargne retraite, la part de CSG
          déductible et l’abattement des personnes âgées ou invalides. Il reste le revenu imposable.
        </p>
        <LearnMore
          sur="les déductions"
          bofip={[
            ["pensions alimentaires", 2022],
            ["épargne retraite", 1124],
            ["personnes âgées ou invalides", 2036],
          ]}
        >
          <ul>
            <li>
              <strong>CSG déductible :</strong> celle de l’an dernier (6DE) et, avec l’option 2OP,{" "}
              {rate(ps.deductibleCsg)} des placements déjà prélevés par votre banque (2BH, 2DF).
            </li>
            <li>
              <strong>Ordre :</strong> CSG déductible, pensions aux enfants majeurs, autres
              pensions, déductions diverses, monuments historiques, puis épargne retraite. Chacune
              est limitée au revenu restant.
            </li>
            <li>
              <strong>Pensions alimentaires :</strong> au plus{" "}
              {formatEuros(p.marriedChildAllowance)} par enfant majeur. Celles fixées par un
              jugement d’avant 2006 sont majorées de 25 %. <Cgi art="156 et 196 B" />.
            </li>
            <li>
              <strong>Épargne retraite :</strong> déduite dans la limite du plafond de votre avis
              d’impôt (6PS à 6PU), que les conjoints peuvent mettre en commun (6QR). Sans plafond
              saisi, rien n’est déduit. Une personne qui vient de s’installer en France (6QW)
              dispose de quatre fois le plafond de l’année. Le détail du calcul affiche aussi le
              nouveau plafond ouvert par vos revenus : 10 % du revenu d’activité, entre{" "}
              {formatEuros(p.retirementSavings.min)} et {formatEuros(p.retirementSavings.max)}.{" "}
              <Cgi art="163 quatervicies" />.
            </li>
            <li>
              <strong>Plus de 65 ans ou invalidité :</strong>{" "}
              {formatEuros(p.seniorAllowance.amount * 2)} par personne jusqu’à{" "}
              {formatEuros(p.seniorAllowance.doubleAllowanceIncome)} de revenu net global, puis{" "}
              {formatEuros(p.seniorAllowance.amount)} jusqu’à{" "}
              {formatEuros(p.seniorAllowance.singleAllowanceIncome)}. <Cgi art="157 bis" />.
            </li>
          </ul>
        </LearnMore>

        <h3>3. Le nombre de parts</h3>
        <p>
          Une personne seule compte pour une part, un couple marié ou pacsé pour deux. Les deux
          premiers enfants ajoutent une demi-part chacun, les suivants une part entière. L’économie
          obtenue grâce aux enfants a un maximum.
        </p>
        <LearnMore
          sur="les parts et leur plafond"
          bofip={[
            ["calcul des parts", 2235],
            ["plafonnement", 2494],
          ]}
        >
          <ul>
            <li>
              <strong>Plafond général :</strong> {formatEuros(p.halfShareCap)} par demi-part. Parent
              isolé (case T) : {formatEuros(p.singleParentCap)} pour la première part d’enfant.{" "}
              <Cgi art="194, 195 et 197" />.
            </li>
            <li>
              <strong>Demi-part de la case L :</strong> plafond de {formatEuros(p.halfShareCapBoxL)}
              .
            </li>
            <li>
              <strong>Compléments :</strong> {formatEuros(p.disabilityTopUp)} pour les demi-parts
              d’invalidité ou d’ancien combattant, {formatEuros(p.widowTopUp)} pour un veuf ou une
              veuve avec une personne à charge.
            </li>
            <li>
              <strong>Résidence alternée :</strong> les parts des enfants sont divisées par deux.
            </li>
          </ul>
        </LearnMore>

        <h3>4. Le barème et la décote</h3>
        <p>
          Le revenu imposable est divisé par le nombre de parts, puis découpé en tranches. Seule la
          partie qui dépasse un seuil est imposée au taux de la tranche. On multiplie ensuite par le
          nombre de parts. Si l’impôt obtenu est faible, la décote le réduit encore.
        </p>
        <LearnMore
          sur="le barème, la décote et les arrondis"
          bofip={[
            ["barème", 2491],
            ["décote", 2495],
            ["revenus exceptionnels", 4620],
            ["taux effectif", 4616],
          ]}
        >
          <ul>
            <li>
              <strong>Décote :</strong> {formatEuros(p.lowIncomeDiscount.single)} pour une personne
              seule ou {formatEuros(p.lowIncomeDiscount.couple)} pour un couple, moins{" "}
              {rate(p.lowIncomeDiscount.rate)} de l’impôt brut. <Cgi art="197" />.
            </li>
            <li>
              <strong>Outre-mer :</strong> l’impôt brut baisse de {rate(p.overseas.I.rate)} en
              Guadeloupe, en Martinique et à La Réunion (au plus {formatEuros(p.overseas.I.cap)}),
              de {rate(p.overseas.G.rate)} en Guyane et à Mayotte (au plus{" "}
              {formatEuros(p.overseas.G.cap)}). Cette baisse passe avant la décote.
            </li>
            <li>
              <strong>Revenus exceptionnels (0XX) :</strong> système du quotient, avec un
              coefficient de 4. <Cgi art="163-0 A" />.
            </li>
            <li>
              <strong>Revenus étrangers exonérés (8TI) :</strong> méthode du taux effectif.{" "}
              <Cgi art="197 C" />.
            </li>
            <li>
              <strong>Arrondis :</strong> à l’euro le plus proche, aux mêmes étapes que le programme
              de l’administration.
            </li>
          </ul>
        </LearnMore>

        <h3>5. Les réductions d’impôt</h3>
        <p>
          Elles diminuent l’impôt, au mieux jusqu’à zéro : ce qui dépasse n’est pas remboursé. On y
          trouve les dons, l’hébergement en maison de retraite médicalisée ou les locations
          Loc’Avantages.
        </p>
        <LearnMore
          sur="les réductions"
          bofip={[
            ["dons", 5873],
            ["hébergement et dépendance", 526],
          ]}
        >
          <ul>
            <li>
              <strong>Aide aux personnes en difficulté :</strong> {rate(p.donations75.rate)} des
              dons, jusqu’à {formatEuros(p.donations75.cap)}. Le reste passe à{" "}
              {rate(re.publicInterestDonations.rate)}. <Cgi art="200" />.
            </li>
            <li>
              <strong>Autres dons :</strong> {rate(re.publicInterestDonations.rate)}, dans la limite
              de {rate(re.publicInterestDonations.incomeShareCap)} du revenu imposable. L’excédent
              se reporte cinq ans.
            </li>
            <li>
              <strong>Hébergement d’une personne dépendante :</strong> {rate(re.nursingHome.rate)},
              jusqu’à {formatEuros(re.nursingHome.cap)} de dépenses par personne.{" "}
              <Cgi art="199 quindecies" />.
            </li>
            <li>
              <strong>Prestation compensatoire :</strong> {rate(re.compensatoryAllowance.rate)},
              jusqu’à {formatEuros(re.compensatoryAllowance.cap)}. <Cgi art="199 octodecies" />.
            </li>
            <li>
              <strong>Rente-survie et épargne handicap :</strong> {rate(re.survivorAnnuity.rate)},
              jusqu’à {formatEuros(re.survivorAnnuity.cap)} plus{" "}
              {formatEuros(re.survivorAnnuity.increase)} par enfant. <Cgi art="199 septies" />.
            </li>
            <li>
              <strong>Loc’Avantages :</strong> de 15 à 65 % des loyers selon la convention.{" "}
              <Cgi art="199 tricies" />.
            </li>
          </ul>
        </LearnMore>

        <h3>6. Les crédits d’impôt</h3>
        <p>
          Ils sont remboursés, même si vous ne payez pas d’impôt. Les plus courants concernent
          l’aide à domicile, la garde des enfants de moins de 6 ans et les cotisations syndicales.
        </p>
        <LearnMore
          sur="les crédits"
          bofip={[
            ["emploi à domicile", 3968],
            ["garde d’enfants", 865],
            ["cotisations syndicales", 1605],
            ["plafond global", 7249],
          ]}
        >
          <ul>
            <li>
              <strong>Emploi à domicile :</strong> {rate(cr.homeHelp.rate)} des dépenses nettes des
              aides, jusqu’à {formatEuros(cr.homeHelp.cap)}, plus{" "}
              {formatEuros(cr.homeHelp.increase)} par enfant ou par membre du foyer de 65 ans et
              plus, dans la limite de {formatEuros(cr.homeHelp.increasedCap)}. Plafonds plus élevés
              la première année ({formatEuros(cr.homeHelp.firstYearCap)}) et en cas d’invalidité (
              {formatEuros(cr.homeHelp.disabilityCap)}). <Cgi art="199 sexdecies" />.
            </li>
            <li>
              <strong>Garde d’enfants :</strong> {rate(cr.childcare.rate)}, jusqu’à{" "}
              {formatEuros(cr.childcare.perChildCap)} de dépenses par enfant.{" "}
              <Cgi art="200 quater B" />.
            </li>
            <li>
              <strong>Cotisations syndicales :</strong> {rate(cr.unionDues.rate)}, dans la limite de{" "}
              {rate(cr.unionDues.incomeLimit)} des salaires et pensions. <Cgi art="199 quater C" />.
            </li>
            <li>
              <strong>Plafond global :</strong> l’emploi à domicile, la garde d’enfants et
              Loc’Avantages ne peuvent dépasser {formatEuros(p.taxBreaksCap)} d’avantage à eux
              trois. <Cgi art="200-0 A" />.
            </li>
          </ul>
        </LearnMore>

        <h3>7. Ce qui reste à payer</h3>
        <p>
          On ajoute l’impôt à taux fixe sur les placements et, pour les hauts revenus, deux
          contributions. Puis on retire ce que vous avez déjà versé, dont le prélèvement à la
          source. Les prélèvements sociaux sur les loyers, les plus-values et les rentes sont
          affichés à part.
        </p>
        <LearnMore
          sur="les hauts revenus, les prélèvements sociaux et les seuils"
          bofip={[
            ["prélèvement à la source", 11247],
            ["contribution exceptionnelle", 7804],
            ["contribution différentielle", 15093],
          ]}
        >
          <ul>
            <li>
              <strong>Contribution exceptionnelle (CEHR) :</strong> {rate(hr.taxBands[0][2])} du
              revenu fiscal de référence au-delà de {formatEuros(hr.threshold)}, puis{" "}
              {rate(hr.taxBands[1][2])} au-delà de {formatEuros(hr.taxBands[1][0])}. Ces seuils
              doublent pour un couple. <Cgi art="223 sexies" />.
            </li>
            <li>
              <strong>Contribution différentielle (CDHR) :</strong> à partir du même seuil, elle
              complète l’impôt pour qu’il atteigne {rate(hr.minimum.rate)} du revenu, avec une
              entrée progressive jusqu’à {formatEuros(hr.minimum.taperEnd)}. <Cgi art="224" />.
            </li>
            <li>
              <strong>Loyers :</strong> {rate(ps.csgCrds + ps.solidarity)}, soit {rate(ps.csgCrds)}{" "}
              de CSG et CRDS et {rate(ps.solidarity)} de prélèvement de solidarité.
            </li>
            <li>
              <strong>Plus-values mobilières et rentes viagères :</strong>{" "}
              {rate(ps.investmentCsgCrds + ps.solidarity)}, soit {rate(ps.investmentCsgCrds)} et{" "}
              {rate(ps.solidarity)}. La CSG sur ces revenus a augmenté de 1,4 point :{" "}
              <SourceLink vers="secu2026">
                loi de financement de la Sécurité sociale pour 2026, art. 12
              </SourceLink>
              . Les loyers n’ont pas changé.
            </li>
            <li>
              <strong>Intérêts, dividendes et assurance-vie :</strong> votre banque prélève en
              général ces {rate(ps.investmentCsgCrds + ps.solidarity)} elle-même. Si vous remplissez
              les cases 2BH, 2CG, 2DF ou 2DG, nous les ajoutons sur la part qu’elles ne couvrent
              pas.
            </li>
            <li>
              <strong>Petits montants :</strong> un impôt de moins de{" "}
              {formatEuros(p.collectionThreshold)} avant crédits, ou des prélèvements sociaux de
              moins de {formatEuros(p.collectionThreshold)}, ne sont pas réclamés.{" "}
              <Cgi art="1657" />.
            </li>
            <li>
              <strong>Revenu fiscal de référence :</strong> revenu imposable, plus les revenus taxés
              à taux fixe, l’abattement de 40 % sur les dividendes, l’épargne retraite déduite et
              les heures supplémentaires exonérées. <Cgi art="1417" />.
            </li>
            <li>
              <strong>Taux de prélèvement à la source :</strong> celui du foyer, avant réductions et
              crédits. <Cgi art="204 H" />.
            </li>
          </ul>
        </LearnMore>
      </section>

      <section id="montants">
        <h2>Les montants utilisés</h2>
        <p>
          Ce tableau est rempli par le calcul lui-même. Il montre donc toujours les chiffres
          réellement appliqués.
        </p>
        <div className="tableau">
          <table>
            <thead>
              <tr>
                <th scope="col">Montant</th>
                <th scope="col">2026</th>
                <th scope="col">2027</th>
              </tr>
            </thead>
            <tbody>
              {AMOUNT_BOXES.map(([name, a, b, source, deduit]) => (
                <tr key={name + b}>
                  <th scope="row">
                    {name}
                    <small>
                      {source}
                      {deduit && (
                        <>
                          . <em>À confirmer</em>
                        </>
                      )}
                    </small>
                  </th>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {p.provisional && (
        <section id="a-confirmer">
          <h2>Ce qui peut encore changer</h2>
          <p>
            À la date de cette page, la loi de finances pour 2027 est votée, mais nous n’avons pas
            encore pu vérifier sa publication au Journal officiel. Le Conseil constitutionnel
            l’examine et peut en retirer des articles. Nous corrigerons le calcul s’il le faut.
          </p>
          <p>
            Deux points sont moins sûrs que les autres. Certains montants ne sont pas écrits dans la
            loi : nous les avons augmentés comme la première tranche. Et le nouveau maximum de{" "}
            {formatEuros(p.pensions.retirementPensionCap)} pour l’abattement des retraites repose
            sur notre lecture du texte.
          </p>
          <LearnMore sur="notre lecture de l’abattement des retraites">
            <p>
              L’article 7 fixe un maximum de {formatEuros(p.pensions.retirementPensionCap)} par
              foyer pour les pensions de retraite. Quand un foyer reçoit aussi d’autres pensions,
              par exemple d’invalidité, nous appliquons ce maximum à la seule part des retraites
              dans l’abattement de chacun. Le plafond général de {formatEuros(p.pensions.cap)} reste
              valable pour l’ensemble.
            </p>
            <p>
              Les retraités sans impôt à payer sur leurs revenus 2025 gardent l’ancien calcul, avec
              la case prévue dans le dossier. L’administration n’a pas encore publié son programme
              pour 2027 : nous comparerons dès que ce sera possible.
            </p>
          </LearnMore>
        </section>
      )}

      <section id="limites">
        <h2>Ce que nous ne calculons pas</h2>
        <p>
          Si vous êtes dans l’un de ces cas, l’impôt affiché sera incomplet ou faux. Utilisez plutôt
          le <SourceLink vers="simulator">simulateur officiel</SourceLink> ou demandez à votre
          centre des impôts.
        </p>
        <ul>
          <li>
            <strong>Indépendants :</strong> micro-entreprise, bénéfices industriels, commerciaux,
            non commerciaux ou agricoles.
          </li>
          <li>
            <strong>Location meublée,</strong> même occasionnelle.
          </li>
          <li>
            <strong>Investissements qui réduisent l’impôt :</strong> Pinel, Denormandie, outre-mer,
            parts de PME, Sofica.
          </li>
          <li>
            <strong>Revenus étrangers :</strong> la plupart des crédits d’impôt prévus par les
            conventions fiscales.
          </li>
          <li>
            <strong>Cryptoactifs, vente d’un bien immobilier</strong> et impôt sur la fortune
            immobilière.
          </li>
          <li>
            <strong>Décès du conjoint dans l’année.</strong>
          </li>
        </ul>
        <LearnMore sur="les limites techniques">
          <ul>
            <li>
              <strong>Hauts revenus :</strong> la contribution exceptionnelle peut baisser quand le
              revenu dépasse d’au moins moitié la moyenne des deux années précédentes. Nous ne
              connaissons pas ces revenus : nous l’affichons sans cette baisse. L’acompte de
              contribution différentielle versé en décembre n’est pas déduit non plus.
            </li>
            <li>
              <strong>Plus-values :</strong> pas d’abattement pour durée de détention sur 3VG.
            </li>
            <li>
              <strong>Pensions alimentaires :</strong> plafond doublé pour un enfant marié ou chargé
              de famille non géré.
            </li>
            <li>
              <strong>Équipement du logement :</strong> bornes de recharge et équipements d’aide aux
              personnes non repris.
            </li>
            <li>
              <strong>Champs libres :</strong> « Autres revenus », « Autres réductions » et « Autres
              crédits » sont comptés tels que vous les saisissez, sans contrôle ni plafond.
            </li>
          </ul>
        </LearnMore>
      </section>

      <section id="verification">
        <h2>Comment nous vérifions</h2>
        <p>
          Les 26 et 27 décembre 2026, nous avons comparé notre calcul au simulateur officiel sur 224
          foyers inventés : salariés, familles, retraités, propriétaires, épargnants, hauts revenus.
          Pour 115 d’entre eux, les cases et les montants ont été tirés au hasard. Avec les règles
          de 2026, l’impôt net est le même à l’euro près dans les 224 cas.
        </p>
        <p>
          Cette comparaison n’est pas encore possible avec les règles de 2027. Nous la referons
          quand le simulateur officiel les appliquera. Elle ne couvre pas toutes les situations :
          une erreur reste possible.
        </p>
        <LearnMore sur="cette comparaison">
          <p>
            Pour chaque foyer, six résultats sont comparés : nombre de parts, revenu imposable,
            revenu fiscal de référence, impôt avant crédits, impôt net et taux de prélèvement à la
            source. L’impôt net est rapproché après retrait de l’acompte 2CK. Pour 161 d’entre eux,
            nous comparons aussi les prélèvements sociaux, les contributions sur les hauts revenus
            et le reste à payer. Ces foyers sont recalculés à chaque modification du programme.
          </p>
          <p>
            Le tirage au hasard a révélé quelques écarts, dans des cas rares. Nous les avons
            corrigés avant de recommencer avec de nouveaux foyers. Nous avons écarté les dossiers
            que le simulateur officiel refuse, par exemple avec des revenus exceptionnels (0XX) ou
            des revenus étrangers exonérés (8TI). Ces deux règles suivent la loi, sans avoir pu être
            comparées.
          </p>
        </LearnMore>
        {contact && (
          <p>
            Un montant vous semble faux ? Écrivez à <a href={`mailto:${contact}`}>{contact}</a>,
            sans joindre de document fiscal. Nous vérifions et corrigeons si besoin.
          </p>
        )}
      </section>

      <section id="sources">
        <h2>Les sources officielles</h2>
        <p>
          Dans les volets « En savoir plus », chaque article cité mène à son texte. Le code et les
          commentaires en ligne peuvent encore décrire les règles de 2026 : pour 2027, nous suivons
          la loi votée.
        </p>
        <h3>Les textes</h3>
        <ul>
          <li>
            <SourceLink vers="law">Loi de finances pour 2027</SourceLink>, texte n° 413 adopté le
            18 décembre 2026, Assemblée nationale. Articles 2 (barème et plafonds), 3 (scolarité) et
            7 (retraites)
          </li>
          <li>
            <SourceLink vers="law2026">Loi de finances pour 2026</SourceLink>, n° 2026-103 du
            19 février 2026, article 28 (dons à 75 %)
          </li>
          <li>
            <SourceLink vers="secu2026">
              Loi de financement de la Sécurité sociale pour 2026
            </SourceLink>
            , n° 2025-1403 du 30 décembre 2025, article 12 (CSG sur les placements)
          </li>
          <li>
            <SourceLink vers="cgi">Code général des impôts</SourceLink> (CGI), Légifrance
          </li>
          <li>
            <SourceLink vers="css">Code de la sécurité sociale</SourceLink>, article L136-6 (CSG sur
            les revenus du patrimoine)
          </li>
        </ul>
        <h3>Les explications et outils de l’administration</h3>
        <ul>
          <li>
            <SourceLink vers="bofip">Bulletin officiel des finances publiques</SourceLink> (BOFiP),
            commentaires de chaque règle
          </li>
          <li>
            <SourceLink vers="brochure">Brochure pratique de l’impôt sur le revenu 2026</SourceLink>
            , Direction générale des finances publiques
          </li>
          <li>
            <SourceLink vers="code">Programme de calcul de l’impôt</SourceLink>, version des revenus
            2025
          </li>
          <li>
            <SourceLink vers="simulator">Simulateur officiel</SourceLink>, impots.gouv.fr
          </li>
        </ul>
      </section>
    </LegalPage>
  );
}
