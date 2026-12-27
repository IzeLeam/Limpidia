import { Picto } from "@/components/ui/icon";

// À la place d'une valeur que seule la formule Plus montre
export const Reserve = () => <span className="reserve"><Picto nom="securite" className="size-4 text-(--accent)" />Avec Plus</span>;

// Blurred labels with the lock in clear: decorative, so hidden from screen readers
export const BlurredRows = ({ labels }: { labels: string[] }) => labels.map((l) => (
  <li key={l} className="blurred" aria-hidden><span>{l}</span><Reserve /></li>
));
