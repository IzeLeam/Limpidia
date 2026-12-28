/**
 * Shows the `[data-reveal]` elements of the page as they come up, once their top passes 88 % of the screen height.
 * The attribute goes from "" to "hidden", then "shown": without script, everything is visible.
 */
export function revealOnScroll(page: HTMLElement) {
  const elements = page.querySelectorAll<HTMLElement>("[data-reveal]");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-reveal", "shown");
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );

  // Measured before anything is hidden: hiding moves the elements
  const offScreen = new Set(
    [...elements].filter((element) => element.getBoundingClientRect().top >= innerHeight * 0.88),
  );
  for (const element of elements) {
    element.dataset.reveal = offScreen.has(element) ? "hidden" : "shown";
    if (offScreen.has(element)) observer.observe(element);
  }
  return () => observer.disconnect();
}
