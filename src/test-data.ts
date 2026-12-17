/**
 * Demo accounts published by the Toolshop project for test automation:
 * https://github.com/testsmith-io/practice-software-testing#default-accounts
 * They are not secrets; override them with environment variables if needed.
 */
export const customer = {
  email: process.env.TOOLSHOP_EMAIL ?? 'customer2@practicesoftwaretesting.com',
  password: process.env.TOOLSHOP_PASSWORD ?? 'welcome01',
  fullName: process.env.TOOLSHOP_FULL_NAME ?? 'Jack Howe',
};

/**
 * Negative login checks use an address that does not exist, so repeated runs
 * never lock out the shared demo accounts.
 */
export const unknownUser = {
  email: 'no-such-user@example.com',
  password: 'not-the-password',
};

export const guest = {
  email: 'guest.buyer@example.com',
  firstName: 'Guest',
  lastName: 'Buyer',
  address: {
    country: 'NL',
    postalCode: '1012 AB',
    houseNumber: '12',
    street: 'Damrak',
    city: 'Amsterdam',
    state: 'Noord-Holland',
  },
};
