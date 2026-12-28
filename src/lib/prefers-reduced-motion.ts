/** The visitor asked their system for fewer animations. In the browser only. */
export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
