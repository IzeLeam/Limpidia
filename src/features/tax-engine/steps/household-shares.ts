import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Household } from "./household";

// Number of shares (nombre de parts) and cap on what they save (plafonnement du quotient familial).
// Follows the code M 2025: chap-6, rules 601000 to 601120; chap-51, rules 511350 to 511370; res-ser1, rules 111000 to 111070.
// Assumes that no spouse died during the year (box 0AZ is not in the official simplified form).

export type HouseholdShares = {
  shares: number;
  /** Shares without any dependant or special situation: the reference for the cap. */
  baseShares: number;
  /** Most the extra shares can save. */
  cap: number;
  /** Extra saving allowed on top of the cap for disability, veterans and widowed parents (PLACOMP). */
  complement: number;
};

type FamilySituation = {
  couple: boolean;
  /** Children and adults attached to the household (0CF, 0DJ). */
  children: number;
  /** The same, plus disabled people living in the home (0CR). */
  fullTimeDependants: number;
  sharedCustodyChildren: number;
  disabledSharedCustodyChildren: number;
  widowedWithDependants: boolean;
  /** Box T, without effect for a widow or widower. */
  singleParent: boolean;
  /** Members who each add half a share for a disability. */
  disabledMembers: number;
  /** Box S: a couple with a veteran old enough, unless a disability already gives the half share. */
  veteranCouple: boolean;
  alone: AloneRights;
};

/** Half share of someone alone without dependants: boxes L, W and G do not add up, and a disability replaces them. */
type AloneRights = {
  halfShare: boolean;
  /** Raised a child alone (box L) and nothing else: this half share has a lower cap. */
  fromBoxLOnly: boolean;
  /** Opens the same complement as a disability. */
  complement: boolean;
};

const NO_RIGHTS: AloneRights = { halfShare: false, fromBoxLOnly: false, complement: false };

function describeAloneRights(answers: HouseholdAnswers, isOldEnough: boolean): AloneRights {
  const veteranOrWarWidow = (answers["0AW"] && isOldEnough) || answers["0AG"];
  const raisedChildAlone = answers["0AL"] && !answers["0AN"];
  return {
    halfShare: veteranOrWarWidow || raisedChildAlone,
    fromBoxLOnly: raisedChildAlone && !veteranOrWarWidow,
    // The code M also opens the complement with box N alone, although it gives no half share
    complement: veteranOrWarWidow || (answers["0AN"] && answers["0CG"] === 0),
  };
}

function describeSituation(
  answers: HouseholdAnswers,
  household: Household,
  veteranAge: number,
): FamilySituation {
  const { couple, widowed, declarantDisabled, spouseDisabled } = household;
  const children = answers["0CF"] + answers["0DJ"];
  const fullTimeDependants = children + answers["0CR"];
  const sharedCustodyChildren = answers["0CH"];
  const hasDependants = fullTimeDependants + sharedCustodyChildren > 0;

  const disabledMembers =
    Number(declarantDisabled) + Number(spouseDisabled) + answers["0CG"] + answers["0CR"];
  const isOldEnough = household.declarantAge >= veteranAge || household.spouseAge >= veteranAge;
  const isAlone = !couple && !hasDependants && !declarantDisabled;

  return {
    couple,
    children,
    fullTimeDependants,
    sharedCustodyChildren,
    disabledSharedCustodyChildren: answers["0CI"],
    widowedWithDependants: widowed && hasDependants,
    singleParent: answers["0BT"] && !couple && !widowed,
    disabledMembers,
    veteranCouple: answers["0AS"] && couple && !declarantDisabled && !spouseDisabled && isOldEnough,
    alone: isAlone ? describeAloneRights(answers, isOldEnough) : NO_RIGHTS,
  };
}

/** Shared custody halves the share of a child: a quarter for the first two dependants, half from the third. */
function countQuarterShares(family: FamilySituation) {
  const children = family.sharedCustodyChildren;
  const amongFirstTwo = Math.min(children, Math.max(0, 2 - family.fullTimeDependants));
  return {
    children: amongFirstTwo + 2 * (children - amongFirstTwo),
    // Box T with shared custody only: a quarter more for each of the first two children
    singleParent:
      family.singleParent && family.fullTimeDependants === 0 ? Math.min(children, 2) : 0,
  };
}

function countShares(family: FamilySituation, quarterShares: number) {
  const { fullTimeDependants } = family;
  const adults = family.couple || family.widowedWithDependants ? 2 : 1;
  // Half a share for each of the first two, a whole one from the third
  const dependants = fullTimeDependants - 0.5 * Math.min(fullTimeDependants, 2);
  const halfShares =
    family.disabledMembers +
    Number(family.singleParent && fullTimeDependants > 0) +
    Number(family.alone.halfShare) +
    Number(family.veteranCouple);
  return adults + dependants + 0.5 * halfShares + 0.25 * quarterShares;
}

export function computeShares(
  answers: HouseholdAnswers,
  household: Household,
  parameters: TaxParameters,
): HouseholdShares {
  const { halfShareCap, singleParentCap, halfShareCapBoxL } = parameters;
  const family = describeSituation(answers, household, parameters.ages.veterans);
  const quarters = countQuarterShares(family);
  const disabledQuarters = family.disabledSharedCustodyChildren;
  const quarterShares = quarters.children + quarters.singleParent + disabledQuarters;
  const shares = countShares(family, quarterShares);
  const baseShares = household.adults;

  // The first child of a single parent has one cap for the whole share, instead of two half share caps (PLANT, PLAQAR)
  const quartersCap = roundToEuro(
    (halfShareCap / 2) * (quarters.children - quarters.singleParent + disabledQuarters) +
      (singleParentCap / 2) * quarters.singleParent,
  );
  let cap = quartersCap + halfShareCap * 2 * (shares - 0.25 * quarterShares - baseShares);
  if (family.singleParent && family.children > 0) cap -= 2 * halfShareCap - singleParentCap;
  if (family.alone.fromBoxLOnly) cap -= halfShareCap - halfShareCapBoxL;

  const complementHalfShares =
    family.disabledMembers + Number(family.alone.complement) + Number(family.veteranCouple);
  const complement =
    (family.widowedWithDependants ? parameters.widowTopUp : 0) +
    parameters.disabilityTopUp * complementHalfShares +
    roundToEuro((parameters.disabilityTopUp / 2) * disabledQuarters);

  return { shares, baseShares, cap, complement };
}
