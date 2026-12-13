# Hostel Finder

Hostel Finder is a Next.js App Router application using MongoDB and Mongoose.

## Local development

1. Copy `.env.example` to `.env.local` and fill in development-only values.
2. Ensure the MongoDB deployment supports transactions (a replica set, including Atlas).
3. Install dependencies with `npm install`.
4. Start the app with `npm run dev`.

Verified students can submit one review per approved hostel. New reviews remain pending until an administrator approves them; only approved reviews appear on the homepage, `/reviews`, and hostel ratings.

Public hostel discovery is available at `/explore`. It displays only available, admin-approved MongoDB listings; no sample listings are seeded. Hostel owners can provide room type and monthly rent in PKR.

## Validation before deployment

```bash
npm run lint
npm run build
```

End-to-end authentication, role-permission, CRUD, and booking tests require an isolated test database and working SMTP credentials. Do not run mutation checks against production data.

### Release smoke-test matrix

Run this against Preview with separate test accounts and test hostels:

| Area | Verify |
|---|---|
| Signup and verification | Create user and hostel-owner accounts; reject public `admin` role; verify link succeeds once and expired/invalid links fail. |
| Login and recovery | Correct login succeeds; wrong password, unverified user, and disabled account fail; reset link is single-use/expiring; password reset invalidates existing cookies; logout clears the cookie. |
| Role permissions | User cannot access admin/owner APIs; owner cannot access admin APIs; admin can access admin APIs; unauthenticated requests are denied. |
| Admin and hostel CRUD | Admin disables/enables a user and approves/rejects a listing; non-admin receives 403; invalid IDs/payloads return 4xx. |
| Owner CRUD | Owner creates, edits, toggles availability, and deletes their listing; a second owner cannot read, change, or delete it; public APIs never return pending/rejected listings. |
| Booking lifecycle | User submits a request and sees it in history; only the owning hostel owner sees it; accept decrements rooms once; reject does not decrement; requests cannot be accepted after the last room is taken; concurrent acceptance cannot oversell. |
| Responsive UI | Check homepage, detail, auth, user booking history, and authenticated dashboards at 375px, 768px, and desktop width; confirm no horizontal overflow. |

The local smoke check performed during this preparation covers public pages, unauthenticated role guards, and malformed-input responses. It does not substitute for the authenticated database/SMTP scenarios above.

## MongoDB Atlas

1. Create a dedicated Atlas project and cluster for each environment where practical.
2. Create a database user with only the permissions needed for the application database; do not use an Atlas account credential.
3. Add the deployment's outbound IPs to Atlas Network Access. For Vercel deployments without static egress, Atlas may require a broader allow-list; use the narrowest option supported by the selected Vercel plan and security policy.
4. Copy the Atlas SRV connection string into `MONGODB_URI`, replacing the database user, URL-encoded password, cluster host, and database name. Keep the URI out of source control.
5. Atlas clusters support the transactions used to confirm bookings and decrement room availability.

## Vercel

1. Import the repository into Vercel and use the default Next.js framework settings.
2. Add the runtime variables from `.env.example` in Vercel Project Settings → Environment Variables for Preview and Production. Do not configure the blank `ADMIN_EMAIL` and `ADMIN_PASSWORD` provisioning-only variables in Vercel. Use different secrets and databases for each environment.
3. Set `NEXT_PUBLIC_APP_URL` to the canonical HTTPS deployment origin. Verification and password-reset emails use this value.
4. Configure `EMAIL_*` with a production transactional SMTP provider and verify its sender domain.
5. Deploy a Preview build first, then verify signup/email verification, login for each role, account disable behavior, owner-scoped hostel changes, and booking accept/reject/availability behavior against Preview data.
6. Set `ADMIN_JWT_SECRET` to a separate random secret in Vercel. Do not set `ADMIN_EMAIL` or `ADMIN_PASSWORD` in Vercel.
7. Provision the administrator privately from a trusted machine: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` only in the ignored local `.env.local`, then run `npm run admin:create`. Use a Gmail address and a unique password of at least 12 characters. The script stores only a bcrypt hash in the separate `admins` collection and increments the token version to revoke prior admin sessions. Never use public signup to create an admin.

Never commit `.env.local`, Atlas credentials, SMTP credentials, or production JWT secrets. `.env.example` contains placeholders only.
