import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { formatNumber } from "@/lib/format";

export type CalculationStep = {
  id: "wages" | "allowance" | "taxableIncome" | "scale" | "relief";
  operator?: string;
  amount: number;
  label: string;
};

type Member = TaxResult["members"][number];

// French agreement: singular below 2 ("1,5 part")
const formatShares = (shares: number) => `${formatNumber(shares)} part${shares >= 2 ? "s" : ""}`;

/** The calculation from the wages to the scale, then the tax: always the same steps, only the amounts change. */
export function toCalculationSteps(result: TaxResult) {
  const sumOfMembers = (amountOf: (member: Member) => number) =>
    Math.round(result.members.reduce((total, member) => total + amountOf(member), 0));
  const grossTax = Math.round(result.grossTax);
  const netTax = Math.round(result.netTax);

  const steps: CalculationStep[] = [
    {
      id: "wages",
      amount: sumOfMembers((member) => member.grossWages),
      label: "Salaires déclarés",
    },
    {
      id: "allowance",
      operator: "−",
      amount: sumOfMembers((member) => member.deduction),
      label: "Abattement de 10 %",
    },
    {
      id: "taxableIncome",
      operator: "=",
      amount: Math.round(result.taxableIncome),
      label: "Revenu net imposable",
    },
    {
      id: "scale",
      operator: "→",
      amount: grossTax,
      label: `Barème, ${formatShares(result.shares)}`,
    },
    {
      id: "relief",
      operator: "−",
      amount: grossTax - netTax,
      label: "Décote, réductions et crédits",
    },
  ];
  const total = {
    amount: Math.abs(netTax),
    label: netTax < 0 ? "Restitution" : `Impôt ${result.taxYear}`,
  };
  return { steps, total };
}
