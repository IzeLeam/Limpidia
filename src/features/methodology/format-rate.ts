import { formatNumber } from "@/lib/format";

/** A share of one as a percentage, with the decimals it needs: 0.4525 gives 45,25 %. */
export const formatRate = (share: number) => `${formatNumber(share * 100)}\u00a0%`;
