import type { ComponentProps } from "react";

import { ButtonLink } from "@/components/ui/button";

type Props = Pick<
  ComponentProps<typeof ButtonLink>,
  "variant" | "size" | "className" | "children"
> & {
  /** Whether anyone can sign up. */
  isOpen: boolean;
};

/** Leads to the creation of the account. Sign-ups closed: a plain sign-in, so as to promise nothing. */
export function GetStartedLink({ isOpen, children, ...props }: Props) {
  return (
    <ButtonLink href={isOpen ? "/login?signup=1" : "/login"} {...props}>
      {isOpen ? children : "Se connecter"}
    </ButtonLink>
  );
}
