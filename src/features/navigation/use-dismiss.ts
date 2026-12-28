"use client";
import { useEffect, type RefObject } from "react";

/**
 * Closes an open panel when the visitor points or tabs outside `container`, or presses Escape. Escape also gives the
 * focus back to `trigger`. `onDismiss` must be stable.
 */
export function useDismiss({
  isOpen,
  container,
  trigger,
  onDismiss,
}: {
  isOpen: boolean;
  container: RefObject<HTMLElement | null>;
  trigger: RefObject<HTMLElement | null>;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const dismissOutside = (event: Event) => {
      if (!container.current?.contains(event.target as Node)) onDismiss();
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onDismiss();
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [isOpen, container, trigger, onDismiss]);
}
