export const MESSAGES = {
  login: {
    lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
    invalidCredentials: 'Epic sadface: Username and password do not match any user in this service',
    usernameRequired: 'Epic sadface: Username is required',
    passwordRequired: 'Epic sadface: Password is required',
    notLoggedIn: (path: string) =>
      `Epic sadface: You can only access '${path}' when you are logged in.`,
  },
  checkout: {
    completeHeader: 'Thank you for your order!',
    completeText:
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
  },
} as const;
