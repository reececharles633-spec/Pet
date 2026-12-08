# Adopt Me — adoption platform foundation

Adopt Me is **not yet a production-ready adoption agency**. Public listings and an administrator listing editor have been implemented, but applications, payments, notifications, telephony, and secure media uploads are not implemented. No adopters or private medical data should be entered into the listing fields. Public listing data is visible to everyone. The database is empty until an authorized administrator adds verified pets.

## Run locally

Requires Node.js 20 or newer.

```sh
npm ci
npm run dev
npm run build
```

## Rollout checklist

1. **Confirm the operator and market.** Confirm the legal business name, actual operating address, rescue/shelter and veterinary partners, supported service areas, and a genuine contact number. The operator describes “Adopt Me shelter Home” as a shelter home in Texas with pets available. Its legal identity, relationship to the platform, city, contact details, and the individual pets still need confirmation before publication. Dallas, Texas is the approved initial target market, not a claim of an existing physical presence. Dallas Animal Services reported 12,261 adoptions in 2024, leading reporting Texas shelters ([source](https://www.dallascitynews.net/dallas-animal-services-achieves-historic-increase-in-pet-adoptions-leading-texas-and-ranking-4th-nationally)). This does not establish a national market ranking. New York is excluded from the requested service area; enforce this at the application and operations layer when those exist.
2. **Review legal obligations with qualified US and local counsel.** Confirm business registration, animal care and transport rules, required licenses, veterinary and vaccination documentation, accessibility, consumer protection, privacy, and state-specific adoption rules. An online platform does not replace local animal-care capacity. Publish accurate contact, policies, fees and refund terms before accepting applications.
3. **Review the production Vercel project.** `petco` is the selected primary project. Both `petco` and `petco888` were found linked to this repository's `main` branch; `petco888` has not been disconnected or modified. Review whether it should remain connected. Vercel normally creates production deployments on pushes to the configured production branch, and previews for other branches; verify deployment and Git integration settings in the chosen project. This repository includes Vite build and `/admin` rewrite configuration. Review deployment protection and domain configuration before going public.
4. **Complete Supabase security setup.** The listing migration has been applied to the connected project, and public browser configuration has been added to the `petco` production environment. No administrators have been granted access. Follow the administrator setup below, review authentication settings, enforce MFA, configure backups and monitoring, and security-test the system before use. Do not put private medical data in public listing fields. Never put service-role keys in browser code or commit secrets. Use separate environments for testing and production. Publish only verified listings.
5. **Implement real adoption workflows.** Add consent-based applications, human review, application status transitions, audit trails, spam/rate controls, and animal welfare safeguards. Do not collect sensitive information until privacy and retention policies are in place. No payment should imply an animal is reserved without verified server-side state and clear terms.
6. **Payments, voice, notifications, and media are future integrations.** Confirm providers actually support the intended US business, checkout, wallet settlement and webhook events. Enforce provider KYC/AML and applicable consumer rules; 3DS, fees, timing and settlement are not guaranteed. Verify signatures and idempotency on the server before any state change. Obtain required consent and provide a human fallback for AI calls; keep sensitive data out of Telegram alerts. Use appropriately secured storage and verified image rights. Review all provider pricing and quotas.
7. **Use transparent social operations.** Use authentic accounts and supported platform tools, without misrepresenting the operator's identity or location or spoofing device/carrier metadata. Follow platform terms and verification requirements.
8. **Test before launch.** Test responsive layout, keyboard/screen-reader access, authentication and authorization, RLS, privacy, payment replay handling, failed webhooks, backup restoration, consent and state restrictions. Review deployment logs and set a monitoring/budget plan. There is no guarantee of free hosting or zero ongoing costs.

## Current technology

React + Vite + Supabase Auth and Postgres. The website reads available listings from Supabase. Admins may create, edit, publish, hold, adopt, and delete listings; database RLS limits writes to explicitly authorized admins. Public listings contain only fields intended for public display. Photo URLs must be HTTPS; image uploads are not yet supported. New York is excluded in the listing state constraint, but adopter eligibility is not yet enforced because applications do not exist. The hero imagery is illustrative.

## Administrator setup (owner action required)

1. In Supabase Authentication, create an administrator user through the dashboard and ensure their email is confirmed. Use a strong unique password, configure MFA, and secure the Supabase and Vercel owner accounts. Review the project's signup settings; public signup is currently enabled and should be disabled if only staff accounts are intended. Membership in the admin table, not signup alone, grants listing access.
2. Copy that user's UUID from the Supabase Authentication dashboard. In the Supabase Table Editor, add a row to `adopt_me_admins` with that UUID as `user_id`. Do not share passwords, tokens, or service-role keys in chat. Only a trusted database owner should manage this table.
3. Open `/admin` on the `petco` site and sign in. Add a listing in **Draft**, then publish only after checking the animal, location, wording, photo rights, and availability. Use the status controls to remove an unavailable animal from public view. No real pets are preloaded.
4. Before production use, test administrator and non-administrator access, MFA enforcement, backups and restore, and verify that drafts and on-hold/adopted listings remain private. Password sign-in and RLS are implemented, but MFA is not enforced by this application yet; do not consider this a completed security review.

For local development, copy `.env.example` to `.env.local` and set the project URL and **publishable** key. The environment is not shared with production automatically. Production values were configured on `petco`; `petco888` and preview deployments are intentionally not connected. Database migrations are in `supabase/migrations`; the initial migration was applied to the connected project. No service-role key is required in the browser.
