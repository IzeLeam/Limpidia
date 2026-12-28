import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { formatEuros } from "@/lib/format";

export const netTaxLabel = ({ netTax, taxYear }: TaxResult) =>
  netTax < 0 ? "Crédits d'impôt restitués" : `Impôt ${taxYear} estimé`;

/** The balance only means something once tax was withheld or paid in instalments. */
export const hasPrepaidTax = ({ withheldTax, instalmentsPaid }: TaxResult) =>
  withheldTax + instalmentsPaid > 0;

export const balanceLabel = ({ balance }: TaxResult) =>
  balance >= 0
    ? `Reste à payer : ${formatEuros(balance)}`
    : `Remboursement attendu : ${formatEuros(-balance)}`;
