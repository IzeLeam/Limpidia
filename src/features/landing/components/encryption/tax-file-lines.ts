import { formatEuros } from "@/lib/format";

export type TaxFileLine = {
  id: string;
  label: string;
  initialValue: number;
  step: number;
  max: number;
  format: (value: number) => string;
  ciphertext: string;
};

/** The tax file of the demonstration. `ciphertext`: the line before any change, a real result of AES-256-GCM. */
export const TAX_FILE_LINES: TaxFileLine[] = [
  {
    id: "children",
    label: "Enfants à charge",
    initialValue: 2,
    step: 1,
    max: 9,
    format: String,
    ciphertext:
      "uh/o79IDyNxeSGhZJd5NgdBo9VxC8qHGP/tYbwtNigWm4n87KeZrFFcJm8z+xM7c5XTawRRa0pL/u0o51LjPnVzjVueW+u8u4oa6Iad4GB6kqI9eoMJ/6397Xh/xJZwfI55TVznJvQNYprU0hGyhEaDosE+fAmhziXVnQICY0WvmnWJ+os646KtQzPXOLvCsde7beQ6RAccwW8h9r3gy692Wd4c272s=",
  },
  {
    id: "wages",
    label: "Salaires",
    initialValue: 42000,
    step: 1000,
    max: 150000,
    format: formatEuros,
    ciphertext:
      "D9T5QN/+pV5wJb3L+0+ezApo4uqnosmuN24Q8qcLZuCGxpkrpVYiJImmJjRenEU2lvOilGEB1l0l41M208uJSmRBST5NW1FMonha5g2eE6UosXPYYaI/fw2KOctVYW2GHTBaegkgG2xPdIxCkGW/vA99TvNgoTTKE1YsGY4rbNMsgtqDPDKzrX6IHpCstS1JCyeMHm33cgcoPkUTgwYWF8JsEukALQ==",
  },
  {
    id: "childcare",
    label: "Frais de garde",
    initialValue: 2300,
    step: 100,
    max: 7000,
    format: formatEuros,
    ciphertext:
      "ppYL6tC3sBfDMx2WFaWK+3bzlhm5ziw6Logu0U0FL5GMyue+s/p5GxkP16r8LFQOnIv5/hsdOBxwRB2m9bjx1Q0AFfbgWLqyPAvEsQ9972/k6t7IwSZTvt42NepakfVCLjj9Ix3015Vw1iHdO7H08PbhuFEWyVEsR3MeKuqa2kN6RiRGHyA6GTI1ltGcFZHT6wvWblza3I3r3LeuNex9mHPh6CNRJg==",
  },
  {
    id: "donations",
    label: "Dons",
    initialValue: 150,
    step: 50,
    max: 5000,
    format: formatEuros,
    ciphertext:
      "n51SCrYPLp0o0caNQtKC0N39xH6w+fm5LD7/CZ6Ul52iB7ZxMgnza35xK+3i16VETXFsNNS/I+D/DCt7DWrwCZRYrAHJdfHVxnnFQchrdkXBFJ98CLrALY0SVn3P/MkcJ9XBnZhrN7rUJcHknzubMsJTz74zKKBN0XcLTj1wXc+n026B8Q+Mg741oMpL4+KeLHt6VK5kHIAJmUJkdxr/5Zk96N8mAA==",
  },
];
