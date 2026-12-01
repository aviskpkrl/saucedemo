# Test cases / scenarios

Application under test: <https://www.saucedemo.com> · Suite: `tests/` · 29 scenarios (+1 auth setup)

Each scenario runs in every configured browser (Chromium, Firefox, WebKit).
**Type**: P = positive, N = negative, KD = known defect (pins current behaviour).

## Login — `tests/guest/login.spec.ts` (project `guest-*`, no session)

| ID     | Scenario                                 | Type | Tags        | Key assertions                                                           |
| ------ | ---------------------------------------- | ---- | ----------- | ------------------------------------------------------------------------ |
| TC-L01 | Standard user logs in                    | P    | @smoke      | URL `/inventory.html`, title "Products", no cart badge                   |
| TC-L02 | `performance_glitch_user` logs in (slow) | P    | @regression | Same as L01; proves no hard waits are needed for a multi-second delay    |
| TC-L03 | Locked-out user is refused               | N    | @smoke      | Exact error "Sorry, this user has been locked out."; still on login page |
| TC-L04 | Valid username + wrong password          | N    | @regression | "Username and password do not match any user in this service"            |
| TC-L05 | Unknown username                         | N    | @regression | Same message as L04 (no user enumeration)                                |
| TC-L06 | Required-field validation                | N    | @regression | Empty → "Username is required"; username only → "Password is required"   |
| TC-L07 | Password input is masked                 | P    | @regression | `type="password"`                                                        |

## Access control — `tests/guest/access-control.spec.ts`

| ID          | Scenario                                                                            | Type | Tags        | Key assertions                                                   |
| ----------- | ----------------------------------------------------------------------------------- | ---- | ----------- | ---------------------------------------------------------------- |
| TC-A01..A05 | Anonymous visit to `/inventory`, `/cart`, `/checkout-step-one`, `-two`, `-complete` | N    | @regression | Error "You can only access '<route>' when you are logged in."    |
| TC-A06      | After logout, browser Back cannot restore the session                               | N    | @smoke      | Login page shown, then the not-logged-in error for the inventory |

## Products / inventory — `tests/standard/inventory.spec.ts` (project `standard-*`, pre-authenticated)

| ID     | Scenario                                  | Type | Tags        | Key assertions                                                                                                  |
| ------ | ----------------------------------------- | ---- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| TC-I01 | Full catalogue is displayed               | P    | @smoke      | 6 cards; each has the expected name **and** price, a description, an image, and an enabled "Add to cart" button |
| TC-I02 | Default sort is Name (A to Z)             | P    | @regression | Select value `az`; names sorted ascending                                                                       |
| TC-I03 | Sort Name (Z to A)                        | P    | @regression | Names sorted descending                                                                                         |
| TC-I04 | Sort Price (low to high)                  | P    | @regression | Prices numerically ascending                                                                                    |
| TC-I05 | Sort Price (high to low)                  | P    | @regression | Prices numerically descending                                                                                   |
| TC-I06 | Product details match the catalogue entry | P    | @regression | Name and price on the details page; adding from the details page sets the badge to 1                            |

## Cart — `tests/standard/cart.spec.ts`

| ID     | Scenario                                                  | Type | Tags        | Key assertions                                                                                       |
| ------ | --------------------------------------------------------- | ---- | ----------- | ---------------------------------------------------------------------------------------------------- |
| TC-C01 | Add 3 products → correct products, count, quantity, price | P    | @smoke      | Badge = 3; cart lines exactly [Backpack, Bike Light, Red T-Shirt], each qty 1 at its catalogue price |
| TC-C02 | Remove from inventory and from cart                       | P    | @regression | Badge 2→1→hidden; cart shows the remaining line, then empty                                          |
| TC-C03 | Cart persists across navigation and reload                | P    | @regression | Badge and cart contents survive "Continue shopping" and a page reload                                |

## Checkout — `tests/standard/checkout.spec.ts`

| ID          | Scenario                                                   | Type  | Tags        | Key assertions                                                                                                                                                                                       |
| ----------- | ---------------------------------------------------------- | ----- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-K01      | **End-to-end purchase** (UI add-to-cart → confirmation)    | P     | @smoke @e2e | Cart lines; overview names, prices, quantities; Item total / Tax (8%) / Total **recomputed from test data**; "Thank you for your order!" + dispatch text + image; cart cleared; Back Home → products |
| TC-K02      | Cancel on the overview keeps the cart                      | P     | @regression | Returns to products with badge = 1                                                                                                                                                                   |
| TC-K03..K05 | Missing first name / last name / postal code (data-driven) | N     | @regression | Exact error per field; still on step one                                                                                                                                                             |
| TC-K06      | Checkout with an empty cart                                | N, KD | @regression | **DEF-01**: the app allows it (overview has 0 items). **DEF-02**: the total renders as `$0`, not `$0.00`                                                                                             |

## problem_user — `tests/guest/problem-user.spec.ts`

| ID     | Scenario                                                          | Type  | Tags                      | Key assertions                                                                          |
| ------ | ----------------------------------------------------------------- | ----- | ------------------------- | --------------------------------------------------------------------------------------- |
| TC-P01 | The last-name field does not accept input, so checkout is blocked | N, KD | @regression @known-defect | After typing all fields, last name is empty; "Last Name is required"; still on step one |

## Requirement traceability

| Requirement                       | Covered by                                             |
| --------------------------------- | ------------------------------------------------------ |
| Login: valid user                 | TC-L01, TC-L02, auth setup                             |
| Login: invalid / locked-out user  | TC-L03, TC-L04, TC-L05, TC-L06                         |
| Products / inventory page         | TC-I01..I06                                            |
| Cart: products, count, qty, price | TC-C01..C03, TC-K01                                    |
| Checkout with valid customer info | TC-K01, TC-K02                                         |
| Order confirmation                | TC-K01                                                 |
| ≥ 2 negative scenarios            | 15 negative scenarios (L03–L06, A01–A06, K03–K06, P01) |

## Defects found

| ID     | Severity      | Summary                                                                             | Evidence |
| ------ | ------------- | ----------------------------------------------------------------------------------- | -------- |
| DEF-01 | Medium        | An empty cart can be checked out; the overview shows 0 items                        | TC-K06   |
| DEF-02 | Low           | Zero amounts are formatted as `$0` instead of `$0.00`                               | TC-K06   |
| DEF-03 | High (seeded) | `problem_user`: the last-name input does not accept text, so checkout is impossible | TC-P01   |
