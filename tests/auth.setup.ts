import { test as setup } from '@fixtures';
import { InventoryPage, LoginPage } from '@pages';
import { authFile, getAccount } from '@utils/accounts';
import type { Role } from '@utils/env';

/**
 * Logs in once per role and persists the session (cookie + localStorage) so
 * authenticated specs start on the inventory page without repeating the UI login.
 * Only roles that can actually log in are listed (locked_out_user cannot).
 */
const AUTHENTICATED_ROLES: Role[] = ['standard'];

for (const role of AUTHENTICATED_ROLES) {
  setup(`authenticate as ${role}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs(getAccount(role));
    await new InventoryPage(page).expectLoaded();
    await page.context().storageState({ path: authFile(role) });
  });
}
