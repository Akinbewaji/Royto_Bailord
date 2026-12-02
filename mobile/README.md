# Bailord mobile app

The Expo app uses the shop's existing `/api/auth/*`, `/api/products`, `/api/cart/:email`, and `/api/orders/*` endpoints. Sign in with the same email and password as the website; cart data is stored by account email and refreshed across devices while the app is active.

## Run on a physical phone

1. Install dependencies with `npm install` from this directory.
2. For a local backend, create `mobile/.env.local` with `EXPO_PUBLIC_API_URL=http://<computer-LAN-IP>:3000`. The phone and computer must be on the same network. For the deployed backend, omit this setting.
3. Start the shop API/frontend on the computer with `npm run dev` from the repository root.
4. Start Expo with `npx expo start` from `mobile`, then scan the QR code using Expo Go. Keep the API URL reachable from the phone.
5. Sign in with an existing website account, add an item to the cart on the website, and confirm that it appears in the app's Cart tab. The active app polls the shared cart endpoint twice per second.

## Behaviour

- **Same account everywhere**: the app calls the site's `/api/auth/register` and `/api/auth/login`, so credentials created on the website sign in on the app and vice versa. Passwords are verified server-side (wrong password returns 401).
- **Login gating**: the Shop tab browses as a guest, but adding to the cart, the Cart tab, and the Profile tab require a signed-in account. Signed-out carts stay empty so features are account-only.
- **Cart sync**: both clients read and write `/api/cart/:email`, keyed by the account email, so a website change appears in the app in under a second (300 ms debounced push + 500 ms app poll).

## Verification scripts (run from the repository root)

With `npm run dev` running:

```bash
node scripts/e2e-auth-and-cart.mjs     # 9 checks: shared login, 401 on bad password, cart round-trip, per-account isolation
node scripts/e2e-cart-sync-latency.mjs # measures website add -> app cart visibility (expected < 2000 ms)
```

Deploy the updated API before using the production URL; local development needs the local API URL above. A physical device is needed to verify native login and cross-device synchronization end-to-end.
