import { Cell, FigureTable } from "@/components/ui/figure-table";
import { InlineButton } from "@/components/ui/inline-button";
import { PanelHeading } from "@/components/ui/panel-text";
import { type Answers } from "@/features/tax-form/answers";
import { BoxCode } from "@/features/tax-form/components/fields/labels";
import { answerName, describeAnswer } from "@/features/tax-form/describe-answer";

/** The boxes that differ from the tax file, each with a way back. */
export function ChangedAnswersTable({
  baseAnswers,
  changes,
  onRestore,
}: {
  baseAnswers: Answers;
  changes: Answers;
  onRestore: (code: string) => void;
}) {
  return (
    <>
      <PanelHeading>Cases modifiées</PanelHeading>
      <FigureTable>
        <tbody>
          {Object.entries(changes).map(([code, answer]) => (
            <tr key={code}>
              <Cell>{answerName(code) ?? <BoxCode code={code} />}</Cell>
              <Cell numeric className="whitespace-normal">
                {describeAnswer(code, baseAnswers[code])} → {describeAnswer(code, answer)}
              </Cell>
              <Cell numeric>
                <InlineButton onClick={() => onRestore(code)}>Rétablir</InlineButton>
              </Cell>
            </tr>
          ))}
        </tbody>
      </FigureTable>
    </>
  );
}
