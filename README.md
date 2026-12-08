# Adopt Me — adoption platform foundation

Adopt Me is a **demonstration**, not a functioning adoption agency. The pet profiles and images are fictional. No inquiries, payments, real listings, or personal information are accepted. The `/admin` page is a public planning preview, not a protected dashboard. Do not put real customer or animal records into this version.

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
4. **Connect Supabase safely.** The connected account has a healthy project, but this version does not connect to it or modify it. Next, design and review migrations, row-level security, private animal medical records, protected admin roles, backups, retention, and access logging. Never put service-role keys in browser code or commit secrets. Use separate environments for testing and production. Seed only verified animal listings.
5. **Implement real adoption workflows.** Add accessible search and listing pages, consent-based applications, human review, status transitions, secure admin login, audit trails, spam/rate controls, and animal welfare safeguards. Do not collect sensitive information until privacy and retention policies are in place. No payment should imply an animal is reserved without verified server-side state and clear terms.
6. **Payments, voice, notifications, and media are future integrations.** Confirm providers actually support the intended US business, checkout, wallet settlement and webhook events. Enforce provider KYC/AML and applicable consumer rules; 3DS, fees, timing and settlement are not guaranteed. Verify signatures and idempotency on the server before any state change. Obtain required consent and provide a human fallback for AI calls; keep sensitive data out of Telegram alerts. Use appropriately secured storage and verified image rights. Review all provider pricing and quotas.
7. **Use transparent social operations.** Use authentic accounts and supported platform tools, without misrepresenting the operator's identity or location or spoofing device/carrier metadata. Follow platform terms and verification requirements.
8. **Test before launch.** Test responsive layout, keyboard/screen-reader access, authentication and authorization, RLS, privacy, payment replay handling, failed webhooks, backup restoration, consent and state restrictions. Review deployment logs and set a monitoring/budget plan. There is no guarantee of free hosting or zero ongoing costs.

## Current technology

React + Vite; static UI only. Generated imagery is included as illustrative assets. No third-party services, database, or server-side integrations are wired into the application yet.
