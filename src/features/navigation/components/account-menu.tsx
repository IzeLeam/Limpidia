"use client";
import { useCallback, useRef, useState } from "react";

import { useDismiss } from "@/features/navigation/use-dismiss";

import { AccountMenuButton } from "./account-menu-button";
import { AccountMenuPanel, type Account } from "./account-menu-panel";

const PANEL_ID = "account-menu";

/** Everything about the person: plan, account, appearance, sign-out. On a phone it also holds the sections. */
export function AccountMenu({ account }: { account: Account }) {
  const [isOpen, setIsOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  useDismiss({ isOpen, container, trigger: button, onDismiss: close });

  return (
    <div ref={container} className="relative">
      <AccountMenuButton
        ref={button}
        isOpen={isOpen}
        panelId={PANEL_ID}
        initial={(account.name || account.email).charAt(0).toUpperCase()}
        onClick={() => setIsOpen((current) => !current)}
      />
      <AccountMenuPanel id={PANEL_ID} isOpen={isOpen} account={account} onClose={close} />
    </div>
  );
}
