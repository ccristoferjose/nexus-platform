import { z } from "zod";

/**
 * Zod probes for `eval` support to speed up object parsing. The site's
 * Content Security Policy forbids `eval`, so the probe is disabled instead
 * of letting the browser report a blocked attempt. Import `z` from here.
 */
z.config({ jitless: true });

export { z };
