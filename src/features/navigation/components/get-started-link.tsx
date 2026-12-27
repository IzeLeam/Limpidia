import Link from "next/link";

// Mène à la création du compte. Inscriptions fermées : une simple connexion, pour ne rien promettre.
export const GetStartedLink = ({
  isOpen,
  className = "",
  children,
}: {
  isOpen: boolean;
  className?: string;
  children: React.ReactNode;
}) => (
  <Link href={isOpen ? "/login?signup=1" : "/login"} className={`btn ${className}`}>
    {isOpen ? children : "Se connecter"}
  </Link>
);
