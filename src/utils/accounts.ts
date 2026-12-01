import { env, type Role } from './env';

export interface Account {
  role: Role;
  username: string;
  password: string;
}

export function getAccount(role: Role): Account {
  return { role, ...env.credentials[role] };
}

/** Path of the saved storage state for a role (created by tests/auth.setup.ts). */
export const authFile = (role: Role): string => `.auth/${role}.json`;
