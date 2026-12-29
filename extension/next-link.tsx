import type { ComponentProps } from "react";

/** Takes the place of `next/link` in the shared components: there is no Next.js router in an extension. */
const Link = (props: ComponentProps<"a">) => <a {...props} />;

export default Link;
