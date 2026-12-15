"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ANNEES, DEFICITS_RCM, GARDE, GARDE_ALTERNEE, LIGNES_PENSIONS, LIGNES_PER, LIGNES_SALAIRES, LOC_ANCIENS, LOC_NOUVEAUX,
  RENTES, RENTES_CI, REPORTS_DONS, RESIDENCES, SITUATIONS, SYNDICATS, codesLigne, lire, parametres,
  type Saisie, type Validation, type Valeur,
} from "@/lib/fiscal/formulaire";
import { Aide, Case, Choix, FournisseurSaisie, Grille, Montant, Paire, Section, SousSection } from "./champs";
import { ONGLET } from "@/components/nav-membre";

const MEMBRES = ["déclarant 1", "déclarant 2", "1re pers. à charge", "2e pers. à charge"];
const AGES = ["moins de 50 ans", "50 à 59 ans", "60 à 69 ans", "70 ans et plus"];

export function Formulaire({ valeurs, changer, validation, base }: {
  valeurs: Saisie;
  changer: (code: string, v: Valeur) => void;
  validation: Validation;
  base?: Saisie;
}) {
  const t = validation.textes;
  const ref = useRef<HTMLFormElement>(null);

  // À l'ouverture, une rubrique qui contient des montants, une case cochée ou une modification s'ouvre d'elle-même.
  useEffect(() => {
    for (const d of ref.current?.querySelectorAll("details") ?? []) {
      if (d.open) continue;
      d.open = [...d.querySelectorAll<HTMLInputElement>("input[inputmode]")].some((i) => lire(i.value) > 0)
        || d.querySelector("input[type=checkbox]:checked, .modifie") !== null;
    }
  }, []);

  return (
    <FournisseurSaisie value={{ valeurs, changer, validation, base }}>
      <form ref={ref} noValidate autoComplete="off" onSubmit={(e) => e.preventDefault()}>
        <Section num={1} titre="État civil" ouvert>
          <Choix code="situation" label="Situation de famille" options={Object.entries(SITUATIONS).map(([k, l]) => [k, `${k} — ${l}`])} />
          <Choix code="residence" label="Lieu de résidence" options={Object.entries(RESIDENCES)} />
          <Paire label="Années de naissance" annee champs={[["0DA", "Déclarant 1"], ["0DB", "Déclarant 2"]]} />
          <Aide>Facultatives : elles ouvrent l&apos;abattement des personnes âgées (65 ans et plus) et les cases W et S.</Aide>
          <Case code="0BT">Parent isolé vivant seul avec ses enfants ou des personnes invalides à charge</Case>
          <Aide>{t["0BT"]}</Aide>

          <span className="label">Personnes à charge</span>
          <Montant code="0CF" entier>Enfants mineurs ou handicapés à charge</Montant>
          <Montant code="0CG" entier>dont titulaires de la carte d&apos;invalidité</Montant>
          <Montant code="0CH" entier>Enfants en résidence alternée</Montant>
          <Montant code="0CI" entier>dont titulaires de la carte d&apos;invalidité</Montant>
          <Montant code="0CR" entier>Autres personnes invalides vivant sous votre toit</Montant>
          <Montant code="0DJ" entier>Enfants majeurs célibataires rattachés</Montant>
          <Montant code="0DN" entier>Personnes rattachées au titre d&apos;enfants mariés ou chargés de famille</Montant>

          <SousSection titre="Demi-parts supplémentaires">
            <Case code="0AL">L — Vivant seul, a élevé seul un enfant pendant au moins cinq ans</Case>
            <Case code="0AN">N — Ne vivait pas seul au 1<sup>er</sup> janvier</Case>
            <Case code="0AP">P — Déclarant 1 invalide (pension d&apos;au moins 40 % ou carte d&apos;invalidité)</Case>
            <Case code="0AF">F — Déclarant 2 invalide</Case>
            <Case code="0AW">W — Personne seule de plus de 74 ans, ancien combattant ou assimilé</Case>
            <Case code="0AS">S — Couple dont un membre de plus de 74 ans est ancien combattant</Case>
            <Case code="0AG">G — Pension de veuve de guerre</Case>
            <Aide>Les cases sans objet pour la situation choisie sont désactivées.</Aide>
          </SousSection>
        </Section>

        <Section num={2} titre="Traitements et salaires" ouvert>
          <Grille lignes={LIGNES_SALAIRES.map(([cle, lib, type]) => [lib, codesLigne(cle), type])} colonnes={MEMBRES} />
          <Aide>Montants nets imposables. L&apos;abattement de 10 % est appliqué à chaque personne, sauf si ses frais réels sont plus élevés. Les colonnes des personnes à charge s&apos;ouvrent quand le foyer en compte.</Aide>
          <Montant code="autresRevenus">Autres revenus nets imposables (hors formulaire officiel)</Montant>
        </Section>

        <Section num={3} titre="Pensions, retraites, rentes">
          <Grille lignes={LIGNES_PENSIONS.map(([cle, lib]) => [lib, codesLigne(cle)])} colonnes={MEMBRES} />
          <Aide>{t.pensions}</Aide>
          <span className="label">Rentes viagères à titre onéreux : total du foyer, selon l&apos;âge d&apos;entrée en jouissance</span>
          <Grille lignes={[["Rentes", RENTES], ["Rentes de source étrangère avec crédit d'impôt égal à l'impôt français", RENTES_CI]]} colonnes={AGES} />
        </Section>

        <Section num={4} titre="Capitaux mobiliers et plus-values">
          <Montant code="2DC">Revenus des actions et parts (dividendes)</Montant>
          <Montant code="2FU">Dividendes des titres non cotés détenus dans un PEA ou un PEA-PME</Montant>
          <Montant code="2TR">Intérêts et autres produits de placement à revenu fixe</Montant>
          <Montant code="2TS">Autres revenus distribués et assimilés</Montant>
          <SousSection titre="Autres produits de placement">
            <Montant code="2GO">Revenus de structures soumises hors de France à un régime fiscal privilégié</Montant>
            <Montant code="2TT">Intérêts des prêts participatifs et des minibons</Montant>
            <Montant code="2TQ">Intérêts des obligations remboursables en actions détenues dans un PEA-PME</Montant>
            <Montant code="2TZ">Produits des plans d&apos;épargne retraite, sortie en capital</Montant>
          </SousSection>
          <SousSection titre="Assurance-vie et contrats de capitalisation">
            <span className="label sous-titre">Contrats de plus de 8 ans</span>
            <Montant code="2DH">Versements avant le 27.9.2017 : produits soumis au prélèvement libératoire de 7,5 %</Montant>
            <Montant code="2CH">Versements avant le 27.9.2017 : autres produits</Montant>
            <Montant code="2VV">Versements depuis le 27.9.2017 : produits imposables à 7,5 %</Montant>
            <Montant code="2WW">Versements depuis le 27.9.2017 : produits imposables à 12,8 %</Montant>
            <span className="label sous-titre">Contrats de moins de 8 ans</span>
            <Montant code="2XX">Versements avant le 27.9.2017 : produits soumis au prélèvement libératoire</Montant>
            <Montant code="2YY">Versements avant le 27.9.2017 : autres produits</Montant>
            <Montant code="2ZZ">Versements depuis le 27.9.2017</Montant>
            <span className="label sous-titre">Gains de cession de bons et contrats</span>
            <Montant code="2VM">Versements avant le 27.9.2017 : gains soumis au prélèvement libératoire</Montant>
            <Montant code="2VN">Versements avant le 27.9.2017 : autres gains</Montant>
            <Montant code="2VO">Versements depuis le 27.9.2017 : gains imposables à 7,5 %</Montant>
            <Montant code="2VP">Versements depuis le 27.9.2017 : gains imposables à 12,8 %</Montant>
            <Aide>Abattement de 4 600 € (9 200 € pour un couple marié ou pacsé) sur les produits des contrats de plus de 8 ans. La répartition entre 7,5 % et 12,8 % figure sur l&apos;imprimé fiscal unique de l&apos;assureur.</Aide>
          </SousSection>
          <SousSection titre="Plus-values de cession de valeurs mobilières">
            <Montant code="3VG">Plus-value sans application d&apos;abattement</Montant>
            <Aide>Gain net, après imputation des moins-values de l&apos;année et des années antérieures (formulaire 2074).</Aide>
          </SousSection>
          <Case code="2OP">Option pour le barème progressif de l&apos;ensemble des revenus et gains</Case>
          <Aide>Par défaut : prélèvement forfaitaire unique de 12,8 % (7,5 % pour 2VV et 2VO). L&apos;option vaut pour tous les revenus et plus-values du foyer : les dividendes sont abattus de 40 %, les frais et déficits se déduisent.</Aide>
          <Montant code="2CK">Prélèvement forfaitaire non libératoire déjà versé</Montant>
          <SousSection titre="Frais, déficits, crédits">
            <Montant code="2CA">Frais et charges déductibles</Montant>
            <span className="label">Déficits des années antérieures non encore déduits</span>
            <Grille lignes={[["Déficit restant", DEFICITS_RCM]]} colonnes={validation.entetesDeficitsRcm} />
            <Montant code="2AB">Crédits d&apos;impôt sur valeurs étrangères</Montant>
            <Montant code="2DM">Impatriés : revenus perçus à l&apos;étranger exonérés (abattement de 50 %)</Montant>
            <Aide>Frais et déficits ne se déduisent qu&apos;avec l&apos;option pour le barème ; sans elle, les déficits restent reportables, six ans au plus.</Aide>
          </SousSection>
        </Section>

        <Section num={5} titre="Revenus fonciers">
          <span className="label sous-titre">Micro-foncier</span>
          <Montant code="4BE">Recettes brutes, sans aucun abattement</Montant>
          <Montant code="4BK">dont recettes de source étrangère ouvrant droit à un crédit d&apos;impôt égal à l&apos;impôt français</Montant>
          <Montant code="4EB">Recettes brutes exonérées, retenues pour le taux effectif</Montant>
          <span className="label sous-titre">Régime réel (résultats de la déclaration 2044)</span>
          <Montant code="4BA">Revenus fonciers imposables</Montant>
          <Montant code="4BL">dont revenus de source étrangère ouvrant droit à un crédit d&apos;impôt égal à l&apos;impôt français</Montant>
          <Montant code="4EA">Revenus fonciers exonérés, retenus pour le taux effectif</Montant>
          <Montant code="4BB">Déficit imputable sur les revenus fonciers</Montant>
          <Montant code="4BC">Déficit imputable sur le revenu global</Montant>
          <Montant code="4BD">Déficits antérieurs non encore imputés</Montant>
          <Aide>{t.foncier}</Aide>
        </Section>

        <Section num={6} titre="Revenus exceptionnels ou différés">
          <Montant code="0XX">Montant total des revenus à imposer suivant le système du quotient</Montant>
          <Aide>Revenus nets imposables, taxés selon le système du quotient 4 : l&apos;impôt dû sur le quart de ces revenus est multiplié par quatre.</Aide>
        </Section>

        <Section num={7} titre="Charges déductibles">
          <Montant code="6DE">CSG déductible calculée sur les revenus du patrimoine</Montant>
          <Paire label="Pensions alimentaires versées à des enfants majeurs, décision de justice définitive avant 2006" champs={[["6GI", <>1<sup>er</sup> enfant</>], ["6GJ", <>2<sup>e</sup> enfant</>]]} />
          <Paire label="Autres pensions alimentaires versées à des enfants majeurs" champs={[["6EL", <>1<sup>er</sup> enfant</>], ["6EM", <>2<sup>e</sup> enfant</>]]} />
          <Montant code="6GP">Autres pensions alimentaires, décision de justice définitive avant 2006</Montant>
          <Montant code="6GU">Autres pensions alimentaires</Montant>
          <Aide>{t.charges}</Aide>
          <Montant code="6DG">Charges foncières des monuments historiques</Montant>
          <Montant code="6DD">Déductions diverses</Montant>
          <span className="label">Épargne retraite : PER, PERP, Préfon, Corem, CGOS et assimilés</span>
          <Grille lignes={LIGNES_PER} colonnes={["déclarant 1", "déclarant 2", "pers. à charge"]} />
          <Case code="6QR">Bénéficier du plafond non utilisé de votre conjoint</Case>
          <Aide>{t.per}</Aide>
        </Section>

        <Section num={8} titre="Réductions et crédits d'impôt">
          <SousSection titre="Dons">
            <Montant code="7UD">Dons aux organismes d&apos;aide aux personnes en difficulté</Montant>
            <Montant code="7VA">Dons aux mêmes organismes établis dans l&apos;Union européenne</Montant>
            <Montant code="7UQ">{t["l-7UQ"]}</Montant>
            <Montant code="7UF">Dons aux œuvres d&apos;intérêt général et d&apos;utilité publique</Montant>
            <Montant code="7VC">Dons aux mêmes organismes établis dans l&apos;Union européenne</Montant>
            <Montant code="7UH">Dons et cotisations aux partis politiques</Montant>
            <span className="label">Excédents de dons des années précédentes, non encore utilisés</span>
            <Grille lignes={[["Montant restant à reporter", REPORTS_DONS]]} colonnes={validation.entetesReports} />
            <Aide>{t.dons}</Aide>
          </SousSection>
          <SousSection titre="Cotisations syndicales">
            <Grille lignes={[["Cotisations versées", SYNDICATS]]} colonnes={["déclarant 1", "déclarant 2", "pers. à charge"]} />
            <Aide>Crédit de 66 %, dans la limite de 1 % des salaires et pensions de chacun. Rien n&apos;est retenu pour qui déduit ses frais réels.</Aide>
          </SousSection>
          <SousSection titre="Emploi à domicile, hébergement en établissement">
            <Montant code="7DB">Sommes versées pour l&apos;emploi d&apos;un salarié à domicile</Montant>
            <Montant code="7DR">Aides perçues pour cet emploi (APA, PCH, CESU préfinancé…)</Montant>
            <Montant code="7DL" entier>Nombre d&apos;ascendants de plus de 65 ans bénéficiaires de l&apos;APA</Montant>
            <Case code="7DQ">Vous employez directement un salarié à domicile pour la première fois cette année</Case>
            <Case code="7DG">Vous, votre conjoint ou une personne à charge êtes invalide (carte d&apos;invalidité ou mention « invalidité »)</Case>
            <Aide>Plafond de 12 000 € majoré de 1 500 € par enfant à charge et par membre du foyer de 65 ans ou plus, sans dépasser 15 000 €. La première année : 15 000 € et 18 000 €. En cas d&apos;invalidité : 20 000 €.</Aide>
            <Paire label="Dépendance : frais d'hébergement en établissement" champs={[["7CD", <>1<sup>re</sup> personne</>], ["7CE", <>2<sup>e</sup> personne</>]]} />
          </SousSection>
          <SousSection titre="Enfants : garde, scolarité">
            <span className="label">Frais de garde des enfants de moins de 6 ans, nets des aides</span>
            <Grille lignes={[["Enfant à charge", GARDE], ["Enfant en résidence alternée", GARDE_ALTERNEE]]} colonnes={["1er enfant", "2e enfant", "3e enfant"]} />
            <span className="label">Enfants poursuivant des études : nombre</span>
            <Grille
              lignes={[["Collège", ["7EA", "7EB"], "entier"], ["Lycée", ["7EC", "7ED"], "entier"], ["Enseignement supérieur", ["7EF", "7EG"], "entier"]]}
              colonnes={["à charge", "en résidence alternée"]}
            />
            <Montant code="7GZ">Primes des contrats de rente-survie et d&apos;épargne handicap</Montant>
          </SousSection>
          <SousSection titre="Prestation compensatoire">
            <Montant code="7WN">{t["l-7WN"]}</Montant>
            <Montant code="7WO">Montant total décidé par le jugement ou la convention</Montant>
            <Montant code="7WM">Capital versé en substitution d&apos;une rente</Montant>
            <Montant code="7WP">{t["l-7WP"]}</Montant>
            <Aide>Réduction de 25 % des sommes versées, dans la limite de 30 500 € décidés.</Aide>
          </SousSection>
          <SousSection titre="Loc'Avantages">
            <Grille
              lignes={[["Conventions enregistrées jusqu'au 31.12.2025", LOC_ANCIENS], ["Conventions enregistrées à partir du 1.1.2026", LOC_NOUVEAUX]]}
              colonnes={["intermédiaire 15 %", "intermédiaire 20 %", "sociale 35 %", "sociale 40 %", "très sociale 65 %"]}
            />
            <Aide>Loyers bruts des logements conventionnés avec l&apos;ANAH. Le taux le plus élevé de chaque catégorie s&apos;applique avec une intermédiation locative.</Aide>
          </SousSection>
          <SousSection titre="Travaux de prévention des risques technologiques">
            <Montant code="7WL">Dans l&apos;habitation principale</Montant>
            <Montant code="7WR">Dans des logements donnés en location</Montant>
            <Aide>Crédit de 40 %. Pour l&apos;habitation principale, dépenses retenues jusqu&apos;à 20 000 € sur plusieurs années.</Aide>
          </SousSection>
          <Montant code="autresReductions">Autres réductions d&apos;impôt, montant calculé (hors formulaire)</Montant>
          <Montant code="autresCredits">Autres crédits d&apos;impôt, montant calculé (hors formulaire)</Montant>
        </Section>

        <Section num={9} titre="Divers et prélèvement à la source">
          <Montant code="8TI">Revenus de source étrangère exonérés, retenus pour le taux effectif (hors salaires et pensions)</Montant>
          <Montant code="8HV">Prélèvement à la source déjà payé (retenues et acomptes)</Montant>
          <Grille
            lignes={[["Acomptes de prélèvements sociaux payés", ["8HX", "8IX"]], ["Régularisations de prélèvements sociaux obtenues", ["8HZ", "8IZ"]]]}
            colonnes={["déclarant 1", "déclarant 2"]}
          />
          <Montant code="8EA">Avance de réductions et crédits perçue en janvier</Montant>
        </Section>
      </form>
    </FournisseurSaisie>
  );
}

// Ligne de tête du formulaire : millésime et statut des paramètres
// Une année = une saison, avec son dossier et ses comparaisons (`chemin` : la page à ouvrir pour chacune).
export function Saisons({ annee, chemin }: { annee: string; chemin: string }) {
  return (
    <nav aria-label="Années" className="-mx-2.5 mt-2 flex gap-1">
      {ANNEES.map((a) => (
        <Link key={a} href={`${chemin}?saison=${a}`} aria-current={a === annee ? "page" : undefined} className={ONGLET}>
          Impôt {a}
        </Link>
      ))}
    </nav>
  );
}

export function EnteteAnnee({ annee }: { annee: string }) {
  const p = parametres(annee);
  return (
    <span className="text-[15px] text-muted">
      Impôt {annee} sur les revenus {p.revenus}
      {p.provisoire && <> · <span className="text-accent">paramètres provisoires</span></>}
    </span>
  );
}
