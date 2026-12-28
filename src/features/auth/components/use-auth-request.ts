"use client";
import { useState } from "react";

import { type AuthError, authErrorMessage } from "@/features/auth/auth-errors";

import { useCaptcha } from "./use-captcha";

export type Notice = { tone: "error" | "info"; text: string };

/** What the steps of the sign-in page share: one request at a time, its message, and the captcha. */
export type AuthRequest = ReturnType<typeof useAuthRequest>;

export function useAuthRequest(captchaSiteKey: string, initialNotice?: Notice) {
  const captcha = useCaptcha(captchaSiteKey);
  const [notice, setNotice] = useState(initialNotice);
  const [isPending, setIsPending] = useState(false);

  const showError = (error: AuthError) =>
    setNotice({ tone: "error", text: authErrorMessage(error) });

  /** Every call that can need the captcha goes through here: its single-use token is renewed after it. */
  async function run<Result extends { error: AuthError | null }>(call: () => Promise<Result>) {
    setNotice(undefined);
    setIsPending(true);
    const result = await call();
    setIsPending(false);
    captcha.reset();
    if (result.error) showError(result.error);
    return result;
  }

  return {
    run,
    notice,
    setNotice,
    showError,
    isPending,
    setIsPending,
    /** A request is running, or the captcha has not answered yet. */
    disabled: isPending || !captcha.ready,
    fetchOptions: captcha.fetchOptions,
    captchaWidget: captcha.widget,
  };
}
