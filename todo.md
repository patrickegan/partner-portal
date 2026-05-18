# Partner Portal TODO

## Database Schema
- [x] Add partner_applications table to drizzle/schema.ts
- [x] Add partners table to drizzle/schema.ts
- [x] Add referrals table to drizzle/schema.ts
- [x] Generate migration SQL and apply via webdev_execute_sql

## Server / tRPC Routers
- [x] partnerApplications router: submit (public), list (admin), getById (admin), approve (admin), reject (admin)
- [x] partners router: getMyProfile (protected), list (admin)
- [x] referrals router: submit (protected partner), listMine (protected partner), listAll (admin)
- [x] Email helper: sendEmail utility using SMTP (nodemailer)
- [x] Email: application confirmation to applicant
- [x] Email: admin notification on new application
- [x] Email: approval email with OAuth login link to partner
- [x] Email: rejection email with optional message to applicant
- [x] Email: referral confirmation to partner
- [x] Email: referral notification to sparkteam@sparkinteractive.com
- [x] Admin middleware: adminProcedure (role === 'admin' gate)

## Public Pages (no auth required)
- [x] Public partner application form page (/apply)
- [x] Application success/confirmation page
- [x] Public landing/home page with CTA to apply

## Admin Pages (role-gated)
- [x] Admin dashboard layout with sidebar navigation
- [x] Applications list page: table with status filters (pending/approved/rejected)
- [x] Application detail page: full details + approve/reject actions with notes
- [x] Partners list page: view all approved partners
- [x] Referrals management page with inline status update

## Partner Pages (authenticated)
- [x] Partner dashboard: welcome, status, referral summary stats
- [x] Submit Referral form page with conditional Direct Mail fields
- [x] My Referrals table view with status tracking
- [x] Profile page (placeholder)
- [x] Resources page (placeholder)

## Design & Branding
- [x] Dark professional theme applied globally (index.css)
- [x] Spark Interactive brand colors and typography
- [x] DashboardLayout customized for partner portal (sidebar nav)
- [x] Public application form polished trust-building design
- [x] Responsive design across all pages

## Email Configuration
- [x] SMTP secrets requested: SMTP_USER, SMTP_APP_PASSWORD, SMTP_FROM_NAME, REPLY_TO_EMAIL
- [x] Nodemailer configured with SMTP credentials
- [x] All transactional emails wired to triggers

## Tests
- [x] Vitest: partnerApplications.submit procedure
- [x] Vitest: admin approve/reject procedures
- [x] Vitest: referrals.submit procedure

## GitHub & Deployment
- [x] Connect to GitHub repo patrickegan/partner-portal
- [x] Final checkpoint saved

## Email Settings (Phase 2)
- [ ] Set SMTP credentials: SMTP_USER=patrick@sparkinteractive.com, SMTP_FROM_NAME=Patrick Egan
- [ ] Update email.ts signature to Patrick Egan, Founder/President, 805-403-3462
- [ ] Add email_settings DB table (per-template: subject, body, signature)
- [ ] Build admin Email Settings page with per-template editor
- [ ] Wire DB email settings into email.ts send functions
