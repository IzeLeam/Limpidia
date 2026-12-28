/** Text of the button that leads to payment, the same for a visitor and a member. `discount` in percent. */
export function UpgradeLabel({ discount }: { discount?: number }) {
  return (
    <>
      Passer à Plus
      {discount && (
        <span className="rounded-[3px] bg-on-primary px-2 py-0.5 text-[0.875rem] font-bold text-primary">
          −{discount} %
        </span>
      )}
    </>
  );
}
