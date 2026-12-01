import 'dotenv/config';

/**
 * Single entry point for environment configuration.
 * Nothing else in the framework reads process.env directly.
 */
export const TEST_ENVS = ['local', 'staging', 'production'] as const;
export type TestEnv = (typeof TEST_ENVS)[number];

export const ROLES = ['standard', 'locked', 'problem', 'performance'] as const;
export type Role = (typeof ROLES)[number];

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}". ` +
        'Copy .env.example to .env (locally) or configure it as a CI secret.',
    );
  }
  return value;
}

function parseTestEnv(raw: string): TestEnv {
  if (!(TEST_ENVS as readonly string[]).includes(raw)) {
    throw new Error(`TEST_ENV must be one of ${TEST_ENVS.join(', ')} (got "${raw}").`);
  }
  return raw as TestEnv;
}

const credentials = Object.fromEntries(
  ROLES.map((role) => {
    const prefix = role.toUpperCase();
    return [
      role,
      { username: required(`${prefix}_USER`), password: required(`${prefix}_PASSWORD`) },
    ];
  }),
) as Record<Role, { username: string; password: string }>;

export const env = Object.freeze({
  baseUrl: required('BASE_URL').replace(/\/$/, ''),
  testEnv: parseTestEnv(required('TEST_ENV')),
  isCI: !!process.env.CI,
  credentials,
});
