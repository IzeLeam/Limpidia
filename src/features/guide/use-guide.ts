"use client";
import { useEffect, useRef, useState } from "react";

import { type Answers } from "@/features/tax-form/answers";
import { type Validation } from "@/features/tax-form/validation";

import { readGuideProgress, saveGuideProgress } from "./guide-progress";
import { indexOfStep, isEarlierStep, resumeStep, stepAfter, stepToSave } from "./guide-steps";
import {
  activeQuestions,
  clearInvalidAnswers,
  eraseAnswers,
  isAnswered,
  questionCodes,
} from "./questionnaire";
import { QUESTIONS } from "./questions";
import { type Choices, type Option, type Question } from "./questions/question";

// Time to see the choice being marked
const ADVANCE_DELAY_MS = 420;

const pickAnswers = (answers: Answers, codes: string[]): Answers =>
  Object.fromEntries(codes.filter((code) => code in answers).map((code) => [code, answers[code]]));

const without = (ids: string[], id: string) => ids.filter((other) => other !== id);

export type GuideState = ReturnType<typeof useGuide>;

/** Which question is on screen and what the member does with it. The answers themselves belong to the tax file. */
export function useGuide({
  answers,
  onAnswersChange,
  validation,
  userId,
}: {
  answers: Answers;
  onAnswersChange: (answers: Answers) => void;
  validation: Validation;
  userId: string;
}) {
  const [checkedItems, setCheckedItems] = useState<string[]>(() =>
    QUESTIONS.filter((question) => question.item && isAnswered(answers, question)).map(
      (question) => question.id,
    ),
  );
  const [choices, setChoices] = useState<Choices>({});
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const questions = activeQuestions(answers, checkedItems, choices);
  const [stepId, setStepId] = useState<string>(() =>
    resumeStep(questions, readGuideProgress(userId)?.stepId),
  );
  const [isGoingBack, setIsGoingBack] = useState(false);
  const uncheckedAnswers = useRef<Answers>({});
  const advanceTimer = useRef(0);

  const stepIndex = indexOfStep(questions, stepId);
  const question: Question | undefined = questions[stepIndex];
  const hasError =
    question !== undefined && questionCodes(question).some((code) => validation.errors[code]);

  const savedStepId = stepToSave(questions, question);
  useEffect(() => saveGuideProgress(userId, true, savedStepId), [userId, savedStepId]);
  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const goTo = (targetId: string) => {
    clearTimeout(advanceTimer.current);
    setIsGoingBack(isEarlierStep(questions, targetId, stepIndex));
    setStepId(targetId);
  };

  // Takes the new answers and choices as arguments: they are not in the state yet when the guide moves on
  const advanceFrom = (from: Question, newAnswers: Answers, newChoices: Choices) => {
    const validAnswers = clearInvalidAnswers(newAnswers, from);
    onAnswersChange(validAnswers);
    goTo(stepAfter(activeQuestions(validAnswers, checkedItems, newChoices), from.id));
  };

  const advance = () => {
    if (question) advanceFrom(question, answers, choices);
  };

  const chooseOption = (from: Question, option: Option) => {
    const newAnswers = { ...answers, ...option.answers };
    const newChoices = { ...choices, [from.id]: option.id };
    onAnswersChange(newAnswers);
    setChoices(newChoices);
    setSkippedIds((ids) => without(ids, from.id));
    clearTimeout(advanceTimer.current);
    // An option with a note to read waits for « Continuer »
    if (option.note) return;
    advanceTimer.current = window.setTimeout(
      () => advanceFrom(from, newAnswers, newChoices),
      ADVANCE_DELAY_MS,
    );
  };

  const changeField = (from: Question, code: string, value: string) => {
    onAnswersChange({ ...answers, [code]: value });
    setSkippedIds((ids) => without(ids, from.id));
  };

  // Unticking an item takes its amounts out of the calculation, ticking it again brings them back
  const toggleItem = (item: Question, isChecked: boolean) => {
    const codes = questionCodes(item);
    if (isChecked) {
      setCheckedItems((ids) => [...ids, item.id]);
      onAnswersChange({ ...answers, ...pickAnswers(uncheckedAnswers.current, codes) });
    } else {
      Object.assign(uncheckedAnswers.current, pickAnswers(answers, codes));
      setCheckedItems((ids) => without(ids, item.id));
      onAnswersChange(eraseAnswers(answers, item));
    }
  };

  // A skipped question that asks for a figure comes back on the summary
  const skip = (from: Question) => {
    if (from.where) setSkippedIds((ids) => [...without(ids, from.id), from.id]);
    advanceFrom(from, hasError ? eraseAnswers(answers, from) : answers, choices);
  };

  return {
    questions,
    question,
    stepId,
    stepIndex,
    isGoingBack,
    hasError,
    checkedItems,
    choices,
    skippedQuestions: questions.filter(({ id }) => skippedIds.includes(id)),
    goTo,
    advance,
    skip,
    chooseOption,
    changeField,
    toggleItem,
  };
}
