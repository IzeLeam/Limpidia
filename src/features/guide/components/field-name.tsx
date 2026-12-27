import { type Field } from "@/features/guide/questions/question";

/** What to fill in, and the box of the official form it goes to. */
export function FieldName({ field }: { field: Field }) {
  return (
    <>
      {field.label}{" "}
      <span className="ml-1 font-sans text-[12px] font-semibold tracking-[0.02em] whitespace-nowrap text-accent">
        case {field.code}
      </span>
    </>
  );
}
