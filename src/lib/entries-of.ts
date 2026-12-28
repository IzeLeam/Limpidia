/** `Object.entries` that keeps the type of the keys. */
export const entriesOf = <Entries extends object>(record: Entries) =>
  Object.entries(record) as [keyof Entries & string, Exclude<Entries[keyof Entries], undefined>][];
