import type { Role } from '@utils/env';

/** Project-level options (type-only module so playwright.config.ts can import it). */
export interface TestOptions {
  /** Account the project runs as. Set per project in playwright.config.ts. */
  role: Role;
}
