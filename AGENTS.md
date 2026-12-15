# Onboarding UI Development: website_builder

> **Cross-repository principle:** A task originating in this repository may require changes in other repositories. Do not assume repository scope from the task wording. Read `ARCHITECTURE_INDEX.md`, trace the actual implementation, and perform cross-repository impact analysis before implementation.

> **One instruction file for every AI tool.** Kiro, Cursor, Antigravity, Codex, GitHub Copilot and Windsurf read this `AGENTS.md` directly. Claude Code reads it through `CLAUDE.md`, and Gemini CLI through `.gemini/settings.json`. Edit only this file; `node ../erp-architecture/scripts/agent-files.mjs --check` verifies the wiring.

## Architecture context

- **`ARCHITECTURE_INDEX.md`**: read this first. It is `../erp-architecture/ARCHITECTURE_INDEX.md`. §4.5 is the provisioning flow.
- **`SUPPORTING_SYSTEMS_MAP.md`**: detailed evidence for this repository, at `../erp-architecture/SUPPORTING_SYSTEMS_MAP.md`. The most relevant sections are:
  - §3.3 (repository map);
  - §5.2 (onboarding auth);
  - §6 (identifiers and module ids);
  - §8 (API dependency map);
  - §9 S1–S2 (onboarding, PayU).
- **`REPO_MAP.md`**: the core ERP that a new tenant lands in, at `../erp-architecture/REPO_MAP.md`. See §8 W1 and W11.
- **Access**: these files are in `../erp-architecture`, a clone next to this repository. Give your tool read access to it: add it as a workspace folder (Kiro, Cursor, Antigravity, VS Code), or start Claude Code with `--add-dir ../erp-architecture`. They are context aids, not a substitute for reading the source. Do not copy their content into this file.
- **Folder names**:
  - `website_builder`: this repository, the Onboarding UI.
  - `tenant_be` (Admin API), `tenant_fe` (Admin UI), `actecal-website` (Main Website).
  - `erp-api` (API), `erp_updated_ui` (Main UI), `db-migration` (DB Migration), `Viewers` (OHIF).
  - `erp-architecture`: cross-repository documents and `TASK_PLAN.md`.

  The documents prefix paths with `wb/`, `tbe/`, `tfe/`, `site/`, `api/`, `ui/`, `mig/` and `ohif/`.

## Required workflow

```text
Requirement
    ↓
ARCHITECTURE_INDEX.md
    ↓
SUPPORTING_SYSTEMS_MAP.md / REPO_MAP.md if deeper evidence is required
    ↓
Trace actual source code
    ↓
Identify affected repositories
    ↓
Check API
Check Main UI
Check DB Migration
Check OHIF
Check Authentication/Authorization
Check supporting systems (tenant_be, tenant_fe, website_builder, actecal-website)
    ↓
TASK_PLAN.md
    ↓
Implementation
```

Write `TASK_PLAN.md` before implementing any significant task. A task is significant if it touches any of these:

- more than one repository;
- the tenant_be onboarding or payment endpoints;
- the tenant creation payload;
- module ids;
- Cognito or Amplify configuration;
- authentication or authorization;
- payments.

Rules for the plan:

- Default location: `../erp-architecture/TASK_PLAN.md`, unless the user names another.
- Do not commit it unless asked.
- It must contain this block, with a justification for every YES and the open question behind every UNKNOWN:

```text
API: YES / NO / UNKNOWN
Main UI: YES / NO / UNKNOWN
DB Migration: YES / NO / UNKNOWN
OHIF: YES / NO / UNKNOWN
Authentication: YES / NO / UNKNOWN
Authorization: YES / NO / UNKNOWN
```

Add the supporting systems below it, with the same justification rule:

```text
Admin API (tenant_be): YES / NO / UNKNOWN
Admin UI (tenant_fe): YES / NO / UNKNOWN
Onboarding UI (website_builder): YES / NO / UNKNOWN
Main Website (actecal-website): YES / NO / UNKNOWN
```

## What this repository is (observed; verify in code)

- **Contents**: a public product site, the self-service onboarding form, PayU checkout and a demo page builder.
- **Not a real website builder**: `/launch-plan` saves only to localStorage.
- **Key files**:
  - `src/App.tsx`: routes.
  - `src/pages/GetStarted.tsx`: onboarding (domain suggestions, plans, `POST /admin/erp/create`, PayU start).
  - `src/pages/Profile.tsx`: exports `BASE_URL`; calls `/admin/auth/me`; handles payments.
  - `src/services/productsApi.ts`: calls `/get-products` (backend UNKNOWN).
  - `src/data/products.ts`: module ids.
  - `src/aws-exports.js` and `src/contexts/AuthContext.tsx`: Amplify config and sign-in.
  - `src/pages/Logout.js`: reads the `tenant` cookie and redirects to the tenant ERP.

## Contracts (change together with their consumers)

- **Tenant creation payload**: consumed by `../tenant_be/controllers/erpController.js` `createErp`.
  - `account_type` must be demo or paid.
  - `subscription` must be basic, standard, premium or enterprise.
  - `domain` and `subdomain` are required.
  - The subdomain becomes the tenant code, which names the database, the SSM parameters and the hostname. Validate its format both here and in tenant_be.
- **Module ids**: they end up in SSM `/erp/config/{code}.module`. They only affect the ERP when they match the names that `../erp_updated_ui/src/components/Navigation/SideMenu/SideMenuLight.js` checks with `hasModule`.
- **Plans and payments**: `/api/subscriptions/plans` and `/api/subscriptions/payu/create`, handled by tenant_be `services/payuService.js`. PayU sends the browser back to `/success` and `/failure`.
- **Redirects**: after creation, the app opens `https://{code}.erp.actecal.com`. ERP UI logout can land on this repository's `/logout` (LIKELY).

## Authentication

- **Shared pool**: sign-in uses Amplify v6 SRP on the **same Cognito pool as the ERP**, with its own public app client and no Hosted UI (`src/aws-exports.js`). Changing the pool or client is an Authentication change across the ERP, OHIF, tenant_be and tenant_fe.
- **No sign-up**: tenant_be creates the Cognito user. `src/pages/Login.tsx` does not handle `CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED`.
- **Anonymous tenant creation**: tenant_be has no auth, so anyone can create a tenant. Restricting that is an Authorization change in tenant_be.
- **Secrets**: do not add secrets to client code or `.env`. The tracked `.env` already contains an API key. Gemini keys are entered by the user and kept in localStorage.

## Configuration

- `BASE_URL` (in `src/pages/Profile.tsx`) is `http://localhost:4000` when `REACT_APP_ENV=local`, otherwise `https://api-admindev.actecal.com`. The committed `.env` sets `local`.
- `src/services/productsApi.ts` hard-codes the admin host.

## Verification

- Run `npm run build` (react-scripts) and `npm run lint` (eslint).
- `npm test` starts Jest in watch mode. Run it once with `npm test -- --watchAll=false`. Only the default `App.test.tsx` exists.
- `npm start` is a long-running dev server; ask the user to start it.
- **Never submit the onboarding or payment flow against a real backend without approval.** It creates a real tenant: a database, a Cognito user and SSM parameters.
- Deployment is `Jenkinsfile` → `script_react.sh masterui`. Never trigger it without approval.
