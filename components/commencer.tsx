import Link from "next/link";

// Mène à la création du compte. Inscriptions fermées : une simple connexion, pour ne rien promettre.
export const Commencer = ({ ouvert, className = "", children }: { ouvert: boolean; className?: string; children: React.ReactNode }) => (
  <Link href={ouvert ? "/login?creer=1" : "/login"} className={`btn ${className}`}>{ouvert ? children : "Se connecter"}</Link>
);
