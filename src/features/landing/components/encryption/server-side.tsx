import { SideTitle } from "./side-title";
import { TAX_FILE_LINES } from "./tax-file-lines";

export function ServerSide({ ciphertexts }: { ciphertexts: string[] }) {
  return (
    <div className="overflow-clip px-(--side-padding) pb-3" aria-hidden>
      <SideTitle className="justify-end">Notre serveur</SideTitle>
      {TAX_FILE_LINES.map(({ id }, index) => (
        <p
          key={id}
          className="flex h-(--row-height) items-center overflow-clip border-t border-ivory/14"
        >
          {/* A new element for each new ciphertext: its animation plays again */}
          <span
            key={ciphertexts[index]}
            className="animate-rewrite font-mono text-[1.0625rem] tracking-[0.05em] whitespace-nowrap text-sage"
          >
            {ciphertexts[index]}
          </span>
        </p>
      ))}
    </div>
  );
}
