# Adopt Me — adoption platform foundation

Adopt Me is **not yet a production-ready adoption agency**. Public listings and an administrator listing editor have been implemented, but a gated inquiry workflow and admin review are implemented but not enabled or end-to-end tested. Payments, notifications, telephony, and secure media uploads are not implemented. No adopters or private medical data should be entered into the listing fields. Public listing data is visible to everyone. The database is empty until an authorized administrator adds verified pets.

## Run locally

Requires Node.js 22.22.2 or newer (or a compatible newer LTS release).

```sh
npm ci
npm run dev
npm run build
npm test
npm run test:ui
```

## Rollout checklist

1. **Confirm the operator and market.** Confirm the legal business name, actual operating address, rescue/shelter and veterinary partners, supported service areas, and a genuine contact number. The operator describes “Adopt Me shelter Home” as a shelter home in Texas with pets available. Its legal identity, relationship to the platform, city, contact details, and the individual pets still need confirmation before publication. Dallas, Texas is the approved initial target market, not a claim of an existing physical presence. Dallas Animal Services reported 12,261 adoptions in 2024, leading reporting Texas shelters ([source](https://www.dallascitynews.net/dallas-animal-services-achieves-historic-increase-in-pet-adoptions-leading-texas-and-ranking-4th-nationally)). This does not establish a national market ranking. New York is excluded from the requested service area; enforce this at the application and operations layer when those exist.
2. **Review legal obligations with qualified US and local counsel.** Confirm business registration, animal care and transport rules, required licenses, veterinary and vaccination documentation, accessibility, consumer protection, privacy, and state-specific adoption rules. An online platform does not replace local animal-care capacity. Publish accurate contact, policies, fees and refund terms before accepting applications.
3. **Review the production Vercel project.** `petco` is the selected primary project. Both `petco` and `petco888` were found linked to this repository's `main` branch; `petco888` has not been disconnected or modified. Review whether it should remain connected. Vercel normally creates production deployments on pushes to the configured production branch, and previews for other branches; verify deployment and Git integration settings in the chosen project. This repository includes Vite build and `/admin` rewrite configuration. Review deployment protection and domain configuration before going public.
4. **Complete Supabase security setup.** The listing migration has been applied to the connected project, and public browser configuration has been added to the `petco` production environment. No administrators have been granted access. Follow the administrator setup below, review authentication settings, enforce MFA, configure backups and monitoring, and security-test the system before use. Do not put private medical data in public listing fields. Never put service-role keys in browser code or commit secrets. Use separate environments for testing and production. Publish only verified listings.
5. **Finish adoption workflows.** A private inquiry workflow with consent, NY exclusion, human status review, and a Turnstile-protected server endpoint is present but disabled by default. Before enabling it, implement and verify rate limiting, approved privacy/retention policies, deletion workflows, audit trails, and animal-welfare safeguards; test the complete workflow. Do not collect sensitive information until privacy and retention policies are in place. No payment should imply an animal is reserved without verified server-side state and clear terms.
6. **Payments, voice, notifications, and media are future integrations.** Confirm providers actually support the intended US business, checkout, wallet settlement and webhook events. Enforce provider KYC/AML and applicable consumer rules; 3DS, fees, timing and settlement are not guaranteed. Verify signatures and idempotency on the server before any state change. Obtain required consent and provide a human fallback for AI calls; keep sensitive data out of Telegram alerts. Use appropriately secured storage and verified image rights. Review all provider pricing and quotas.
7. **Use transparent social operations.** Use authentic accounts and supported platform tools, without misrepresenting the operator's identity or location or spoofing device/carrier metadata. Follow platform terms and verification requirements.
8. **Test before launch.** Test responsive layout, keyboard/screen-reader access, authentication and authorization, RLS, privacy, payment replay handling, failed webhooks, backup restoration, consent and state restrictions. Review deployment logs and set a monitoring/budget plan. There is no guarantee of free hosting or zero ongoing costs.

## Current technology

React + Vite + Vercel Functions + Supabase Auth and Postgres. The website reads available listings from Supabase. Admins may create, edit, publish, hold, adopt, and delete listings; database RLS limits writes to explicitly authorized admins. Public listings contain only fields intended for public display. Photo URLs must be HTTPS; image uploads are not yet supported. New York is excluded in both listing and inquiry state constraints. Inquiries are unavailable until explicitly configured and enabled. The hero imagery is illustrative.

## Administrator setup (owner action required)

1. In Supabase Authentication, create an administrator user through the dashboard and ensure their email is confirmed. Use a strong unique password, configure MFA, and secure the Supabase and Vercel owner accounts. Review the project's signup settings; public signup is currently enabled and should be disabled if only staff accounts are intended. Membership in the admin table, not signup alone, grants listing access.
2. Copy that user's UUID from the Supabase Authentication dashboard. In the Supabase Table Editor, add a row to `adopt_me_admins` with that UUID as `user_id`. Do not share passwords, tokens, or service-role keys in chat. Only a trusted database owner should manage this table.
3. Open `/admin` on the `petco` site and sign in. Add a listing in **Draft**, then publish only after checking the animal, location, wording, photo rights, and availability. Use the status controls to remove an unavailable animal from public view. No real pets are preloaded.
4. Before production use, test administrator and non-administrator access, MFA enforcement, backups and restore, and verify that drafts and on-hold/adopted listings remain private. Password sign-in and RLS are implemented, but MFA is not enforced by this application yet; do not consider this a completed security review.

For local development, copy `.env.example` to `.env.local` and set the project URL and **publishable** key. The environment is not shared with production automatically. Production values were configured on `petco`; `petco888` and preview deployments are intentionally not connected. Database migrations are in `supabase/migrations`; the initial migration was applied to the connected project. No service-role key is required in the browser.

## Inquiry setup and launch gate

The second migration adds private inquiries and was applied to the connected Supabase project. Public clients cannot read, create, or call the submission function directly; the server endpoint uses a server-only privileged key. Inquiry reading and status updates require both an authorized admin and an MFA `aal2` session. The existing pet-management editor itself does not yet enforce MFA. No admin or real inquiries have been created, and the MFA and provider-backed submission flows are not yet end-to-end tested.

The `APPLICATIONS_ENABLED` server setting defaults to off. Before enabling, create an approved published privacy policy; configure Cloudflare Turnstile for the exact production hostname and action `adoption_inquiry`; configure an effective server/edge rate limit, monitoring, retention and deletion process; and complete a security and legal review. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `APPLICATION_ALLOWED_HOSTNAME`, `VITE_TURNSTILE_SITE_KEY`, and `VITE_PRIVACY_POLICY_URL` in Vercel for the chosen environment. The service role and Turnstile secret are **server-only**; never add them to Vite-prefixed variables or Git. The site key and policy URL must also be present at build time. Only then set `APPLICATIONS_ENABLED=true`, redeploy, and test with provider test credentials and a staging database before live use. An inquiry does not reserve a pet or initiate payment.

The admin Operations section is a setup guide and local social-copy tool, not a live integration-status monitor. Payments, voice, notifications, social account linking/publishing, and media uploads remain unimplemented.

## Interactive learning simulator

Open `/demo` to explore a fictional, self-contained adoption workflow. It includes sample pets, inquiries and review, successful/failed payments and refunds, a scripted call, a social content queue, and a local activity timeline. Reset starts over. State is stored only in the current browser tab's `sessionStorage`; if browser storage is unavailable, state lasts only until reload. The demo uses fixed fictional identities and makes no calls to the real database, payment, phone, blockchain, or social APIs. It is not a test of those integrations or of real-world compliance. Do not use real customer or pet data in it.

The simulator and real site are separate: `/demo` dynamically loads only its own UI and engine. Generated pet images are illustrative. Production inquiries, payments, and other integrations remain subject to the setup and launch gates above.


## Provider integration staging work (disabled by default)

This is an **initial test integration**, not a production adoption/payment, phone, or publishing system. It does not link a test transfer to an inquiry or verify on-chain settlement, and cannot reserve a pet or process refunds. Vapi gets only fixed fictional data; no real call routing, consent flow, human handoff, recordings policy, or real availability is configured. The Meta check is read-only; no Facebook or Instagram publication is implemented. The provider tests have not been exercised with real provider accounts.

**Dependency warning:** the Privy React SDK currently introduces transitive dependencies flagged by npm audit for a high-severity Zod denial-of-service advisory (GHSA-mrhx-c7xc-m3w5). A compatible `ws` override addresses the separate ws advisory, but does not fix Zod. Do not enable the wallet test with real users or deploy it as a production payment flow until the dependency issue is remediated, the integration is security-reviewed, and browser and provider-backed testing passes.

To prepare isolated testing after that review:

1. Create a **separate staging Supabase project and admin account**, apply the migrations there, and configure its publishable URL/key in the Vercel preview environment. Set up the admin with MFA and sign in via `/admin`; verify MFA under Inquiries, then reopen Operations. Never use production applicant data for testing.
2. In the `petco` **Preview** environment only, set `VITE_TEST_INTEGRATIONS=true`, `VITE_PRIVY_APP_ID` to a separate Privy test app, and `VITE_TEST_USDC_RECIPIENT` to an address you control on Base Sepolia. Deploy a new preview. Add the preview origin to Privy's allowed origins. The test sends exactly 1 test USDC on chain 84532 to that address; the wallet also needs Base Sepolia test ETH for gas. The canonical test token is `0x036CbD53842c5426634e7929541eC2318f3dCF7e`. It only displays the submitted hash—not proof of payment. Do not use mainnet funds. A production Vercel build cannot show the test UI.
3. For Vapi, configure a **test** assistant function tool named `lookup_demo_pets` with an empty parameter object and the preview URL `/api/vapi-test`. Configure Vapi custom-credential authentication with an Authorization Bearer token of at least 32 random characters; set the same server-only `VAPI_TEST_SECRET` and `VAPI_TEST_ENABLED=true` for preview. The endpoint accepts only Vercel preview requests and returns fictional data; it does not store transcripts or make calls. Configure appropriate disclosures, consent, privacy, and human handoff before any live calling.
4. For the read-only Meta check, provide preview-only server variables `META_TEST_ENABLED=true`, `META_TEST_ACCESS_TOKEN`, numeric `META_TEST_IG_ACCOUNT_ID`, `META_TEST_API_VERSION` (such as the supported Graph API version selected for your app), and `TEST_ALLOWED_ORIGIN` as the exact HTTPS preview origin without a trailing slash. Use an authorized Instagram professional **test** account and proper Meta permissions. Click **Check Instagram account** in Operations. Nothing is published; a successful lookup does not establish publishing permissions.
5. Set secrets directly in Vercel, never in Git or chat. Preview URLs and origins can change, so update allowed-origin settings as appropriate. Complete real provider sandbox tests, verified server-side transaction reconciliation, duplicate protection, secure Meta publishing/approval, privacy, rate limits, and legal/security reviews before considering real operations.

The Vapi and Meta server endpoints require `VERCEL_ENV=preview` and their explicit feature switches. Meta additionally requires an exact allowed origin plus an authorized Supabase admin JWT with MFA (`aal2`). They cannot be enabled on a Vercel production deployment by setting the switches. The wallet UI requires a preview build and an MFA admin session, and is not a security substitute for on-chain settlement verification.
