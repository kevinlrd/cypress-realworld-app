---
name: testing-rwa
description: Set up, run, and smoke-test the Cypress Real World App (RWA) end-to-end. Use when verifying the local build works or testing UI/payment flows.
---

# Testing the Cypress Real World App (RWA)

Full-stack Express/React payment demo with a local lowdb JSON database (zero external DB). The DB auto-reseeds from `data/database-seed.json` on every `yarn dev` start, so tests start from a clean, known state.

## Toolchain (verified)
- Node **22.15.0** (per `.node-version`), managed by nvm. `nvm use 22.15.0`.
- **Yarn Classic v1** (1.22.22) via Corepack — project is NOT compatible with Yarn Modern.
  - If `yarn: command not found` after switching node versions: `corepack enable && corepack prepare yarn@1.22.22 --activate`.
  - Set `COREPACK_ENABLE_DOWNLOAD_PROMPT=0` to avoid an interactive download prompt the first time Corepack fetches yarn.

## Run the app
```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use 22.15.0
export COREPACK_ENABLE_DOWNLOAD_PROMPT=0
yarn install      # incremental; postinstall runs `husky install && patch-package`
yarn dev          # frontend http://localhost:3000, backend API http://localhost:3001
```
- Frontend proxies the backend on **port 3001**. If you see "Failed to start the backend server on port 3001. Starting on port 3002", a stale process is holding 3001 and the app will be broken — kill leftovers and restart:
  ```bash
  pkill -f "nodemon --exec yarn tsnode"; pkill -f "ts-node -P tsconfig.tsnode.json backend/app.ts"
  lsof -ti:3001   # should be empty before restarting
  ```
  Note: killing the `yarn dev` shell does NOT always kill its `concurrently` child node processes; verify port 3001 is free.

## CI-equivalent checks (from `.github/workflows/main.yml`)
```bash
yarn types          # tsc --noEmit
yarn lint           # eslint + prettier --check
yarn test:unit:ci   # vitest --run (unit tests; ~44 pass, some skipped)
yarn build:ci       # vite production build
```

## Login / seeded data
- All seeded users share password **`s3cret`**.
- List users: `python3 -c "import json;[print(u['username']) for u in json.load(open('data/database.json'))['users']]"` (or `yarn list:dev:users`).
- Example users (regenerated on reseed, but usernames are stable in the committed seed): `Heath93` (Ted Parisian), `Arvilla_Hegmann` (Kristian Bradtke).

## Golden-path smoke test (UI) — proves the build works end-to-end
1. Go to http://localhost:3000/signin, sign in as `Heath93` / `s3cret`. Should land on `/` home feed (NOT `/signin`).
2. Note the signed-in user's balance in the left sidebar.
3. Click **New** (top-right) → opens `/transaction/new` (Step 1: Select Contact).
4. Click a contact (e.g. Kristian Bradtke) → advances to Step 2 (Payment).
5. Enter an amount and a note; the **Pay** / **Request** buttons enable once the form is valid.
6. Click **Pay**. Completion screen shows `Paid $X.XX for <note>`.

Assertions that fail if the backend is broken (not just the UI):
- Sidebar balance is debited by exactly the paid amount.
- The payment appears at the top of the **Mine** feed (`/personal`) as `<sender> paid <recipient>` with the note and `-$X.XX`.

Useful `data-test` selectors: `nav-top-new-transaction`, `transaction-create-amount-input`, `transaction-create-description-input`, `transaction-create-submit-payment`, `transaction-create-submit-request`.

## Cypress E2E (optional, heavier)
- `yarn cypress:run` runs all E2E specs; `yarn test:api` runs only API specs. These expect the app on default ports 3000/3001.
- Cypress Cloud recording (`record: true` in CI) needs `CYPRESS_RECORD_KEY` / `CYPRESS_PROJECT_ID` — not required for local runs.

## Devin Secrets Needed
- None for the default local flow (local auth + lowdb seed). 
- Optional only if testing external auth providers: Auth0 / Okta / Cognito / Google credentials (see commented vars in `.env`). Cypress Cloud recording would need `CYPRESS_RECORD_KEY`.
