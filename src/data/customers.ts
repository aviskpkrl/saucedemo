export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Builder: unique-per-run valid customer, with targeted overrides for negative cases. */
export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  const suffix = Date.now().toString(36).slice(-5);
  return {
    firstName: `Qa${suffix}`,
    lastName: 'Automation',
    postalCode: '560001',
    ...overrides,
  };
}

/** Data table for checkout-information validation (one test generated per row). */
export const INVALID_CUSTOMERS: { case: string; customer: Customer; error: string }[] = [
  {
    case: 'missing first name',
    customer: buildCustomer({ firstName: '' }),
    error: 'Error: First Name is required',
  },
  {
    case: 'missing last name',
    customer: buildCustomer({ lastName: '' }),
    error: 'Error: Last Name is required',
  },
  {
    case: 'missing postal code',
    customer: buildCustomer({ postalCode: '' }),
    error: 'Error: Postal Code is required',
  },
];
