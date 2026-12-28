"use client";
import { type SubmitEvent, useState } from "react";

/** Submits a form of the vault: whether it is running, and why it failed. */
export function useVaultForm(action: (form: FormData) => Promise<void>) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsPending(true);
    setError("");
    try {
      await action(form);
    } catch (failure) {
      setError(messageFor(failure));
    }
    setIsPending(false);
  }

  return { isPending, error, setError, onSubmit };
}

// An OperationError comes from the browser's cryptography: its message says nothing to the member
const messageFor = (failure: unknown) =>
  failure instanceof Error && failure.name !== "OperationError"
    ? failure.message
    : "Opération impossible. Réessayez.";
