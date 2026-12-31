/** Only the browsers built on Chrome have it. */
type ChromiumNavigator = Navigator & { userAgentData?: { mobile: boolean } };

/** Whether this browser can install our extension. On a phone, those built on Chrome take none. */
export const takesExtensions = () =>
  (navigator as ChromiumNavigator).userAgentData?.mobile === false;
