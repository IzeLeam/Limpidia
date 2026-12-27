import { AMOUNT_BOXES, memberBoxes, TICK_BOXES, type MemberBoxes } from "./boxes";

/** Married, in a civil partnership (Pacsé), single (Célibataire), Divorced, widowed (Veuf): letters of the official form. */
export type FamilyStatus = "M" | "O" | "C" | "D" | "V";
/** Metropolitan France, Islands (Guadeloupe, Martinique, La Réunion), Guyane and Mayotte. */
export type Residence = "M" | "I" | "G";

type MemberBox = MemberBoxes[keyof MemberBoxes];
type MemberTickBox = MemberBoxes["increasedBonusCap"];
type AmountBox = (typeof AMOUNT_BOXES)[number] | Exclude<MemberBox, MemberTickBox>;
type TickBox = (typeof TICK_BOXES)[number] | MemberTickBox;

/** Everything the engine reads about a household, by official box code. */
export type HouseholdAnswers = Record<AmountBox, number> &
  Record<TickBox, boolean> & { familyStatus: FamilyStatus; residence: Residence };

/** What a caller sends: only the boxes that are filled in. Codes the engine does not know are ignored. */
export type AnswersInput = Readonly<Record<string, string | number | boolean>>;

const MEMBERS = [0, 1, 2, 3];

const everyBox = <Box extends string, Value>(boxes: readonly Box[], value: Value) =>
  Object.fromEntries(boxes.map((box) => [box, value])) as Record<Box, Value>;

const allMemberBoxes = MEMBERS.map(memberBoxes);
const memberTickBoxes = allMemberBoxes.map((boxes) => boxes.increasedBonusCap);

export const DEFAULT_ANSWERS: HouseholdAnswers = {
  familyStatus: "C",
  residence: "M",
  ...everyBox(AMOUNT_BOXES, 0),
  ...everyBox(TICK_BOXES, false),
  ...everyBox(
    allMemberBoxes.flatMap((boxes) => Object.values(boxes)),
    0,
  ),
  ...everyBox(memberTickBoxes, false),
};

export const withDefaults = (answers: AnswersInput): HouseholdAnswers => ({
  ...DEFAULT_ANSWERS,
  ...answers,
});

/** The wage and pension boxes of one member, by name. */
export type MemberAnswers = { [Name in keyof MemberBoxes]: HouseholdAnswers[MemberBoxes[Name]] };

function memberAnswers(answers: HouseholdAnswers, member: number): MemberAnswers {
  const named = Object.entries(memberBoxes(member)).map(([name, box]) => [name, answers[box]]);
  return Object.fromEntries(named) as MemberAnswers;
}

/** Declarant 1, declarant 2, first and second dependants. The second declarant's boxes only count for a couple. */
export const splitByMember = (answers: HouseholdAnswers, couple: boolean): MemberAnswers[] =>
  MEMBERS.map((member) =>
    memberAnswers(member === 1 && !couple ? DEFAULT_ANSWERS : answers, member),
  );
