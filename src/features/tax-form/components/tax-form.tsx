"use client";
import { useEffect, useMemo, useRef, useState } from "react";

import { WanderingMascot } from "@/features/mascot/components/mascot";
import {
  RESIDENCES,
  FAMILY_STATUSES,
  parseAmount,
  type Answers,
  type AnswerValue,
} from "@/features/tax-form/answers";
import {
  INVESTMENT_LOSS_BOXES,
  PENSION_END_BOXES,
  CHILDCARE_BOXES,
  SHARED_CHILDCARE_BOXES,
  OLD_LEASE_BOXES,
  NEW_LEASE_BOXES,
  LIFE_INSURANCE_LOSS_BOXES,
  LOAN_LOSS_BOXES,
  ANNUITY_BOXES,
  ANNUITY_CREDIT_BOXES,
  DONATION_CARRY_BOXES,
  UNION_DUES_BOXES,
} from "@/features/tax-form/boxes";
import { explanations } from "@/features/tax-form/explanations";
import {
  PAYMENT_ROWS,
  PENSION_ROWS,
  RETIREMENT_ROWS,
  WAGE_ROWS,
  DEPENDANT_BIRTH_YEARS,
  rowCodes,
} from "@/features/tax-form/grid-rows";
import { type Validation } from "@/features/tax-form/validation";

import {
  Alerte,
  CheckboxField,
  Choices,
  TaxFormProvider,
  Grid,
  AmountBox,
  FieldPair,
  Section,
  SubSection,
} from "./fields";

const MEMBERS = ["déclarant 1", "déclarant 2", "1re pers. à charge", "2e pers. à charge"];
const ORDINALS = ["1er", "2e", "3e", "4e", "5e", "6e"];
const AGES = ["moins de 50 ans", "50 à 59 ans", "60 à 69 ans", "70 ans et plus"];

export function TaxForm({
  values,
  onChange,
  validation,
  base,
}: {
  values: Answers;
  onChange: (code: string, v: AnswerValue) => void;
  validation: Validation;
  base?: Answers;
}) {
  const t = validation.texts;
  const ref = useRef<HTMLFormElement>(null);

  // À l'ouverture, une rubrique qui contient des montants, une case cochée ou une modification s'ouvre d'elle-même.
  useEffect(() => {
    for (const d of ref.current?.querySelectorAll("details") ?? []) {
      if (d.open) continue;
      d.open =
        [...d.querySelectorAll<HTMLInputElement>("input[inputmode]")].some(
          (i) => parseAmount(i.value) > 0,
        ) || d.querySelector("input[type=checkbox]:checked, .modifie") !== null;
    }
  }, []);

  const texts = useMemo(() => explanations(validation.p), [validation.p]);
  const [explainedCode, setExpliquee] = useState<string | null>(null);
  const callMascot = (code: string) => setExpliquee((c) => (c === code ? null : code));

  // La bulle reste le temps de lire : elle se ferme quand on touche autre chose que sa case
  useEffect(() => {
    const form = ref.current;
    if (!explainedCode || !form) return;
    const doux = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    form
      .querySelector("[data-speech-bubble]")
      ?.scrollIntoView({ block: "nearest", behavior: doux ? "smooth" : "instant" });
    const row = form
      .querySelector("[data-mascot-target][aria-expanded=true]")
      ?.closest(".avec-aide");
    const zone = row?.closest(".champ, .grille") ?? row;
    const dehors = (e: PointerEvent) => {
      const target = e.target as Element;
      if (!zone?.contains(target) && !target.closest("[data-mascot-target]")) setExpliquee(null);
    };
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [explainedCode]);

  // Une année de naissance par personne à charge déclarée
  const birthYears = (formatNumber: string) =>
    DEPENDANT_BIRTH_YEARS.filter(([n]) => n === formatNumber).map(([, label, codes]) => {
      const utiles = codes.filter((c) => !validation.disabledBoxes.has(c));
      return (
        utiles.length > 0 && (
          <Grid
            key={formatNumber}
            headers={false}
            rows={[[label, utiles, "annee"]]}
            columns={ORDINALS.slice(0, Math.max(2, utiles.length))}
          />
        )
      );
    });

  return (
    <TaxFormProvider
      value={{ values, onChange, validation, base, explanations: texts, explainedCode, callMascot }}
    >
      <form
        ref={ref}
        noValidate
        autoComplete="off"
        onSubmit={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === "Escape") setExpliquee(null);
        }}
      >
        <WanderingMascot calledTo={explainedCode} />
        <Section num={1} title="État civil" isOpen>
          <Choices
            code="familyStatus"
            label="Situation de famille"
            options={Object.entries(FAMILY_STATUSES).map(([k, l]) => [k, `${k} — ${l}`])}
          />
          <Choices
            code="residence"
            label="Lieu de résidence"
            options={Object.entries(RESIDENCES)}
          />
          <FieldPair
            label="Années de naissance"
            isYear
            fields={[
              ["0DA", "Déclarant 1"],
              ["0DB", "Déclarant 2"],
            ]}
          />
          <CheckboxField code="0BT">
            Parent isolé vivant seul avec ses enfants ou des personnes invalides à charge
          </CheckboxField>
          <Alerte>{t["0BT"]}</Alerte>

          <span className="label">Personnes à charge</span>
          <AmountBox code="0CF" integer>
            Enfants mineurs ou handicapés à charge
          </AmountBox>
          {birthYears("0CF")}
          <AmountBox code="0CG" integer>
            dont titulaires de la carte d&apos;invalidité
          </AmountBox>
          {birthYears("0CG")}
          <AmountBox code="0CH" integer>
            Enfants en résidence alternée
          </AmountBox>
          {birthYears("0CH")}
          <AmountBox code="0CI" integer>
            dont titulaires de la carte d&apos;invalidité
          </AmountBox>
          {birthYears("0CI")}
          <AmountBox code="0CR" integer>
            Autres personnes invalides vivant sous votre toit
          </AmountBox>
          {birthYears("0CR")}
          <AmountBox code="0DJ" integer>
            Enfants majeurs célibataires rattachés
          </AmountBox>
          <AmountBox code="0DN" integer>
            Personnes rattachées au titre d&apos;enfants mariés ou chargés de famille
          </AmountBox>

          <SubSection title="Demi-parts supplémentaires">
            <CheckboxField code="0AL">
              L — Vivant seul, a élevé seul un enfant pendant au moins cinq ans
            </CheckboxField>
            <CheckboxField code="0AN">
              N — Ne vivait pas seul au 1<sup>er</sup> janvier
            </CheckboxField>
            <CheckboxField code="0AP">
              P — Déclarant 1 invalide (pension d&apos;au moins 40 % ou carte d&apos;invalidité)
            </CheckboxField>
            <CheckboxField code="0AF">F — Déclarant 2 invalide</CheckboxField>
            <CheckboxField code="0AW">
              W — Personne seule de plus de 74 ans, ancien combattant ou assimilé
            </CheckboxField>
            <CheckboxField code="0AS">
              S — Couple dont un membre de plus de 74 ans est ancien combattant
            </CheckboxField>
            <CheckboxField code="0AG">G — Pension de veuve de guerre</CheckboxField>
          </SubSection>
        </Section>

        <Section num={2} title="Traitements et salaires" isOpen>
          <Grid
            rows={WAGE_ROWS.map(([vaultKey, lib, type]) => [
              lib,
              rowCodes(vaultKey),
              type && "case",
            ])}
            columns={MEMBERS}
          />
          <AmountBox code="otherIncome">
            Autres revenus nets imposables (hors formulaire officiel)
          </AmountBox>
        </Section>

        <Section num={3} title="Pensions, retraites, rentes">
          <Grid
            rows={PENSION_ROWS.map(([vaultKey, lib]) => [lib, rowCodes(vaultKey)])}
            columns={MEMBERS}
          />
          <Grid
            headers={false}
            rows={[
              [
                `Ne perçoit plus ces pensions alimentaires ou étrangères en ${validation.p.incomeYear + 1}`,
                PENSION_END_BOXES,
                "case",
              ],
            ]}
            columns={MEMBERS}
          />
          <CheckboxField code="notTaxable2025">
            Retraité en 2025, sans impôt à payer sur les revenus 2025 (moins de 61 €)
          </CheckboxField>
          <span className="label">
            Rentes viagères à titre onéreux : total du foyer, selon l&apos;âge d&apos;entrée en
            jouissance
          </span>
          <Grid
            rows={[
              ["Rentes", ANNUITY_BOXES],
              [
                "Rentes de source étrangère avec crédit d'impôt égal à l'impôt français",
                ANNUITY_CREDIT_BOXES,
              ],
            ]}
            columns={AGES}
          />
        </Section>

        <Section num={4} title="Capitaux mobiliers et plus-values">
          <AmountBox code="2DC">Revenus des actions et parts (dividendes)</AmountBox>
          <AmountBox code="2FU">
            Dividendes des titres non cotés détenus dans un PEA ou un PEA-PME
          </AmountBox>
          <AmountBox code="2TR">Intérêts et autres produits de placement à revenu fixe</AmountBox>
          <AmountBox code="2TS">Autres revenus distribués et assimilés</AmountBox>
          <SubSection title="Autres produits de placement">
            <AmountBox code="2GO">
              Revenus de structures soumises hors de France à un régime fiscal privilégié
            </AmountBox>
            <AmountBox code="2TT">Intérêts des prêts participatifs et des minibons</AmountBox>
            <AmountBox code="2TQ">
              Intérêts des obligations remboursables en actions détenues dans un PEA-PME
            </AmountBox>
            <AmountBox code="2TZ">
              Produits des plans d&apos;épargne retraite, sortie en capital
            </AmountBox>
            <span className="label">
              Pertes sur prêts participatifs et minibons non encore déduites
            </span>
            <Grid
              rows={[["Perte restante", LOAN_LOSS_BOXES]]}
              columns={validation.loanLossHeaders}
            />
          </SubSection>
          <SubSection title="Assurance-vie et contrats de capitalisation">
            <span className="label sous-titre">Contrats de plus de 8 ans</span>
            <AmountBox code="2DH">
              Versements avant le 27.9.2017 : produits soumis au prélèvement libératoire de 7,5 %
            </AmountBox>
            <AmountBox code="2CH">Versements avant le 27.9.2017 : autres produits</AmountBox>
            <AmountBox code="2UU">
              Versements depuis le 27.9.2017 : total à répartir entre 2VV et 2WW
            </AmountBox>
            <AmountBox code="2VV">
              Versements depuis le 27.9.2017 : produits imposables à 7,5 %
            </AmountBox>
            <AmountBox code="2WW">
              Versements depuis le 27.9.2017 : produits imposables à 12,8 %
            </AmountBox>
            <span className="label sous-titre">Contrats de moins de 8 ans</span>
            <AmountBox code="2XX">
              Versements avant le 27.9.2017 : produits soumis au prélèvement libératoire
            </AmountBox>
            <AmountBox code="2YY">Versements avant le 27.9.2017 : autres produits</AmountBox>
            <AmountBox code="2ZZ">Versements depuis le 27.9.2017</AmountBox>
            <span className="label sous-titre">Gains de cession de bons et contrats</span>
            <AmountBox code="2VM">
              Versements avant le 27.9.2017 : gains soumis au prélèvement libératoire
            </AmountBox>
            <AmountBox code="2VN">Versements avant le 27.9.2017 : autres gains</AmountBox>
            <AmountBox code="2VO">
              Versements depuis le 27.9.2017 : gains imposables à 7,5 %
            </AmountBox>
            <AmountBox code="2VP">
              Versements depuis le 27.9.2017 : gains imposables à 12,8 %
            </AmountBox>
            <span className="label">Pertes de cession des années passées</span>
            <Grid
              rows={[["Perte restante", LIFE_INSURANCE_LOSS_BOXES]]}
              columns={validation.lifeInsuranceLossHeaders}
            />
          </SubSection>
          <SubSection title="Plus-values de cession de valeurs mobilières">
            <AmountBox code="3VG">Plus-value sans application d&apos;abattement</AmountBox>
            <AmountBox code="3VH">Moins-value de l&apos;année</AmountBox>
          </SubSection>
          <CheckboxField code="2OP">
            Option pour le barème progressif de l&apos;ensemble des revenus et gains
          </CheckboxField>
          <AmountBox code="2CK">Prélèvement forfaitaire non libératoire déjà versé</AmountBox>
          <SubSection title="Prélèvements sociaux déjà payés à la banque">
            <AmountBox code="2BH">
              Revenus ci-dessus déjà soumis aux prélèvements sociaux, avec CSG déductible
            </AmountBox>
            <AmountBox code="2CG">
              Revenus ci-dessus déjà soumis aux prélèvements sociaux, sans CSG déductible
            </AmountBox>
            <AmountBox code="2DF">
              Autres revenus déjà soumis aux prélèvements sociaux, avec CSG déductible
            </AmountBox>
            <AmountBox code="2DG">
              Revenus déjà soumis au seul prélèvement de solidarité de 7,5 %
            </AmountBox>
            <AmountBox code="2DI">
              Revenus soumis au seul prélèvement de solidarité, à soumettre à la CSG et à la CRDS
            </AmountBox>
            <Alerte>{t.socialLevies}</Alerte>
          </SubSection>
          <SubSection title="Frais, déficits, crédits">
            <AmountBox code="2CA">Frais et charges déductibles</AmountBox>
            <span className="label">Déficits des années antérieures non encore déduits</span>
            <Grid
              rows={[["Déficit restant", INVESTMENT_LOSS_BOXES]]}
              columns={validation.investmentLossHeaders}
            />
            <AmountBox code="2AB">Crédits d&apos;impôt sur valeurs étrangères</AmountBox>
            <AmountBox code="2DM">
              Impatriés : revenus perçus à l&apos;étranger exonérés (abattement de 50 %)
            </AmountBox>
          </SubSection>
        </Section>

        <Section num={5} title="Revenus fonciers">
          <span className="label sous-titre">Micro-foncier</span>
          <AmountBox code="4BE">Recettes brutes, sans aucun abattement</AmountBox>
          <AmountBox code="4BK">
            dont recettes de source étrangère ouvrant droit à un crédit d&apos;impôt égal à
            l&apos;impôt français
          </AmountBox>
          <AmountBox code="4EB">
            Recettes brutes exonérées, retenues pour le taux effectif
          </AmountBox>
          <span className="label sous-titre">Régime réel (résultats de la déclaration 2044)</span>
          <AmountBox code="4BA">Revenus fonciers imposables</AmountBox>
          <AmountBox code="4BL">
            dont revenus de source étrangère ouvrant droit à un crédit d&apos;impôt égal à
            l&apos;impôt français
          </AmountBox>
          <AmountBox code="4EA">Revenus fonciers exonérés, retenus pour le taux effectif</AmountBox>
          <AmountBox code="4BB">Déficit imputable sur les revenus fonciers</AmountBox>
          <AmountBox code="4BC">Déficit imputable sur le revenu global</AmountBox>
          <AmountBox code="4BD">Déficits antérieurs non encore imputés</AmountBox>
          <CheckboxField code="4BN">
            Vous ne percevez plus de revenus fonciers en {validation.p.incomeYear + 1}
          </CheckboxField>
        </Section>

        <Section num={6} title="Revenus exceptionnels ou différés">
          <AmountBox code="0XX">
            Montant total des revenus à imposer suivant le système du quotient
          </AmountBox>
        </Section>

        <Section num={7} title="Charges déductibles">
          <AmountBox code="6DE">CSG déductible calculée sur les revenus du patrimoine</AmountBox>
          <FieldPair
            label="Pensions alimentaires versées à des enfants majeurs, décision de justice définitive avant 2006"
            fields={[
              [
                "6GI",
                <>
                  1<sup>er</sup> enfant
                </>,
              ],
              [
                "6GJ",
                <>
                  2<sup>e</sup> enfant
                </>,
              ],
            ]}
          />
          <FieldPair
            label="Autres pensions alimentaires versées à des enfants majeurs"
            fields={[
              [
                "6EL",
                <>
                  1<sup>er</sup> enfant
                </>,
              ],
              [
                "6EM",
                <>
                  2<sup>e</sup> enfant
                </>,
              ],
            ]}
          />
          <AmountBox code="6GP">
            Autres pensions alimentaires, décision de justice définitive avant 2006
          </AmountBox>
          <AmountBox code="6GU">Autres pensions alimentaires</AmountBox>
          <AmountBox code="6DG">Charges foncières des monuments historiques</AmountBox>
          <AmountBox code="6DD">Déductions diverses</AmountBox>
          <span className="label">
            Épargne retraite : PER, PERP, Préfon, Corem, CGOS et assimilés
          </span>
          <Grid rows={RETIREMENT_ROWS} columns={["déclarant 1", "déclarant 2", "pers. à charge"]} />
          <CheckboxField code="6QR">
            Bénéficier du plafond non utilisé de votre conjoint
          </CheckboxField>
          <CheckboxField code="6QW">
            Nouvellement domicilié en France en {validation.p.incomeYear}, après trois ans à
            l&apos;étranger
          </CheckboxField>
          <Alerte>{t.retirementPlan}</Alerte>
        </Section>

        <Section num={8} title="Réductions et crédits d'impôt">
          <SubSection title="Dons">
            <AmountBox code="7UD">
              Dons aux organismes d&apos;aide aux personnes en difficulté
            </AmountBox>
            <AmountBox code="7VA">
              Dons aux mêmes organismes établis dans l&apos;Union européenne
            </AmountBox>
            <AmountBox code="7UQ">{t.label7UQ}</AmountBox>
            <AmountBox code="7UF">
              Dons aux œuvres d&apos;intérêt général et d&apos;utilité publique
            </AmountBox>
            <AmountBox code="7VC">
              Dons aux mêmes organismes établis dans l&apos;Union européenne
            </AmountBox>
            <AmountBox code="7UH">Dons et cotisations aux partis politiques</AmountBox>
            <span className="label">
              Excédents de dons des années précédentes, non encore utilisés
            </span>
            <Grid
              rows={[["Montant restant à reporter", DONATION_CARRY_BOXES]]}
              columns={validation.donationCarryHeaders}
            />
          </SubSection>
          <SubSection title="Cotisations syndicales">
            <Grid
              rows={[["Cotisations versées", UNION_DUES_BOXES]]}
              columns={["déclarant 1", "déclarant 2", "pers. à charge"]}
            />
          </SubSection>
          <SubSection title="Emploi à domicile, hébergement en établissement">
            <AmountBox code="7DB">
              Sommes versées pour l&apos;emploi d&apos;un salarié à domicile
            </AmountBox>
            <AmountBox code="7DR">
              Aides perçues pour cet emploi (APA, PCH, CESU préfinancé…)
            </AmountBox>
            <AmountBox code="7DL" integer>
              Nombre d&apos;ascendants de plus de 65 ans bénéficiaires de l&apos;APA
            </AmountBox>
            <CheckboxField code="7DQ">
              Vous employez directement un salarié à domicile pour la première fois cette année
            </CheckboxField>
            <CheckboxField code="7DG">
              Vous, votre conjoint ou une personne à charge êtes invalide (carte d&apos;invalidité
              ou mention « invalidité »)
            </CheckboxField>
            <FieldPair
              label="Dépendance : frais d'hébergement en établissement"
              fields={[
                [
                  "7CD",
                  <>
                    1<sup>re</sup> personne
                  </>,
                ],
                [
                  "7CE",
                  <>
                    2<sup>e</sup> personne
                  </>,
                ],
              ]}
            />
          </SubSection>
          <SubSection title="Enfants : garde, scolarité">
            <span className="label">
              Frais de garde des enfants de moins de 6 ans, nets des aides
            </span>
            <Grid
              rows={[
                ["Enfant à charge", CHILDCARE_BOXES],
                ["Enfant en résidence alternée", SHARED_CHILDCARE_BOXES],
              ]}
              columns={["1er enfant", "2e enfant", "3e enfant"]}
            />
            <span className="label">Enfants poursuivant des études : nombre</span>
            <Grid
              rows={[
                ["Collège", ["7EA", "7EB"], "entier"],
                ["Lycée", ["7EC", "7ED"], "entier"],
                ["Enseignement supérieur", ["7EF", "7EG"], "entier"],
              ]}
              columns={["à charge", "en résidence alternée"]}
            />
            <Alerte>{t.schooling}</Alerte>
            <AmountBox code="7GZ">
              Primes des contrats de rente-survie et d&apos;épargne handicap
            </AmountBox>
          </SubSection>
          <SubSection title="Prestation compensatoire">
            <AmountBox code="7WN">{t.label7WN}</AmountBox>
            <AmountBox code="7WO">Montant total décidé par le jugement ou la convention</AmountBox>
            <AmountBox code="7WM">Capital versé en substitution d&apos;une rente</AmountBox>
            <AmountBox code="7WP">{t.label7WP}</AmountBox>
          </SubSection>
          <SubSection title="Loc'Avantages">
            <Grid
              rows={[
                ["Conventions enregistrées jusqu'au 31.12.2025", OLD_LEASE_BOXES],
                ["Conventions enregistrées à partir du 1.1.2026", NEW_LEASE_BOXES],
              ]}
              columns={[
                "intermédiaire 15 %",
                "intermédiaire 20 %",
                "sociale 35 %",
                "sociale 40 %",
                "très sociale 65 %",
              ]}
            />
          </SubSection>
          <SubSection title="Travaux de prévention des risques technologiques">
            <AmountBox code="7WL">Dans l&apos;habitation principale</AmountBox>
            <AmountBox code="7WR">Dans des logements donnés en location</AmountBox>
          </SubSection>
          <AmountBox code="otherReductions">
            Autres réductions d&apos;impôt, montant calculé (hors formulaire)
          </AmountBox>
          <AmountBox code="otherCredits">
            Autres crédits d&apos;impôt, montant calculé (hors formulaire)
          </AmountBox>
        </Section>

        <Section num={9} title="Divers et prélèvement à la source">
          <AmountBox code="8TI">
            Revenus de source étrangère exonérés, retenus pour le taux effectif (hors salaires et
            pensions)
          </AmountBox>
          <AmountBox code="8TK">
            Revenus de source étrangère ouvrant droit à un crédit d&apos;impôt égal à l&apos;impôt
            français
          </AmountBox>
          <Alerte>{t["8TK"]}</Alerte>
          <AmountBox code="8UT">Plus-values en report d&apos;imposition non expiré</AmountBox>
          <AmountBox code="8TF">Reprises de réductions ou de crédits d&apos;impôt</AmountBox>
          <span className="label sous-titre">Prélèvement à la source</span>
          <Grid rows={PAYMENT_ROWS} columns={["déclarant 1", "déclarant 2"]} />
          <AmountBox code="8EA">Avance de réductions et crédits perçue en janvier</AmountBox>
        </Section>
      </form>
    </TaxFormProvider>
  );
}
