import { Fragment } from "react";
import type { Metadata } from "next";
import { PageLegale } from "@/features/legal/components/legal-page";
import { eur, valider, vierge, type Saisie } from "@/features/tax-form/model";
import { PARAMETRES } from "@/features/tax-engine/parameters";
import { vendeur } from "@/config/seller";
import { ARTICLES, SOURCES } from "@/features/methodology/sources";

export const metadata: Metadata = {
  title: "Comment on calcule",
  description: "Les règles suivies par Limpidia, leurs sources officielles, et pourquoi le simulateur des impôts peut afficher un autre montant.",
};

const MISE_A_JOUR = "27 décembre 2026";

const avant = PARAMETRES[2026], p = PARAMETRES[2027];
const taux = (x: number) => `${(x * 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`;
const deux = (a: number, b: number) => `${eur(a)} / ${eur(b)}`;

// Calculés par le moteur à l'affichage : ils ne peuvent pas être en retard sur lui
const impot = (s: Saisie, annee: string) => eur(valider({ ...vierge(), ...s, annee }).resultat?.impotNet ?? 0);
const EXEMPLES: [string, Saisie][] = [
  [`Personne seule, salaire de ${eur(42000)}`, { "0DA": "1985", "1AJ": "42000" }],
  [`Couple, deux enfants, salaires de ${eur(35000)} et ${eur(25000)}`, { situation: "M", "0DA": "1985", "0DB": "1985", "0CF": "2", "1AJ": "35000", "1BJ": "25000" }],
  [`Personne seule de 71 ans, retraite de ${eur(30000)}`, { "0DA": "1955", "1AS": "30000" }],
];

// Libellé, 2026, 2027, source du montant 2027, déduit par nous faute de chiffre dans la loi
const MONTANTS: [string, string, string, string, boolean?][] = [
  ...p.bareme.slice(1).map(([bas, , t], i): [string, string, string, string] => [`Début de la tranche à ${taux(t)}`, eur(avant.bareme[i + 1][0]), eur(bas), "Loi 2027, art. 2"]),
  ["Avantage maximal par demi-part", eur(avant.plafondDemiPart), eur(p.plafondDemiPart), "Loi 2027, art. 2"],
  ["Avantage maximal du parent isolé, premier enfant", eur(avant.plafondParentIsole), eur(p.plafondParentIsole), "Loi 2027, art. 2"],
  ["Décote, personne seule / couple", deux(avant.decote.seul, avant.decote.couple), deux(p.decote.seul, p.decote.couple), "Loi 2027, art. 2"],
  ["Abattement de 10 % sur les salaires, minimum / maximum", deux(avant.abattement.min, avant.abattement.max), deux(p.abattement.min, p.abattement.max), "Indexé comme la première tranche", true],
  ["Abattement de 10 % sur les pensions, minimum / maximum", deux(avant.pensions.min, avant.pensions.plafond), deux(p.pensions.min, p.pensions.plafond), "Indexé comme la première tranche", true],
  ["Dont maximum pour les pensions de retraite", "Aucun", eur(p.pensions.plafondRetraites), "Loi 2027, art. 7, selon notre lecture", true],
  ["Abattement des plus de 65 ans ou invalides", eur(avant.abattementPersonnesAgees.montant), eur(p.abattementPersonnesAgees.montant), "Indexé comme la première tranche", true],
  ["Déduction maximale par enfant majeur aidé ou marié", eur(avant.abattementEnfantMarie), eur(p.abattementEnfantMarie), "Loi 2027, art. 2"],
  ["Nouveau plafond d’épargne retraite, minimum / maximum", deux(avant.epargneRetraite.min, avant.epargneRetraite.max), deux(p.epargneRetraite.min, p.epargneRetraite.max), "10 % du plafond de la Sécurité sociale 2026"],
  ["Dons à 75 %, montant maximal", `${eur(avant.dons75.plafond)}, puis ${eur(avant.dons75.plafondFinAnnee)} en fin d’année`, eur(p.dons75.plafond), "Loi de finances pour 2026, art. 28"],
  ["Enfant au collège / au lycée / dans le supérieur", [avant.reductions.scolarite.college, avant.reductions.scolarite.lycee, avant.reductions.scolarite.superieur].map(eur).join(" / "), "Supprimé", "Loi 2027, art. 3"],
];

// bofip : commentaires de l'administration sur ces règles, [sujet, numéro de page au Bulletin officiel]
function EnSavoirPlus({ sur, bofip, children }: { sur: string; bofip?: [string, number][]; children: React.ReactNode }) {
  return (
    <details className="precisions">
      <summary>En savoir plus sur {sur}</summary>
      {children}
      {bofip && <p>Commentaires de l’administration : {bofip.map(([sujet, page], i) => <Fragment key={page}>{i > 0 && ", "}<a href={`https://bofip.impots.gouv.fr/bofip/${page}-PGP.html`} target="_blank" rel="noreferrer">{sujet}</a></Fragment>)}.</p>}
    </details>
  );
}

// « 158-5 » (paragraphe 5) mène à l'article 158, « 200-0 A » est un article à part entière
function Cgi({ art }: { art: string }) {
  return <>CGI, art. {art.split(/(, | et )/).map((a, i) => (i % 2 ? a
    : <a key={a} href={`https://www.legifrance.gouv.fr/codes/article_lc/${ARTICLES[a] ?? ARTICLES[a.replace(/-\d$/, "")]}`} target="_blank" rel="noreferrer">{a.replaceAll(" ", " ")}</a>))}</>;
}

function Lien({ vers, children }: { vers: keyof typeof SOURCES; children: React.ReactNode }) {
  return <a href={SOURCES[vers]} target="_blank" rel="noreferrer">{children}</a>;
}

export default function CommentOnCalcule() {
  const { contact } = vendeur;
  const { credits: cr, reductions: re, prelevementsSociaux: ps, rcm, foncier, hautsRevenus: hr } = p;
  return (
    <PageLegale titre="Comment on calcule">
      <p className="chapo">Limpidia estime votre impôt {p.revenus + 1}, celui de vos revenus {p.revenus}, à partir de ce que vous saisissez et des textes officiels. Cette page dit quelles règles nous suivons, d’où viennent les chiffres et ce que le calcul ne couvre pas.</p>
      <p className="date">Mise à jour le {MISE_A_JOUR}</p>

      <section id="valeur">
        <h2>Ce que vaut le résultat</h2>
        <p>C’est une estimation. Seule l’administration fixe le montant que vous devez, dans votre avis d’impôt. Limpidia n’a aucun lien avec elle et ne donne pas de conseil fiscal personnalisé.</p>
        <p>Le résultat dépend aussi de vos réponses : un montant oublié ou mis dans la mauvaise case change l’impôt. Relisez toujours votre déclaration avant de la signer.</p>
      </section>

      {p.officielEnRetard && (
        <section id="simulateur-officiel">
          <h2>Pourquoi le simulateur des impôts affiche un autre montant</h2>
          <p>Le <Lien vers="simulateur">simulateur officiel 2027</Lien> est en ligne, mais il calcule encore avec les règles de 2026. L’administration l’a ouvert en avance pour les très hauts revenus, et annonce qu’il pourra changer après le vote de la loi de finances. Limpidia applique déjà la loi votée le 18 décembre 2026.</p>
          <div className="tableau">
            <table>
              <caption>Impôt sur le revenu, pour les mêmes réponses</caption>
              <thead><tr><th scope="col">Situation</th><th scope="col">Règles de 2026</th><th scope="col">Règles de 2027</th></tr></thead>
              <tbody>{EXEMPLES.map(([nom, s]) => <tr key={nom}><th scope="row">{nom}</th><td>{impot(s, "2026")}</td><td>{impot(s, "2027")}</td></tr>)}</tbody>
            </table>
          </div>
          <p>Les salariés paient souvent un peu moins, car les tranches montent. Beaucoup de retraités paient plus, car leur abattement de 10 % baisse.</p>
          <EnSavoirPlus sur="les autres écarts possibles">
            <p><strong>Dividendes, intérêts et assurance-vie.</strong> Le simulateur officiel ajoute {taux(ps.csgCrdsMobiliers + ps.solidarite)} de prélèvements sociaux tant que les cases 2BH et 2CG restent vides. En général, votre banque les a déjà retenus : nous ne les comptons donc pas. Vous pouvez aussi remplir ces cases dans votre dossier : les deux soldes concordent alors.</p>
            <p><strong>Impôt net.</strong> Le simulateur officiel retire l’acompte de 12,8 % déjà payé sur vos placements (case 2CK) avant d’afficher l’impôt net. Nous le retirons après, dans le reste à payer.</p>
            <p><strong>Revenus étrangers.</strong> Il refuse les salaires, pensions ou loyers étrangers ouvrant droit à un crédit d’impôt tant que leur total n’est pas inscrit en 8TK. Limpidia reporte ce total pour vous.</p>
          </EnSavoirPlus>
        </section>
      )}

      <section id="etapes">
        <h2>Les étapes du calcul</h2>

        <h3>1. Vos revenus</h3>
        <p>On additionne les revenus du foyer. Les salaires sont réduits de 10 % pour les frais professionnels, ou de vos frais réels s’ils sont plus élevés. Les pensions ont aussi un abattement de 10 %, avec un maximum plus bas pour les retraites à partir de 2027.</p>
        <EnSavoirPlus sur="les revenus" bofip={[["salaires", 2382], ["pensions", 7458], ["rentes viagères", 369], ["micro-foncier", 3973], ["placements", 11224]]}>
          <ul>
            <li><strong>Salaires :</strong> abattement par personne, entre {eur(p.abattement.min)} et {eur(p.abattement.max)}. Les heures supplémentaires sont exonérées jusqu’à {eur(p.salaires.heuresSupExonerees)}, la prime de partage de la valeur jusqu’à {eur(p.salaires.ppvExoneree)} ou {eur(p.salaires.ppvExoneree * 2)}. <Cgi art="81, 81 quater et 83" />.</li>
            <li><strong>Pensions :</strong> au moins {eur(p.pensions.min)} par pensionné, au plus {eur(p.pensions.plafond)} par foyer, réparti entre pensionnés. <Cgi art="158-5" />.</li>
            <li><strong>Rentes viagères à titre onéreux :</strong> part imposable de 70, 50, 40 ou 30 % selon l’âge au premier versement. <Cgi art="158-6" />.</li>
            <li><strong>Loyers :</strong> micro-foncier jusqu’à {eur(foncier.microPlafond)}, avec {taux(foncier.microAbattement)} d’abattement. Au réel, le déficit reporté sur les autres revenus est celui de votre déclaration 2044 (4BC). <Cgi art="32 et 156" />.</li>
            <li><strong>Placements et plus-values mobilières :</strong> {taux(rcm.pfu)} par défaut, {taux(rcm.pfuAssuranceVie)} pour certaines assurances-vie. Avec la case 2OP, tout le foyer passe au barème et les dividendes ont {taux(rcm.abattementDividendes)} d’abattement. <Cgi art="125-0 A, 158 et 200 A" />.</li>
          </ul>
        </EnSavoirPlus>

        <h3>2. Ce qui se déduit du revenu</h3>
        <p>On retire ensuite les pensions alimentaires versées, l’épargne retraite, la part de CSG déductible et l’abattement des personnes âgées ou invalides. Il reste le revenu imposable.</p>
        <EnSavoirPlus sur="les déductions" bofip={[["pensions alimentaires", 2022], ["épargne retraite", 1124], ["personnes âgées ou invalides", 2036]]}>
          <ul>
            <li><strong>CSG déductible :</strong> celle de l’an dernier (6DE) et, avec l’option 2OP, {taux(ps.csgDeductible)} des placements déjà prélevés par votre banque (2BH, 2DF).</li>
            <li><strong>Ordre :</strong> CSG déductible, pensions aux enfants majeurs, autres pensions, déductions diverses, monuments historiques, puis épargne retraite. Chacune est limitée au revenu restant.</li>
            <li><strong>Pensions alimentaires :</strong> au plus {eur(p.abattementEnfantMarie)} par enfant majeur. Celles fixées par un jugement d’avant 2006 sont majorées de 25 %. <Cgi art="156 et 196 B" />.</li>
            <li><strong>Épargne retraite :</strong> déduite dans la limite du plafond de votre avis d’impôt (6PS à 6PU), que les conjoints peuvent mettre en commun (6QR). Sans plafond saisi, rien n’est déduit. Une personne qui vient de s’installer en France (6QW) dispose de quatre fois le plafond de l’année. Le détail du calcul affiche aussi le nouveau plafond ouvert par vos revenus : 10 % du revenu d’activité, entre {eur(p.epargneRetraite.min)} et {eur(p.epargneRetraite.max)}. <Cgi art="163 quatervicies" />.</li>
            <li><strong>Plus de 65 ans ou invalidité :</strong> {eur(p.abattementPersonnesAgees.montant * 2)} par personne jusqu’à {eur(p.abattementPersonnesAgees.revenuDouble)} de revenu net global, puis {eur(p.abattementPersonnesAgees.montant)} jusqu’à {eur(p.abattementPersonnesAgees.revenuSimple)}. <Cgi art="157 bis" />.</li>
          </ul>
        </EnSavoirPlus>

        <h3>3. Le nombre de parts</h3>
        <p>Une personne seule compte pour une part, un couple marié ou pacsé pour deux. Les deux premiers enfants ajoutent une demi-part chacun, les suivants une part entière. L’économie obtenue grâce aux enfants a un maximum.</p>
        <EnSavoirPlus sur="les parts et leur plafond" bofip={[["calcul des parts", 2235], ["plafonnement", 2494]]}>
          <ul>
            <li><strong>Plafond général :</strong> {eur(p.plafondDemiPart)} par demi-part. Parent isolé (case T) : {eur(p.plafondParentIsole)} pour la première part d’enfant. <Cgi art="194, 195 et 197" />.</li>
            <li><strong>Demi-part de la case L :</strong> plafond de {eur(p.plafondDemiPartL)}.</li>
            <li><strong>Compléments :</strong> {eur(p.complementInvalidite)} pour les demi-parts d’invalidité ou d’ancien combattant, {eur(p.complementVeuf)} pour un veuf ou une veuve avec une personne à charge.</li>
            <li><strong>Résidence alternée :</strong> les parts des enfants sont divisées par deux.</li>
          </ul>
        </EnSavoirPlus>

        <h3>4. Le barème et la décote</h3>
        <p>Le revenu imposable est divisé par le nombre de parts, puis découpé en tranches. Seule la partie qui dépasse un seuil est imposée au taux de la tranche. On multiplie ensuite par le nombre de parts. Si l’impôt obtenu est faible, la décote le réduit encore.</p>
        <EnSavoirPlus sur="le barème, la décote et les arrondis" bofip={[["barème", 2491], ["décote", 2495], ["revenus exceptionnels", 4620], ["taux effectif", 4616]]}>
          <ul>
            <li><strong>Décote :</strong> {eur(p.decote.seul)} pour une personne seule ou {eur(p.decote.couple)} pour un couple, moins {taux(p.decote.taux)} de l’impôt brut. <Cgi art="197" />.</li>
            <li><strong>Outre-mer :</strong> l’impôt brut baisse de {taux(p.outreMer.I.taux)} en Guadeloupe, en Martinique et à La Réunion (au plus {eur(p.outreMer.I.plafond)}), de {taux(p.outreMer.G.taux)} en Guyane et à Mayotte (au plus {eur(p.outreMer.G.plafond)}). Cette baisse passe avant la décote.</li>
            <li><strong>Revenus exceptionnels (0XX) :</strong> système du quotient, avec un coefficient de 4. <Cgi art="163-0 A" />.</li>
            <li><strong>Revenus étrangers exonérés (8TI) :</strong> méthode du taux effectif. <Cgi art="197 C" />.</li>
            <li><strong>Arrondis :</strong> à l’euro le plus proche, aux mêmes étapes que le programme de l’administration.</li>
          </ul>
        </EnSavoirPlus>

        <h3>5. Les réductions d’impôt</h3>
        <p>Elles diminuent l’impôt, au mieux jusqu’à zéro : ce qui dépasse n’est pas remboursé. On y trouve les dons, l’hébergement en maison de retraite médicalisée ou les locations Loc’Avantages.</p>
        <EnSavoirPlus sur="les réductions" bofip={[["dons", 5873], ["hébergement et dépendance", 526]]}>
          <ul>
            <li><strong>Aide aux personnes en difficulté :</strong> {taux(p.dons75.taux)} des dons, jusqu’à {eur(p.dons75.plafond)}. Le reste passe à {taux(re.donsInteretGeneral.taux)}. <Cgi art="200" />.</li>
            <li><strong>Autres dons :</strong> {taux(re.donsInteretGeneral.taux)}, dans la limite de {taux(re.donsInteretGeneral.plafondRevenu)} du revenu imposable. L’excédent se reporte cinq ans.</li>
            <li><strong>Hébergement d’une personne dépendante :</strong> {taux(re.hebergement.taux)}, jusqu’à {eur(re.hebergement.plafond)} de dépenses par personne. <Cgi art="199 quindecies" />.</li>
            <li><strong>Prestation compensatoire :</strong> {taux(re.prestationCompensatoire.taux)}, jusqu’à {eur(re.prestationCompensatoire.plafond)}. <Cgi art="199 octodecies" />.</li>
            <li><strong>Rente-survie et épargne handicap :</strong> {taux(re.renteSurvie.taux)}, jusqu’à {eur(re.renteSurvie.plafond)} plus {eur(re.renteSurvie.majoration)} par enfant. <Cgi art="199 septies" />.</li>
            <li><strong>Loc’Avantages :</strong> de 15 à 65 % des loyers selon la convention. <Cgi art="199 tricies" />.</li>
          </ul>
        </EnSavoirPlus>

        <h3>6. Les crédits d’impôt</h3>
        <p>Ils sont remboursés, même si vous ne payez pas d’impôt. Les plus courants concernent l’aide à domicile, la garde des enfants de moins de 6 ans et les cotisations syndicales.</p>
        <EnSavoirPlus sur="les crédits" bofip={[["emploi à domicile", 3968], ["garde d’enfants", 865], ["cotisations syndicales", 1605], ["plafond global", 7249]]}>
          <ul>
            <li><strong>Emploi à domicile :</strong> {taux(cr.emploiDomicile.taux)} des dépenses nettes des aides, jusqu’à {eur(cr.emploiDomicile.plafond)}, plus {eur(cr.emploiDomicile.majoration)} par enfant ou par membre du foyer de 65 ans et plus, dans la limite de {eur(cr.emploiDomicile.plafondMajore)}. Plafonds plus élevés la première année ({eur(cr.emploiDomicile.plafondPremiereAnnee)}) et en cas d’invalidité ({eur(cr.emploiDomicile.plafondInvalidite)}). <Cgi art="199 sexdecies" />.</li>
            <li><strong>Garde d’enfants :</strong> {taux(cr.gardeEnfants.taux)}, jusqu’à {eur(cr.gardeEnfants.plafondParEnfant)} de dépenses par enfant. <Cgi art="200 quater B" />.</li>
            <li><strong>Cotisations syndicales :</strong> {taux(cr.syndicats.taux)}, dans la limite de {taux(cr.syndicats.limiteRevenus)} des salaires et pensions. <Cgi art="199 quater C" />.</li>
            <li><strong>Plafond global :</strong> l’emploi à domicile, la garde d’enfants et Loc’Avantages ne peuvent dépasser {eur(p.plafondNiches)} d’avantage à eux trois. <Cgi art="200-0 A" />.</li>
          </ul>
        </EnSavoirPlus>

        <h3>7. Ce qui reste à payer</h3>
        <p>On ajoute l’impôt à taux fixe sur les placements et, pour les hauts revenus, deux contributions. Puis on retire ce que vous avez déjà versé, dont le prélèvement à la source. Les prélèvements sociaux sur les loyers, les plus-values et les rentes sont affichés à part.</p>
        <EnSavoirPlus sur="les hauts revenus, les prélèvements sociaux et les seuils" bofip={[["prélèvement à la source", 11247], ["contribution exceptionnelle", 7804], ["contribution différentielle", 15093]]}>
          <ul>
            <li><strong>Contribution exceptionnelle (CEHR) :</strong> {taux(hr.tranches[0][2])} du revenu fiscal de référence au-delà de {eur(hr.seuil)}, puis {taux(hr.tranches[1][2])} au-delà de {eur(hr.tranches[1][0])}. Ces seuils doublent pour un couple. <Cgi art="223 sexies" />.</li>
            <li><strong>Contribution différentielle (CDHR) :</strong> à partir du même seuil, elle complète l’impôt pour qu’il atteigne {taux(hr.minimum.taux)} du revenu, avec une entrée progressive jusqu’à {eur(hr.minimum.finDecote)}. <Cgi art="224" />.</li>
            <li><strong>Loyers :</strong> {taux(ps.csgCrds + ps.solidarite)}, soit {taux(ps.csgCrds)} de CSG et CRDS et {taux(ps.solidarite)} de prélèvement de solidarité.</li>
            <li><strong>Plus-values mobilières et rentes viagères :</strong> {taux(ps.csgCrdsMobiliers + ps.solidarite)}, soit {taux(ps.csgCrdsMobiliers)} et {taux(ps.solidarite)}. La CSG sur ces revenus a augmenté de 1,4 point : <Lien vers="secu2026">loi de financement de la Sécurité sociale pour 2026, art. 12</Lien>. Les loyers n’ont pas changé.</li>
            <li><strong>Intérêts, dividendes et assurance-vie :</strong> votre banque prélève en général ces {taux(ps.csgCrdsMobiliers + ps.solidarite)} elle-même. Si vous remplissez les cases 2BH, 2CG, 2DF ou 2DG, nous les ajoutons sur la part qu’elles ne couvrent pas.</li>
            <li><strong>Petits montants :</strong> un impôt de moins de {eur(p.seuilRecouvrement)} avant crédits, ou des prélèvements sociaux de moins de {eur(p.seuilRecouvrement)}, ne sont pas réclamés. <Cgi art="1657" />.</li>
            <li><strong>Revenu fiscal de référence :</strong> revenu imposable, plus les revenus taxés à taux fixe, l’abattement de 40 % sur les dividendes, l’épargne retraite déduite et les heures supplémentaires exonérées. <Cgi art="1417" />.</li>
            <li><strong>Taux de prélèvement à la source :</strong> celui du foyer, avant réductions et crédits. <Cgi art="204 H" />.</li>
          </ul>
        </EnSavoirPlus>
      </section>

      <section id="montants">
        <h2>Les montants utilisés</h2>
        <p>Ce tableau est rempli par le calcul lui-même. Il montre donc toujours les chiffres réellement appliqués.</p>
        <div className="tableau">
          <table>
            <thead><tr><th scope="col">Montant</th><th scope="col">2026</th><th scope="col">2027</th></tr></thead>
            <tbody>
              {MONTANTS.map(([nom, a, b, source, deduit]) => (
                <tr key={nom + b}><th scope="row">{nom}<small>{source}{deduit && <>. <em>À confirmer</em></>}</small></th><td>{a}</td><td>{b}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {p.provisoire && (
        <section id="a-confirmer">
          <h2>Ce qui peut encore changer</h2>
          <p>À la date de cette page, la loi de finances pour 2027 est votée, mais nous n’avons pas encore pu vérifier sa publication au Journal officiel. Le Conseil constitutionnel l’examine et peut en retirer des articles. Nous corrigerons le calcul s’il le faut.</p>
          <p>Deux points sont moins sûrs que les autres. Certains montants ne sont pas écrits dans la loi : nous les avons augmentés comme la première tranche. Et le nouveau maximum de {eur(p.pensions.plafondRetraites)} pour l’abattement des retraites repose sur notre lecture du texte.</p>
          <EnSavoirPlus sur="notre lecture de l’abattement des retraites">
            <p>L’article 7 fixe un maximum de {eur(p.pensions.plafondRetraites)} par foyer pour les pensions de retraite. Quand un foyer reçoit aussi d’autres pensions, par exemple d’invalidité, nous appliquons ce maximum à la seule part des retraites dans l’abattement de chacun. Le plafond général de {eur(p.pensions.plafond)} reste valable pour l’ensemble.</p>
            <p>Les retraités sans impôt à payer sur leurs revenus 2025 gardent l’ancien calcul, avec la case prévue dans le dossier. L’administration n’a pas encore publié son programme pour 2027 : nous comparerons dès que ce sera possible.</p>
          </EnSavoirPlus>
        </section>
      )}

      <section id="limites">
        <h2>Ce que nous ne calculons pas</h2>
        <p>Si vous êtes dans l’un de ces cas, l’impôt affiché sera incomplet ou faux. Utilisez plutôt le <Lien vers="simulateur">simulateur officiel</Lien> ou demandez à votre centre des impôts.</p>
        <ul>
          <li><strong>Indépendants :</strong> micro-entreprise, bénéfices industriels, commerciaux, non commerciaux ou agricoles.</li>
          <li><strong>Location meublée,</strong> même occasionnelle.</li>
          <li><strong>Investissements qui réduisent l’impôt :</strong> Pinel, Denormandie, outre-mer, parts de PME, Sofica.</li>
          <li><strong>Revenus étrangers :</strong> la plupart des crédits d’impôt prévus par les conventions fiscales.</li>
          <li><strong>Cryptoactifs, vente d’un bien immobilier</strong> et impôt sur la fortune immobilière.</li>
          <li><strong>Décès du conjoint dans l’année.</strong></li>
        </ul>
        <EnSavoirPlus sur="les limites techniques">
          <ul>
            <li><strong>Hauts revenus :</strong> la contribution exceptionnelle peut baisser quand le revenu dépasse d’au moins moitié la moyenne des deux années précédentes. Nous ne connaissons pas ces revenus : nous l’affichons sans cette baisse. L’acompte de contribution différentielle versé en décembre n’est pas déduit non plus.</li>
            <li><strong>Plus-values :</strong> pas d’abattement pour durée de détention sur 3VG.</li>
            <li><strong>Pensions alimentaires :</strong> plafond doublé pour un enfant marié ou chargé de famille non géré.</li>
            <li><strong>Équipement du logement :</strong> bornes de recharge et équipements d’aide aux personnes non repris.</li>
            <li><strong>Champs libres :</strong> « Autres revenus », « Autres réductions » et « Autres crédits » sont comptés tels que vous les saisissez, sans contrôle ni plafond.</li>
          </ul>
        </EnSavoirPlus>
      </section>

      <section id="verification">
        <h2>Comment nous vérifions</h2>
        <p>Les 26 et 27 décembre 2026, nous avons comparé notre calcul au simulateur officiel sur 224 foyers inventés : salariés, familles, retraités, propriétaires, épargnants, hauts revenus. Pour 115 d’entre eux, les cases et les montants ont été tirés au hasard. Avec les règles de 2026, l’impôt net est le même à l’euro près dans les 224 cas.</p>
        <p>Cette comparaison n’est pas encore possible avec les règles de 2027. Nous la referons quand le simulateur officiel les appliquera. Elle ne couvre pas toutes les situations : une erreur reste possible.</p>
        <EnSavoirPlus sur="cette comparaison">
          <p>Pour chaque foyer, six résultats sont comparés : nombre de parts, revenu imposable, revenu fiscal de référence, impôt avant crédits, impôt net et taux de prélèvement à la source. L’impôt net est rapproché après retrait de l’acompte 2CK. Pour 161 d’entre eux, nous comparons aussi les prélèvements sociaux, les contributions sur les hauts revenus et le reste à payer. Ces foyers sont recalculés à chaque modification du programme.</p>
          <p>Le tirage au hasard a révélé quelques écarts, dans des cas rares. Nous les avons corrigés avant de recommencer avec de nouveaux foyers. Nous avons écarté les dossiers que le simulateur officiel refuse, par exemple avec des revenus exceptionnels (0XX) ou des revenus étrangers exonérés (8TI). Ces deux règles suivent la loi, sans avoir pu être comparées.</p>
        </EnSavoirPlus>
        {contact && <p>Un montant vous semble faux ? Écrivez à <a href={`mailto:${contact}`}>{contact}</a>, sans joindre de document fiscal. Nous vérifions et corrigeons si besoin.</p>}
      </section>

      <section id="sources">
        <h2>Les sources officielles</h2>
        <p>Dans les volets « En savoir plus », chaque article cité mène à son texte. Le code et les commentaires en ligne peuvent encore décrire les règles de 2026 : pour 2027, nous suivons la loi votée.</p>
        <h3>Les textes</h3>
        <ul>
          <li><Lien vers="loi">Loi de finances pour 2027</Lien>, texte n° 413 adopté le 18 décembre 2026, Assemblée nationale. Articles 2 (barème et plafonds), 3 (scolarité) et 7 (retraites)</li>
          <li><Lien vers="loi2026">Loi de finances pour 2026</Lien>, n° 2026-103 du 19 février 2026, article 28 (dons à 75 %)</li>
          <li><Lien vers="secu2026">Loi de financement de la Sécurité sociale pour 2026</Lien>, n° 2025-1403 du 30 décembre 2025, article 12 (CSG sur les placements)</li>
          <li><Lien vers="cgi">Code général des impôts</Lien> (CGI), Légifrance</li>
          <li><Lien vers="css">Code de la sécurité sociale</Lien>, article L136-6 (CSG sur les revenus du patrimoine)</li>
        </ul>
        <h3>Les explications et outils de l’administration</h3>
        <ul>
          <li><Lien vers="bofip">Bulletin officiel des finances publiques</Lien> (BOFiP), commentaires de chaque règle</li>
          <li><Lien vers="brochure">Brochure pratique de l’impôt sur le revenu 2026</Lien>, Direction générale des finances publiques</li>
          <li><Lien vers="code">Programme de calcul de l’impôt</Lien>, version des revenus 2025</li>
          <li><Lien vers="simulateur">Simulateur officiel</Lien>, impots.gouv.fr</li>
        </ul>
      </section>
    </PageLegale>
  );
}
