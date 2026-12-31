"use client";
import { useEffect } from "react";

import { toExtensionMessage } from "@/features/autofill/extension-message";
import { sendToExtension } from "@/features/autofill/send-to-extension";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { completeMission } from "@/features/tour/tour-progress";
import { loadKey } from "@/features/vault/browser-key-store";

/** Null when the member has something to do first: sign in, unlock the tax file, fill it in or correct it. */
async function readBoxes(userId: string | undefined, ciphertext: string | null) {
  if (!userId || !ciphertext) return null;
  try {
    const key = await loadKey(userId);
    return key ? toExtensionMessage(await decryptTaxFile(ciphertext, key, userId)) : null;
  } catch {
    return null; // the key kept here is no longer the right one, or the browser keeps none
  }
}

/** Opens the tax file in the browser and hands its boxes to our extension. Shows nothing. */
export function TaxFileReading({
  userId,
  ciphertext,
}: {
  userId: string | undefined;
  ciphertext: string | null;
}) {
  useEffect(() => {
    void readBoxes(userId, ciphertext).then((boxes) => {
      if (userId && boxes) completeMission(userId, "simulator");
      return sendToExtension(boxes);
    });
  }, [userId, ciphertext]);

  return null;
}
